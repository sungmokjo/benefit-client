import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { api } from '../../api/memberApi.js';
import useApi from '../../api/useApi.js';
import { useUser } from '../../auth/session.js';
import SiteLayout, { SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { Alert, Icon, PageHead, UnderlineTabs } from '../benefits/ui/BenefitsUi.jsx';
import { formatSchedule, getPeriodState, savedMessage, sortPolicies } from './missedFormat.js';
import './MissedPage.css';

const PAGE_SIZE = 20;

// [탭, 이름, API 응답의 목록 이름]
// '과거 신청 가능'은 API에 정보가 없어 뺐습니다. 생기면 여기에 추가하세요.
const tabs = [
  ['upcoming', '모집 예정', 'upcoming'],
  ['closed', '신청 기간 종료', 'missed'],
];

// [배지 문구, 배지 색, 왼쪽 동그라미 아이콘, 일정 이름]
const stateInfo = {
  upcoming: ['모집 예정', 'info', 'calendar-clock', '일정'],
  open: ['모집 중', 'ok', 'calendar-clock', '일정'],
  closed: ['신청 기간 종료', 'mute', 'clock-fading', '마감'],
};

function LoginNotice() {
  const location = useLocation();
  return (
    <div className="ms-empty">
      <p>로그인하면 모집 예정이거나 신청 기간이 끝난 정책을 볼 수 있어요.</p>
      <Link className="sl-btn sl-btn-primary" to="/login" state={{ from: location.pathname + location.search }}>로그인</Link>
    </div>
  );
}

// 상황을 입력하지 않아 비었는지, 해당하는 정책이 없는지 구분해 안내합니다.
function emptyText({ data, error }) {
  if (error || !data?.onboardingStatus) return '표시할 정책이 없어요.';
  if (data.onboardingStatus === 'COMPLETED') return '해당하는 정책이 없어요. 방금 상황을 입력했다면 잠시 뒤 다시 확인해 주세요.';
  return '내 상황을 입력하면 정책을 찾아볼 수 있어요.';
}

// 로딩과 빈 목록 안내. 스크린 리더가 바뀐 문구를 읽도록 같은 role="status" 요소를 계속 씁니다.
function ListNotice({ isListLoading }) {
  const dashboard = useApi(isListLoading ? null : '/me/dashboard');
  const isLoading = isListLoading || dashboard.loading;
  const status = dashboard.data?.onboardingStatus;
  return (
    <div className="ms-empty">
      <p role="status">{isLoading ? '정책을 불러오고 있어요.' : emptyText(dashboard)}</p>
      {!isLoading && status && status !== 'COMPLETED' && (
        <Link className="sl-btn sl-btn-primary" to="/situation">내 상황 입력하기</Link>
      )}
    </div>
  );
}

function PolicyItem({ policy, state, isSaved, onToggleSave }) {
  const [badge, tone, icon, dateLabel] = stateInfo[state];
  const detailPath = `/benefits/${encodeURIComponent(policy.policyId)}`;
  const description = policy.primaryReason || policy.amountText;
  const saveLabel = isSaved ? '관심 정책 저장됨' : '관심 저장';
  return (
    <li className="ms-item bx-card">
      <span className="ms-icon"><Icon name={icon} size={22} strokeWidth={1.8} /></span>
      <div className="ms-main">
        <div className="ms-meta">
          <span className={`bx-badge bx-badge-${tone}`}>{badge}</span>
          <span>{policy.organization}</span>
        </div>
        <Link to={detailPath} className="ms-title">{policy.name}</Link>
        {description && <p>{description}</p>}
      </div>
      <dl className="ms-date"><dt>{dateLabel}</dt><dd>{formatSchedule(policy, state)}</dd></dl>
      <div className="ms-action">
        <button type="button" className={`sl-btn bx-btn ms-btn ${isSaved ? 'bx-btn-muted' : 'bx-btn-outline-blue'}`}
          aria-pressed={isSaved} aria-label={`${policy.name} ${saveLabel}`} onClick={onToggleSave}>
          <Icon name="bookmark" size={16} filled={isSaved} /> {saveLabel}
        </button>
        <Link className="sl-btn bx-btn ms-btn" to={detailPath} aria-label={`${policy.name} 자세히 보기`}>자세히 보기</Link>
      </div>
    </li>
  );
}

function MissedScreen({ isLoggedIn }) {
  const [params, setParams] = useSearchParams();
  const [tab, , listName] = tabs.find(([key]) => key === params.get('tab')) ?? tabs[0];
  const { data, error, loading, reload } = useApi(isLoggedIn ? '/me/missed-benefits' : null);
  const [visibleCounts, setVisibleCounts] = useState({});
  // 이 화면에서 바꾼 저장 상태. 탭을 옮겨도 남도록 목록보다 위에 둡니다.
  const [savedById, setSavedById] = useState({});
  const [toast, setToast] = useState(null);
  // state는 다음 렌더링 전까지 바뀌지 않아 빠른 연속 클릭을 막지 못하므로 ref로 막습니다.
  const savingIdsRef = useRef(new Set());
  const areaRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const policies = sortPolicies(data?.[listName] ?? [], tab);
  const visibleCount = visibleCounts[tab] ?? PAGE_SIZE;

  // 문구가 같아도 새로 띄워 보여 주는 시간이 다시 시작되게 객체로 담습니다.
  function showToast(text) {
    setToast({ text });
  }

  // 누른 버튼이 사라지므로 키보드 포커스를 목록 영역으로 옮깁니다.
  function handleRetry() {
    reload();
    areaRef.current?.focus();
  }

  // 마지막에는 버튼이 사라지므로 포커스를 새로 나온 첫 정책으로 옮깁니다.
  function handleMore() {
    flushSync(() => setVisibleCounts(previous => ({ ...previous, [tab]: visibleCount + PAGE_SIZE })));
    listRef.current?.children[visibleCount]?.querySelector('.ms-title')?.focus();
  }

  async function handleToggleSave({ policyId }, isSaved, state) {
    if (savingIdsRef.current.has(policyId)) return;
    savingIdsRef.current.add(policyId);
    const path = `/me/favorites/${encodeURIComponent(policyId)}`;
    try {
      if (isSaved) {
        await api.delete(path);
        showToast('관심 정책에서 뺐어요');
      } else {
        const { data: saveResult } = await api.put(path);
        showToast(savedMessage(saveResult ?? {}, state));
      }
      setSavedById(previous => ({ ...previous, [policyId]: !isSaved }));
    } catch {
      showToast(isSaved ? '관심 정책에서 빼지 못했어요. 다시 시도해 주세요.' : '관심 정책에 담지 못했어요. 다시 시도해 주세요.');
    }
    savingIdsRef.current.delete(policyId);
  }

  function renderList() {
    if (error) {
      return (
        <div className="ms-empty">
          <p role="alert">정책을 불러오지 못했어요.</p>
          <button type="button" className="sl-btn" onClick={handleRetry}>다시 시도</button>
        </div>
      );
    }
    if (loading || policies.length === 0) return <ListNotice isListLoading={loading} />;
    return (
      <>
        <ul className="ms-list" ref={listRef}>
          {policies.slice(0, visibleCount).map(policy => {
            const state = getPeriodState(policy, tab);
            const isSaved = savedById[policy.policyId] ?? !!policy.isFavorite;
            return (
              <PolicyItem key={policy.policyId} policy={policy} state={state} isSaved={isSaved}
                onToggleSave={() => handleToggleSave(policy, isSaved, state)} />
            );
          })}
        </ul>
        {policies.length > visibleCount && (
          <button type="button" className="sl-btn bx-btn ms-more" onClick={handleMore}>
            더 보기 ({visibleCount}/{policies.length})
          </button>
        )}
      </>
    );
  }

  return (
    <SiteLayout>
      <div className="sl-wrap bx-page ms ms-api">
        <PageHead crumbs={[['놓친 혜택']]} title="놓친 혜택·모집 예정" onShare={showToast}
          lead="아직 모집 전이거나 신청 기간이 끝난 정책을 모아 봤어요" />

        {isLoggedIn ? (
          <>
            <UnderlineTabs label="정책 상태로 보기" value={tab}
              onChange={key => setParams(key === tabs[0][0] ? {} : { tab: key }, { replace: true })}
              items={tabs.map(([key, label, name]) => [key, label, data ? data[name]?.length ?? 0 : null])} />
            <Alert title="일정을 모르면 날짜를 추정하지 않아요">공고나 원천 데이터로 확인된 일정만 보여드려요.</Alert>
            <div ref={areaRef} tabIndex={-1}>{renderList()}</div>
          </>
        ) : <LoginNotice />}

        <SatisfactionSurvey updated="확인 필요" />
      </div>
      {toast && <div className="sl-toast ms-toast" role="status">{toast.text}</div>}
    </SiteLayout>
  );
}

// 계정이 바뀌면 앞사람의 목록과 저장 상태가 남지 않도록 화면을 새로 만듭니다.
export default function ApiMissed() {
  const user = useUser();
  return <MissedScreen key={user?.userId ?? 'guest'} isLoggedIn={!!user} />;
}
