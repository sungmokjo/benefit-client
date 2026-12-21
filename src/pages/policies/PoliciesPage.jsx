import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SiteLayout, { SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { BookmarkButton, Icon, PageHead, SelectBox, StatusBadge, Tag } from '../benefits/ui/BenefitsUi.jsx';
import { filterGroups, defaultFilters, judgeOptions, policies } from './policiesData.js';
import './PoliciesPage.css';

const PAGE_SIZE = 10;
const sortOptions = ['관련도순', '마감 임박순', '최신 등록순'];
const ddayNumber = d => (d.startsWith('D-') ? Number(d.slice(2)) : 999);
// 띄어쓰기·대소문자가 달라도 찾게 해요. 예) '청년 월세' → '서울시 청년월세 지원'
const normalize = text => text.replace(/\s+/g, '').toLowerCase();

export default function PoliciesPage() {
  // 검색어는 주소의 ?q= 값을 써요. 홈 검색창·많이 찾는 검색어에서도 이 주소로 들어와요.
  const [params, setParams] = useSearchParams();
  const query = (params.get('q') ?? '').trim();
  const [input, setInput] = useState(query);
  const [prevQuery, setPrevQuery] = useState(query);
  const [filters, setFilters] = useState(defaultFilters);
  const [judges, setJudges] = useState([]);
  const [showExcluded, setShowExcluded] = useState(true);
  const [sort, setSort] = useState(sortOptions[0]);
  const [page, setPage] = useState(1);
  const [saved, setSaved] = useState({});
  const [toast, setToast] = useState('');

  // 뒤로 가기나 메뉴 링크로 주소의 검색어가 바뀌면 입력창과 페이지 번호도 맞춰요.
  if (query !== prevQuery) {
    setPrevQuery(query);
    setInput(query);
    setPage(1);
  }

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const list = useMemo(() => {
    const q = normalize(query);
    const result = policies.filter(p => {
      if (q && ![p.title, p.agency, p.category, p.keywords].some(text => normalize(text).includes(q))) return false;
      if (filters.category.length && !filters.category.includes(p.category)) return false;
      if (filters.status.length && !filters.status.includes(p.status)) return false;
      if (filters.region.length && !filters.region.includes(p.region)) return false;
      const excluded = p.judge === 'INELIGIBLE' || p.judge === 'PARTIAL';
      if (excluded) return showExcluded;
      if (judges.length && !judges.includes(p.judge)) return false;
      return true;
    });
    if (sort === '마감 임박순') return [...result].sort((a, b) => ddayNumber(a.dday) - ddayNumber(b.dday));
    if (sort === '최신 등록순') return [...result].sort((a, b) => b.registered.localeCompare(a.registered));
    return result;
  }, [query, filters, judges, showExcluded, sort]);

  function toggle(groupKey, option) {
    setFilters(prev => {
      const values = prev[groupKey];
      return { ...prev, [groupKey]: values.includes(option) ? values.filter(v => v !== option) : [...values, option] };
    });
    setPage(1);
  }

  function toggleJudge(key) {
    setJudges(prev => (prev.includes(key) ? prev.filter(v => v !== key) : [...prev, key]));
    setPage(1);
  }

  function reset() {
    setFilters(defaultFilters);
    setJudges([]);
    setShowExcluded(true);
    setPage(1);
  }

  function search(e) {
    e.preventDefault();
    const q = input.trim();
    setParams(q ? { q } : {});
    setPage(1);
  }

  function toggleSave(p) {
    const next = !saved[p.id];
    setSaved(prev => ({ ...prev, [p.id]: next }));
    setToast(next ? '관심 정책에 담았어요' : '관심 정책에서 뺐어요');
  }

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const shown = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <SiteLayout>
      <div className="sl-wrap bx-page pl">
        <PageHead crumbs={[['전체 정책']]} title="전체 정책 탐색" onShare={setToast}
          lead="판정과 관계없이 모든 정책을 찾아볼 수 있어요. 해당하지 않는 정책은 이유를 함께 보여드려요." />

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
          <aside className="pl-filter bx-card" aria-label="필터">
            <div className="pl-filter-head">
              <h2>필터</h2>
              <button type="button" onClick={reset}>초기화</button>
            </div>
            {filterGroups.map(group => (
              <fieldset key={group.key}>
                <legend>{group.label}</legend>
                {group.options.map(option => (
                  <label key={option} className="bx-check">
                    <input type="checkbox" checked={filters[group.key].includes(option)} onChange={() => toggle(group.key, option)} />
                    {option}
                  </label>
                ))}
              </fieldset>
            ))}
            <fieldset>
              <legend>판정 상태</legend>
              {judgeOptions.map(([key, label]) => (
                <label key={key} className="bx-check">
                  <input type="checkbox" checked={judges.includes(key)} onChange={() => toggleJudge(key)} />
                  {label}
                </label>
              ))}
              <label className="bx-check">
                <input type="checkbox" checked={showExcluded} onChange={() => { setShowExcluded(v => !v); setPage(1); }} />
                해당하지 않는 정책도 보기
              </label>
            </fieldset>
          </aside>

          <section className="pl-results">
            <div className="pl-results-head">
              <p>검색 결과 {list.length}개</p>
              <SelectBox label="정렬" value={sort} onChange={v => { setSort(v); setPage(1); }} options={sortOptions} />
            </div>

            {list.length === 0 ? (
              <p className="pl-empty">조건에 맞는 정책이 없어요. 검색 조건을 바꿔 보세요.</p>
            ) : (
              <ul className="pl-list">
                {shown.map(p => {
                  const excluded = p.judge === 'INELIGIBLE' || p.judge === 'PARTIAL';
                  const urgent = p.dday.startsWith('D-') && ddayNumber(p.dday) <= 7;
                  return (
                    <li key={p.id} className="pl-item bx-card">
                      <div className="pl-item-main">
                        <div className="pl-meta">
                          <StatusBadge status={p.judge} />
                          <Tag tone={p.dday.startsWith('D-') ? (urgent ? 'urgent' : 'dday') : 'plain'}>{p.dday}</Tag>
                          <Tag>{p.category}</Tag>
                        </div>
                        <Link to={`/benefits/${p.id}`} className="pl-item-title">{p.title}</Link>
                        <span className="pl-agency">{p.agency}</span>
                      </div>
                      <p className="pl-reason">
                        <Icon name="message" size={18} strokeWidth={1.8} />
                        <span><span className="bx-hidden">{excluded ? '해당하지 않는 이유: ' : '판정 근거: '}</span>{p.reason}</span>
                      </p>
                      <BookmarkButton saved={saved[p.id]} onClick={() => toggleSave(p)} />
                    </li>
                  );
                })}
              </ul>
            )}

            {list.length > 0 && (
              <nav className="pl-pages" aria-label="페이지">
                <button type="button" disabled={page === 1} onClick={() => setPage(p => p - 1)} aria-label="이전 페이지"><Icon name="chevron-left" size={18} /></button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                  <button key={n} type="button" aria-current={page === n ? 'page' : undefined} onClick={() => setPage(n)}>{n}</button>
                ))}
                <button type="button" disabled={page === totalPages} onClick={() => setPage(p => p + 1)} aria-label="다음 페이지"><Icon name="chevron-right" size={18} /></button>
              </nav>
            )}
          </section>
        </div>

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
