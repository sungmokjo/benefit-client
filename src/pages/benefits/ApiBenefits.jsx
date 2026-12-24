import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { useUser } from '../../auth/session.js';
import SiteLayout, { SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { Alert, BookmarkButton, Disclaimer, Icon, Mark, PageHead, SelectBox, StatusBadge, Tag, UnderlineTabs } from './ui/BenefitsUi.jsx';
import FollowUpDialog from './FollowUpDialog.jsx';
import {
  MAX_POLICIES, applyPeriodText, categoryLabel, countMatchedPolicies, favoriteSavedText, formatDate, formatDateTime, getDeadlineTag, getPolicyTab, incomeRatioText,
  loadDashboard, loadIncomeRatio, loadMissingDocumentCount, loadPolicies, policyStatusLabel, removeFavorite, saveFavorite, sortByDeadline,
  useJudgement, useLoader,
} from './benefitsApi.js';

const VISIBLE_STEP = 20;
const ALL = 'ALL';
const tabs = [[ALL, '전체'], ['LIKELY', '바로 신청 가능'], ['NEEDS_INFO', '정보 더 필요'], ['NOTICE_CHECK', '공고 확인 필요'], ['UPCOMING', '모집 예정']];
const sorts = ['마감 가까운 순', '이름순'];
const RETRY_JUDGEMENT_PATH = '/situation?step=7';

function Page({ children, toast, onShare, ...head }) {
  return (
    <SiteLayout>
      <div className="sl-wrap bx-page benefits-page bp-api">
        <PageHead crumbs={[['맞춤 혜택']]} title="맞춤 혜택" onShare={onShare} {...head} />
        {children}
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}

function useToast() {
  const [toast, setToast] = useState('');
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);
  return [toast, setToast];
}

// 목록 대신 안내만 보여 주는 화면(로그인 전, 미입력, 첫 판정 중, 오류)
function StatePage({ title, description, role, children }) {
  const [toast, setToast] = useToast();
  return (
    <Page toast={toast} onShare={setToast}>
      <section className="bp-state bx-card">
        <div role={role}>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {children}
      </section>
    </Page>
  );
}

function TodoSection({ todos, isFailed, onRetry, titleRef }) {
  if (todos.length === 0 && !isFailed) return null;
  return (
    <section className="bp-section" aria-labelledby="bp-todo-title">
      <h2 id="bp-todo-title" ref={titleRef} tabIndex={-1}>지금 할 일{todos.length > 0 && ` ${todos.length}가지`}</h2>
      {todos.length > 0 && (
        <ol className="bp-todos bx-card">
          {todos.map(({ id, title, description, action }) => (
            <li key={id} className="bp-todo">
              <div className="bp-todo-text"><b>{title}</b><span>{description}</span></div>
              <span className="bp-todo-label" />
              <div className="bp-todo-action">{action}</div>
            </li>
          ))}
        </ol>
      )}
      {isFailed && (
        <p className="bp-inline-error" role="alert">
          일부 할 일을 불러오지 못했어요. <button type="button" onClick={onRetry}>다시 시도</button>
        </p>
      )}
    </section>
  );
}

function PolicyItem({ policy, isSaved, onToggleSave, onAsk }) {
  const { policyId, status, primaryReason } = policy;
  const label = policyStatusLabel(policy);
  const tag = getDeadlineTag(policy);
  const policyTab = getPolicyTab(policy);
  const detailPath = `/benefits/${encodeURIComponent(policyId)}`;

  let action = <Link className="sl-btn bx-btn" to={detailPath}>자세히 보기</Link>;
  if (policyTab === 'NEEDS_INFO') {
    action = <button type="button" className="sl-btn bx-btn" onClick={e => onAsk(e, policy)}>정보 더 입력하기</button>;
  } else if (policyTab === 'LIKELY') {
    action = <Link className="sl-btn bx-btn sl-btn-primary" to={detailPath}>신청 방법 보기</Link>;
  }

  return (
    <li className="bp-item">
      <div className="bp-item-status">
        {label && <StatusBadge status={status}>{label}</StatusBadge>}
        {tag && <Tag tone={tag.isUrgent ? 'urgent' : tag.group === 'dated' ? 'dday' : 'plain'}>{tag.text}</Tag>}
      </div>
      <div className="bp-item-main">
        <span className="bp-agency">{policy.organization}</span>
        <Link to={detailPath} className="bp-item-title">{policy.name}</Link>
        {primaryReason && <p className="bp-reason">{primaryReason}</p>}
      </div>
      <div className="bp-item-support">
        {policy.amountText && <b>{policy.amountText}</b>}
        <span>{applyPeriodText(policy.applyPeriod)}</span>
      </div>
      <div className="bp-item-action">
        {action}
        <BookmarkButton saved={isSaved} onClick={() => onToggleSave(policy)} />
      </div>
    </li>
  );
}

function ExcludedPolicies({ policies }) {
  const [isExpanded, setIsExpanded] = useState(false);
  if (policies.length === 0) return null;
  const names = policies.slice(0, 2).map(({ name }) => name).join(', ');
  return (
    <>
      <div className="bp-excluded">
        <p>
          <Mark result="fail" />
          <b>조건이 맞지 않는 정책 {policies.length}개</b>
          <span>{names}{policies.length > 2 && ' 등'} · 이유와 함께 볼 수 있어요</span>
        </p>
        <button type="button" aria-expanded={isExpanded} onClick={() => setIsExpanded(previous => !previous)}>
          {isExpanded ? '접기' : '펼치기'} <Icon name={isExpanded ? 'chevron-up' : 'chevron-down'} size={18} />
        </button>
      </div>
      {isExpanded && (
        <ul className="bp-excluded-list">
          {policies.map(({ policyId, name, primaryReason }) => <li key={policyId}><b>{name}</b><span>{primaryReason}</span></li>)}
        </ul>
      )}
    </>
  );
}

function PolicyList({ policies, savedById, onToggleSave, onAsk }) {
  const [tab, setTab] = useState(ALL);
  const [selectedCategory, setSelectedCategory] = useState(ALL);
  const [sort, setSort] = useState(sorts[0]);
  const [visibleCount, setVisibleCount] = useState(VISIBLE_STEP);
  const listRef = useRef(null);

  const eligible = policies.filter(({ status }) => status !== 'NOT_ELIGIBLE');
  const categoryOptions = [ALL, ...new Set(eligible.map(({ category }) => category))];
  // 다시 판정한 뒤 고른 분야가 없어졌으면 전체로 봅니다.
  const category = categoryOptions.includes(selectedCategory) ? selectedCategory : ALL;
  const inCategory = eligible.filter(policy => category === ALL || policy.category === category);
  const inTab = key => inCategory.filter(policy => key === ALL || getPolicyTab(policy) === key);
  const matched = sort === sorts[0]
    ? sortByDeadline(inTab(tab))
    : inTab(tab).sort((a, b) => a.name.localeCompare(b.name, 'ko'));

  function change(setValue) {
    return value => {
      setValue(value);
      setVisibleCount(VISIBLE_STEP);
    };
  }

  // 버튼이 사라져도 포커스를 잃지 않게, 새로 나온 첫 정책으로 옮깁니다.
  function showMore() {
    flushSync(() => setVisibleCount(visibleCount + VISIBLE_STEP));
    listRef.current?.children[visibleCount]?.querySelector('a')?.focus();
  }

  return (
    <>
      <div className="bp-list-head">
        <UnderlineTabs label="판정 상태로 보기" value={tab} onChange={change(setTab)}
          items={tabs.map(([key, label]) => [key, label, inTab(key).length])} />
        <div className="bp-selects">
          <SelectBox label="분야" value={category} onChange={change(setSelectedCategory)} options={categoryOptions}
            format={code => `분야: ${code === ALL ? '전체' : categoryLabel(code)}`} />
          <SelectBox label="정렬" value={sort} onChange={change(setSort)} options={sorts} />
        </div>
      </div>
      <div className="bp-box bx-card">
        {matched.length === 0 ? <p className="bp-empty">조건에 맞는 정책이 없어요.</p> : (
          <ul className="bp-list" ref={listRef}>
            {matched.slice(0, visibleCount).map(policy => (
              <PolicyItem key={policy.policyId} policy={policy} isSaved={savedById[policy.policyId] ?? !!policy.isFavorite}
                onToggleSave={onToggleSave} onAsk={onAsk} />
            ))}
          </ul>
        )}
        {matched.length > visibleCount && (
          <div className="bp-more">
            <button type="button" className="sl-btn bx-btn" onClick={showMore}>더 보기 ({visibleCount} / {matched.length})</button>
          </div>
        )}
        <ExcludedPolicies policies={policies.filter(({ status }) => status === 'NOT_ELIGIBLE')} />
      </div>
    </>
  );
}

function JudgementNotice({ phase, isFailed, onReload }) {
  if (phase === 'waiting') return <p>다시 판정하고 있어요. 끝날 때까지 이전 결과를 보여 드려요.</p>;
  if (phase === 'timeout') {
    return <><p>판정이 오래 걸리고 있어요. 지금 보이는 것은 이전 결과예요.</p><button type="button" className="sl-btn" onClick={onReload}>새로 고침</button></>;
  }
  if (phase === 'error') {
    return <><p>판정 상태를 확인하지 못했어요.</p><button type="button" className="sl-btn" onClick={onReload}>다시 시도</button></>;
  }
  if (isFailed) {
    return <><p>다시 판정하지 못했어요. 지금 보이는 것은 이전 결과예요.</p><Link className="sl-btn" to={RETRY_JUDGEMENT_PATH}>다시 시도</Link></>;
  }
  return null;
}

function Benefits() {
  const { summary, phase, version, reload, waitFor } = useJudgement();
  const dashboard = useLoader(loadDashboard, version);
  const isRunning = phase === 'waiting' || phase === 'timeout';
  const isFailed = phase === 'settled' && summary.job?.status === 'FAILED';
  const hasJudgement = !!summary?.judgedAt;
  // 상황을 입력한 적 없는 회원에게도 job.status가 'DONE'으로 와서, 입력을 마쳤는지도 함께 봅니다.
  const isNotJudged = phase === 'settled' && !hasJudgement
    && (!summary.job || (!!dashboard.data && dashboard.data.onboardingStatus !== 'COMPLETED'));
  const needsDashboard = phase === 'settled' && !hasJudgement && !!summary.job && !isFailed && !dashboard.data;
  // 한 번 목록을 보여 줬으면 다시 판정하거나 다시 불러오는 동안에도 계속 보여 줍니다.
  const [hasShownList, setHasShownList] = useState(false);
  const canShowList = hasShownList || hasJudgement || (phase === 'settled' && !isFailed && !isNotJudged && !needsDashboard);
  if (canShowList && !hasShownList) setHasShownList(true);

  const policyList = useLoader(canShowList ? loadPolicies : null, version);
  const documents = useLoader(canShowList ? loadMissingDocumentCount : null, version);
  const incomeRatio = useLoader(canShowList ? loadIncomeRatio : null, version);
  const [savedById, setSavedById] = useState({});
  // 열려 있으면 { policy }. policy가 null이면 모든 질문을 보여 줍니다.
  const [asking, setAsking] = useState(null);
  const [toast, setToast] = useToast();
  const savingIdsRef = useRef(new Set());
  const openerRef = useRef(null);
  const noticeRef = useRef(null);
  const listTitleRef = useRef(null);
  const todoTitleRef = useRef(null);

  if (phase === 'loading' || (!canShowList && needsDashboard && !dashboard.error)) {
    return <StatePage role="status" title="맞춤 혜택을 불러오고 있어요" />;
  }
  if (!canShowList && (phase === 'error' || needsDashboard)) {
    return (
      <StatePage role="alert" title="맞춤 혜택을 불러오지 못했어요" description="잠시 후 다시 시도해 주세요.">
        <button type="button" className="sl-btn sl-btn-primary" onClick={needsDashboard ? dashboard.reload : reload}>다시 시도</button>
      </StatePage>
    );
  }
  if (!canShowList && isRunning) {
    return phase === 'timeout' ? (
      <StatePage role="status" title="판정이 오래 걸리고 있어요" description="입력한 내용은 저장돼 있어요. 잠시 뒤에 새로 고침해 주세요.">
        <button type="button" className="sl-btn sl-btn-primary" onClick={reload}>새로 고침</button>
      </StatePage>
    ) : <StatePage role="status" title="정책 조건을 맞춰 보고 있어요" description="잠시만 기다려 주세요. 끝나면 결과가 바로 나와요." />;
  }
  if (!canShowList) {
    return isFailed ? (
      <StatePage title="판정을 마치지 못했어요" description="입력한 내용은 저장돼 있어요. 결과 보기를 다시 눌러 주세요.">
        <Link className="sl-btn sl-btn-primary" to={RETRY_JUDGEMENT_PATH}>다시 시도하기</Link>
      </StatePage>
    ) : (
      <StatePage title="아직 판정한 결과가 없어요" description="내 상황을 입력하면 정책 조건과 맞춰 볼 수 있어요.">
        <Link className="sl-btn sl-btn-primary" to="/situation">내 상황 입력하기</Link>
      </StatePage>
    );
  }

  function openQuestions(event, policy = null) {
    openerRef.current = event.currentTarget;
    setAsking({ policy });
  }

  function closeQuestions() {
    setAsking(null);
    const opener = openerRef.current;
    // 다시 판정한 뒤 누른 버튼이 사라졌으면 목록 제목으로 옮깁니다.
    (opener?.isConnected ? opener : listTitleRef.current)?.focus();
  }

  function handleAnswered({ jobId, jobIds, savedCount, unsavedCount }) {
    if (savedCount > 0) waitFor(jobId, jobIds);
    if (unsavedCount === 0) setToast('답변을 저장했어요. 다시 판정하고 있어요');
    else if (savedCount > 0) setToast(`답변 ${savedCount}개는 저장했고, ${unsavedCount}개는 저장하지 못했어요`);
    else setToast(`답변 ${unsavedCount}개를 저장하지 못했어요`);
  }

  function handleReload() {
    reload();
    noticeRef.current?.focus();
  }

  function retryTodos() {
    if (documents.error) documents.reload();
    if (dashboard.error) dashboard.reload();
    // 다시 불러오는 동안 할 일이 하나도 없으면 영역이 사라지므로 목록 제목으로 옮깁니다.
    (todos.length > 0 ? todoTitleRef : listTitleRef).current?.focus();
  }

  async function toggleSave({ policyId, isFavorite }) {
    // state는 다음 렌더링 전까지 바뀌지 않아 빠른 연속 클릭을 막지 못하므로 ref로 막습니다.
    if (savingIdsRef.current.has(policyId)) return;
    savingIdsRef.current.add(policyId);
    const isSaved = savedById[policyId] ?? !!isFavorite;
    try {
      const response = isSaved ? await removeFavorite(policyId) : await saveFavorite(policyId);
      setSavedById(previous => ({ ...previous, [policyId]: !isSaved }));
      setToast(isSaved ? '관심 정책에서 뺐어요' : favoriteSavedText(response ?? undefined));
    } catch {
      setToast(isSaved ? '관심 정책에서 빼지 못했어요. 다시 시도해 주세요' : '관심 정책에 담지 못했어요. 다시 시도해 주세요');
    } finally {
      savingIdsRef.current.delete(policyId);
    }
  }

  const todos = [];
  if (summary.followUpQuestions > 0) {
    todos.push({
      id: 'questions', title: `보완 질문 ${summary.followUpQuestions}개에 답하기`, description: '‘추가 정보 확인 필요’ 정책을 다시 판정해요',
      action: <button type="button" className="sl-btn bx-btn" onClick={e => openQuestions(e)}>질문 답하기</button>,
    });
  }
  if (documents.data > 0) {
    todos.push({
      id: 'documents', title: `서류 ${documents.data}개 준비하기`, description: '서류 체크리스트에서 발급처를 확인해요',
      action: <Link className="sl-btn bx-btn" to="/mypage?tab=documents">서류 준비하기</Link>,
    });
  }
  const preparingCount = dashboard.data?.applications?.preparing ?? 0;
  if (preparingCount > 0) {
    todos.push({
      id: 'applications', title: `준비 중인 신청 ${preparingCount}건 확인하기`, description: '신청했다면 상태를 ‘신청 완료’로 바꿔요',
      action: <Link className="sl-btn bx-btn" to="/mypage?tab=applications">상태 바꾸기</Link>,
    });
  }

  const ratioText = incomeRatio.error ? '' : incomeRatioText(incomeRatio.data);
  const { policies, isTruncated } = policyList.data ?? {};
  // 화면의 탭과 숫자가 같도록 받은 목록에서 셉니다. 목록이 없거나 잘렸으면 서버가 센 값을 씁니다.
  const canCountList = !!policies && !isTruncated;
  const countOf = key => (canCountList ? policies.filter(policy => getPolicyTab(policy) === key).length : summary.counts?.[key] ?? 0);
  const matchedCount = countMatchedPolicies(summary.counts);
  // 잘린 목록에도 맞지 않는 정책이 섞여 있어, 화면에 보이는 수는 빼고 셉니다.
  const shownCount = policies?.filter(({ status }) => status !== 'NOT_ELIGIBLE').length ?? 0;

  return (
    <Page toast={toast} onShare={setToast}
      lead={<>
        입력한 상황과 정책 조건을 맞춰 봤어요.
        {(canCountList || summary.counts) && (
          <> <b>바로 신청할 수 있는 정책이 {countOf('LIKELY')}개</b>, 정보를 조금 더 알려주면 판단할 수 있는 정책이 {countOf('NEEDS_INFO')}개예요.</>
        )}
      </>}>
      <p className="bp-meta">
        {hasJudgement && <span><Icon name="refresh" size={16} />{formatDateTime(summary.judgedAt)} 판정</span>}
        {ratioText && <span><em>내 소득: {ratioText}</em> <Link to="/income-analysis">소득 분석 보기</Link></span>}
      </p>
      <div className="bp-notice" role="status" ref={noticeRef} tabIndex={-1}>
        <JudgementNotice phase={phase} isFailed={isFailed} onReload={handleReload} />
      </div>
      {summary.staleSources?.length > 0 && (
        <div className="bp-stale"><Alert tone="warn" title="일부 기관 정보가 최신이 아닐 수 있어요" /></div>
      )}

      <TodoSection todos={todos} isFailed={!!(documents.error || dashboard.error)} onRetry={retryTodos} titleRef={todoTitleRef} />

      <section className="bp-section" aria-labelledby="bp-list-title">
        <h2 id="bp-list-title" ref={listTitleRef} tabIndex={-1}>내게 맞는 정책</h2>
        <div role="status">
          {policyList.isLoading && (policies
            ? <p className="bp-limit">새 결과를 불러오고 있어요.</p>
            : <p className="bp-empty">정책을 불러오고 있어요.</p>)}
        </div>
        {policyList.error && (
          <div className="bp-list-error">
            <p role="alert">{policies ? '새 결과를 불러오지 못해 이전 목록을 보여 드려요.' : '정책을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'}</p>
            <button type="button" className="sl-btn" onClick={() => { policyList.reload(); listTitleRef.current?.focus(); }}>다시 시도</button>
          </div>
        )}
        {isTruncated && (!summary.counts || matchedCount > shownCount) && (
          <p className="bp-limit">
            {summary.counts ? `정책 ${matchedCount.toLocaleString('ko-KR')}개 중 ${shownCount.toLocaleString('ko-KR')}개까지만 보여요.` : `정책이 많아서 ${MAX_POLICIES}개까지만 보여요.`}
          </p>
        )}
        {policies && <PolicyList policies={policies} savedById={savedById} onToggleSave={toggleSave} onAsk={openQuestions} />}
        <Disclaimer>{summary.disclaimer || undefined}</Disclaimer>
      </section>

      {hasJudgement && <SatisfactionSurvey updated={formatDate(summary.judgedAt)} />}
      {asking && <FollowUpDialog policy={asking.policy} onAnswered={handleAnswered} onClose={closeQuestions} />}
    </Page>
  );
}

function LoginNotice() {
  const location = useLocation();
  return (
    <StatePage title="로그인하고 맞춤 혜택을 확인해 보세요" description="입력한 상황으로 판정한 결과라서 로그인한 뒤에 볼 수 있어요.">
      <Link className="sl-btn sl-btn-primary" to="/login" state={{ from: location.pathname + location.search }}>로그인</Link>
    </StatePage>
  );
}

// 백엔드에 연결된 맞춤 혜택. 다른 사람으로 바뀌면 key가 달라져 목록·답변·진행 중인 요청이 모두 비워집니다.
export default function ApiBenefits() {
  const user = useUser();
  return user ? <Benefits key={user.userId} /> : <LoginNotice />;
}
