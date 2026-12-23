import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../api/memberApi.js';
import useApi from '../../api/useApi.js';
import { useUser } from '../../auth/session.js';
import SiteLayout, { SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { BookmarkButton, Icon, PageHead, SelectBox, StatusBadge, Tag } from '../benefits/ui/BenefitsUi.jsx';
import { categories as homeCategories, ddayText } from '../main/homeData.js';
import { findPlaceholderPolicies, placeholderFilterOptions, placeholderRegions } from './policiesData.js';
import './PoliciesPage.css';

const PAGE_SIZE = 10;
const PAGE_BUTTONS = 5;
const FILTER_KEYS = ['category', 'policyType', 'region', 'segment'];
// 서버의 정렬 코드. 빈 값은 서버 기본값(최신 등록순)이에요.
const SORT_LABELS = { '': '최신순', DEADLINE: '마감 가까운 순' };
const EXCLUDED_STATUSES = ['NOT_ELIGIBLE', 'PARTIAL'];

// 검색 조건은 모두 주소에 둬요. 홈의 분류 카드는 코드 대신 한글 이름(?category=장학금)으로 들어와요.
function readConditions(params) {
  const category = params.get('category') ?? '';
  const page = params.get('page') ?? '';
  const sort = params.get('sort') ?? '';
  return {
    q: (params.get('q') ?? '').trim(),
    category: homeCategories.find(c => c.label === category)?.code ?? category,
    policyType: params.get('policyType') ?? '',
    region: params.get('region') ?? '',
    segment: params.get('segment') ?? '',
    sort: Object.hasOwn(SORT_LABELS, sort) ? sort : '',
    page: /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1,
  };
}

function withoutEmpty(values) {
  return new URLSearchParams(Object.entries(values).filter(([, value]) => value !== ''));
}

function toSearch({ page, ...conditions }) {
  return withoutEmpty({ ...conditions, page: page > 1 ? page : '' });
}

function toApiPath({ q, category, policyType, region, segment, sort, page }) {
  const query = withoutEmpty({
    keyword: q, category, policyType, regionCode: region, segment, sort, page: page - 1, size: PAGE_SIZE,
  });
  return `/policies?${query}`;
}

// 신청 시작일이 아직 오지 않았는지 한국 날짜로 비교합니다.
function isUpcoming({ applyPeriod }) {
  const koreaToday = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return !!applyPeriod?.start && applyPeriod.start.slice(0, 10) > koreaToday;
}

// 서버는 마감이 지나면 dDay를 null로 주므로 종료 시각도 함께 봅니다.
function isAfterEnd({ applyPeriod }) {
  if (applyPeriod?.alwaysOpen) return false;
  return new Date(applyPeriod?.end ?? '').getTime() < Date.now();
}

function deadlineOf(policy) {
  if (isAfterEnd(policy)) return { text: '마감', tone: 'plain' };
  if (isUpcoming(policy)) return { text: '모집 예정', tone: 'plain' };
  const text = ddayText(policy);
  if (!text.startsWith('D-')) return { text, tone: 'plain' };
  return { text, tone: policy.dDay <= 7 ? 'urgent' : 'dday' };
}

function visiblePages(page, totalPages) {
  const last = Math.min(totalPages, Math.max(page + 2, PAGE_BUTTONS));
  const first = Math.max(1, last - PAGE_BUTTONS + 1);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}

function FilterPanel({ conditions, options, regions, onChange, onReset }) {
  const titleRef = useRef(null);
  const fields = [
    { key: 'category', label: '분야', request: options, items: options.data?.categories },
    { key: 'region', label: '지역', request: regions, items: regions.data?.map(r => ({ code: r.code, label: r.name })) },
    { key: 'policyType', label: '지원 형태', request: options, items: options.data?.policyTypes },
    // DEFAULT('기본')는 뜻을 확인하지 못해 뺍니다. (백엔드 확인 중)
    { key: 'segment', label: '대상', request: options, items: options.data?.segments?.filter(s => s.code !== 'DEFAULT') },
  ];
  const failed = [options, regions].filter(request => request.error);

  function retry() {
    failed.forEach(request => request.reload());
    // 누른 버튼이 사라지므로 키보드 포커스를 제목으로 옮깁니다.
    titleRef.current?.focus();
  }

  return (
    <aside className="pl-filter bx-card" aria-label="필터">
      <div className="pl-filter-head">
        <h2 ref={titleRef} tabIndex={-1}>필터</h2>
        <button type="button" onClick={onReset}>초기화</button>
      </div>
      {failed.length > 0 && (
        <div className="pl-filter-error">
          <p role="alert">필터 항목을 불러오지 못했어요.</p>
          <button type="button" className="sl-btn" onClick={retry}>다시 시도</button>
        </div>
      )}
      {fields.map(({ key, label, request, items = [] }) => {
        const value = conditions[key];
        const labels = new Map([['', '전체'], ...items.map(item => [item.code, item.label])]);
        // 주소의 값이 항목에 없는데 '전체'로 보이면 필터가 걸린 것을 알 수 없어, 지금 값을 항목에 넣습니다.
        if (!labels.has(value)) labels.set(value, request.loading ? '불러오는 중…' : value);
        return (
          <div key={key} className="pl-field">
            <span aria-hidden="true">{label}</span>
            <SelectBox label={label} value={value} onChange={next => onChange({ [key]: next })}
              options={[...labels.keys()]} format={code => labels.get(code)} />
          </div>
        );
      })}
    </aside>
  );
}

function PolicyItem({ policy, categoryLabel, onToast }) {
  const user = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSaved, setIsSaved] = useState(!!policy.isFavorite);
  // state는 다음 렌더링 전까지 바뀌지 않아 빠른 연속 클릭을 막지 못하므로 ref로 표시합니다.
  const isSendingRef = useRef(false);
  const deadline = deadlineOf(policy);

  async function handleSave() {
    if (!user) {
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }
    if (isSendingRef.current) return;
    isSendingRef.current = true;
    try {
      const path = `/me/favorites/${policy.policyId}`;
      if (isSaved) await api.delete(path);
      else await api.put(path);
      setIsSaved(!isSaved);
      onToast(isSaved ? '관심 정책에서 뺐어요' : '관심 정책에 담았어요');
    } catch {
      onToast(isSaved ? '관심 정책에서 빼지 못했어요. 다시 시도해 주세요.' : '관심 정책에 담지 못했어요. 다시 시도해 주세요.');
    }
    isSendingRef.current = false;
  }

  return (
    <li className={`pl-item bx-card${policy.primaryReason ? '' : ' pl-item-plain'}`}>
      <div className="pl-item-main">
        <div className="pl-meta">
          {policy.status && <StatusBadge status={policy.status}>{policy.statusLabel}</StatusBadge>}
          <Tag tone={deadline.tone}>{deadline.text}</Tag>
          {categoryLabel && <Tag>{categoryLabel}</Tag>}
        </div>
        <Link to={`/benefits/${policy.policyId}`} className="pl-item-title">{policy.name}</Link>
        <span className="pl-agency">{[policy.organization, policy.amountText].filter(Boolean).join(' · ')}</span>
      </div>
      {policy.primaryReason && (
        <p className="pl-reason">
          <Icon name="message" size={18} strokeWidth={1.8} />
          <span>
            <span className="bx-hidden">{EXCLUDED_STATUSES.includes(policy.status) ? '해당하지 않는 이유: ' : '판정 근거: '}</span>
            {policy.primaryReason}
          </span>
        </p>
      )}
      <BookmarkButton saved={isSaved} onClick={handleSave} />
    </li>
  );
}

function PolicyResults({ conditions, categoryLabels, onPageChange, onSortChange, onReset, onToast }) {
  const [lastTotalPages, setLastTotalPages] = useState(0);
  const resultsRef = useRef(null);
  const { page } = conditions;
  const { data, meta, error, loading, reload } = useApi(toApiPath(conditions), findPlaceholderPolicies(conditions, PAGE_SIZE));

  // 쪽을 옮기는 동안에도 누른 버튼이 남아 있도록 마지막으로 받은 쪽수를 기억합니다.
  if (meta && meta.totalPages !== lastTotalPages) setLastTotalPages(meta.totalPages);

  const isPastEnd = !!meta && meta.totalPages > 0 && page > meta.totalPages;
  const isLoading = loading || isPastEnd;
  const isReady = !isLoading && !error && !!meta;
  const hasFailed = !isLoading && !isReady;
  const isBadCondition = error?.status === 400;
  const policies = data ?? [];
  const hasCondition = !!conditions.q || FILTER_KEYS.some(key => conditions[key]);

  // 누른 버튼이 사라지므로 키보드 포커스를 결과 영역으로 옮깁니다.
  function handleRetry() {
    reload();
    resultsRef.current?.focus();
  }

  function handleReset() {
    onReset();
    resultsRef.current?.focus();
  }

  function goTo(nextPage) {
    if (nextPage < 1 || nextPage > lastTotalPages || nextPage === page) return;
    onPageChange(nextPage);
  }

  return (
    <section className="pl-results" aria-label="검색 결과" ref={resultsRef} tabIndex={-1}>
      {isPastEnd && <Navigate to={{ search: `?${toSearch({ ...conditions, page: meta.totalPages })}` }} replace />}

      <div className="pl-results-head">
        <p role="status">
          {isLoading && '정책을 불러오고 있어요.'}
          {isReady && `검색 결과 ${meta.totalElements.toLocaleString('ko-KR')}개`}
        </p>
        <SelectBox label="정렬" value={conditions.sort} onChange={onSortChange}
          options={Object.keys(SORT_LABELS)} format={code => SORT_LABELS[code]} />
      </div>

      {hasFailed && (
        <div className="pl-empty">
          <p role="alert">{isBadCondition ? '검색 조건을 확인해 주세요.' : '정책을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'}</p>
          <button type="button" className="sl-btn" onClick={isBadCondition ? handleReset : handleRetry}>
            {isBadCondition ? '필터 초기화' : '다시 시도'}
          </button>
        </div>
      )}
      {isReady && policies.length === 0 && (
        <p className="pl-empty">
          {hasCondition ? '조건에 맞는 정책이 없어요. 검색 조건을 바꿔 보세요.' : '아직 등록된 정책이 없어요.'}
        </p>
      )}
      {isReady && policies.length > 0 && (
        <ul className="pl-list">
          {policies.map(p => (
            <PolicyItem key={p.policyId} policy={p} categoryLabel={categoryLabels.get(p.category)} onToast={onToast} />
          ))}
        </ul>
      )}

      {/* 처음·끝 쪽에서 disabled를 쓰면 방금 누른 버튼이 포커스를 잃어서 aria-disabled를 씁니다. */}
      {lastTotalPages > 0 && !isBadCondition && (
        <nav className="pl-pages" aria-label="페이지">
          <button type="button" aria-disabled={page <= 1} onClick={() => goTo(page - 1)} aria-label="이전 페이지"><Icon name="chevron-left" size={18} /></button>
          {visiblePages(Math.min(page, lastTotalPages), lastTotalPages).map(n => (
            <button key={n} type="button" aria-current={page === n ? 'page' : undefined} onClick={() => goTo(n)}>{n}</button>
          ))}
          <button type="button" aria-disabled={page >= lastTotalPages} onClick={() => goTo(page + 1)} aria-label="다음 페이지"><Icon name="chevron-right" size={18} /></button>
        </nav>
      )}
    </section>
  );
}

export default function PoliciesPage() {
  const user = useUser();
  const [params, setParams] = useSearchParams();
  const conditions = readConditions(params);
  const { q } = conditions;
  const [input, setInput] = useState(q);
  const [prevQuery, setPrevQuery] = useState(q);
  const [toast, setToast] = useState('');
  const options = useApi('/codes/policy-filters', placeholderFilterOptions);
  const regions = useApi('/codes/regions', placeholderRegions);
  const categoryLabels = new Map([...homeCategories, ...(options.data?.categories ?? [])].map(c => [c.code, c.label]));

  // 뒤로 가기나 메뉴 링크로 주소의 검색어가 바뀌면 입력창도 맞춰요.
  if (q !== prevQuery) {
    setPrevQuery(q);
    setInput(q);
  }

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // 조건을 바꾸면 1쪽부터 봅니다. 뒤로 가기에는 검색과 쪽 이동만 남기고 필터 변경은 남기지 않아요.
  function changeFilters(changes) {
    setParams(toSearch({ ...conditions, ...changes, page: 1 }), { replace: true });
  }

  function resetFilters() {
    changeFilters(Object.fromEntries(FILTER_KEYS.map(key => [key, ''])));
  }

  function search(e) {
    e.preventDefault();
    const nextQuery = input.trim();
    setParams(toSearch({ ...conditions, q: nextQuery, page: 1 }), { replace: nextQuery === q });
  }

  return (
    <SiteLayout>
      <div className="sl-wrap bx-page pl">
        <PageHead crumbs={[['전체 정책']]} title="전체 정책 탐색" onShare={setToast}
          lead={user
            ? '판정과 관계없이 모든 정책을 찾아볼 수 있어요. 해당하지 않는 정책은 이유를 함께 보여드려요.'
            : '모든 정책을 찾아볼 수 있어요. 로그인하고 내 상황을 입력하면 신청 가능성을 함께 보여드려요.'} />

        <form className="pl-search" onSubmit={search} role="search">
          <Icon name="search" size={22} />
          <label htmlFor="pl-q" className="bx-hidden">정책 검색</label>
          <input id="pl-q" value={input} onChange={e => setInput(e.target.value)} placeholder="정책 이름, 기관, 키워드로 검색" />
          {input && (
            <button type="button" className="pl-clear" onClick={() => setInput('')} aria-label="검색어 지우기">
              <Icon name="x" size={16} strokeWidth={2.4} />
            </button>
          )}
          <button type="submit" className="sl-btn sl-btn-primary pl-submit">검색</button>
        </form>

        <div className="pl-body">
          <FilterPanel conditions={conditions} options={options} regions={regions} onChange={changeFilters} onReset={resetFilters} />
          {/* 판정과 관심 여부는 사람마다 달라서, 로그인이 바뀌면 목록을 새로 불러옵니다. */}
          <PolicyResults key={user?.userId ?? 'guest'} conditions={conditions} categoryLabels={categoryLabels}
            onPageChange={page => setParams(toSearch({ ...conditions, page }))} onSortChange={sort => changeFilters({ sort })} onReset={resetFilters} onToast={setToast} />
        </div>

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
