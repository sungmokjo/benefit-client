import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../api/memberApi.js';
import useApi from '../../api/useApi.js';
import { useUser } from '../../auth/session.js';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { Disclaimer, Icon, Mark, StatusBadge, Tag } from '../benefits/ui/BenefitsUi.jsx';
import { MAX_COMPARE } from '../compare/compareData.js';
import { categories } from '../main/homeData.js';
import AppliedDialog from './AppliedDialog.jsx';
import { canRecordApplied, deleteApplication, fetchApplication, saveAsApplied } from './applicationApi.js';
import { alertMessage, contactLines, deadlineOf, formatDate, formatPeriod, getApplyUrl, isAfterEnd, isBeforeStart, toSafeUrl } from './policyDetailFormat.js';

const CHECK_NOTICE = '공식 공고를 확인해 주세요.';

const tabs = [
  ['summary', '요약', 'pd-summary-box'],
  ['criteria', '자격 판정', 'pd-criteria'],
  ['steps', '신청 방법', 'pd-steps'],
  ['documents', '필요 서류', 'pd-docs'],
  ['source', '원문·출처', 'pd-source'],
];

const reasonResults = {
  PASS: { mark: 'pass', label: '충족' },
  FAIL: { mark: 'fail', label: '미충족' },
  UNKNOWN: { mark: 'check', label: '확인 필요' },
};

const requirementLabels = { REQUIRED: '필수', OPTIONAL: '선택', CONDITIONAL: '조건부' };

function ExternalLink({ url, className, onClick, children }) {
  const safeUrl = toSafeUrl(url);
  if (!safeUrl) return null;
  return (
    <a className={className} href={safeUrl} target="_blank" rel="noopener noreferrer" onClick={onClick}>
      {children}<span className="bx-hidden"> (새 창)</span>
    </a>
  );
}

function LoginNotice({ children }) {
  const location = useLocation();
  return (
    <div className="pd-notice">
      <p>{children}</p>
      <Link className="sl-btn" to="/login" state={{ from: location.pathname + location.search }}>로그인</Link>
    </div>
  );
}

// 영역마다 따로 불러오므로, 하나가 실패해도 그 영역에서만 안내하고 다시 시도합니다.
function Area({ request, name, children }) {
  const areaRef = useRef(null);

  // 누른 버튼이 사라지므로 키보드 포커스를 영역으로 옮깁니다.
  function handleRetry() {
    request.reload();
    areaRef.current?.focus();
  }

  return (
    <div className="pd-area" ref={areaRef} tabIndex={-1}>
      {request.loading && <p className="pd-area-text" role="status">{name} 불러오고 있어요.</p>}
      {request.error && (
        <div className="pd-notice">
          <p role="alert">{name} 불러오지 못했어요.</p>
          <button type="button" className="sl-btn" onClick={handleRetry}>다시 시도</button>
        </div>
      )}
      {!request.loading && !request.error && children(request.data ?? {})}
    </div>
  );
}

function ApplyAction({ apply, className, onApply }) {
  if (apply.isLoading) return <p className="pd-area-text">신청 링크를 확인하고 있어요.</p>;
  if (!apply.url) return <p className="pd-area-text">{apply.notice}</p>;
  return (
    <ExternalLink url={apply.url} className={`sl-btn ${apply.canApply ? 'sl-btn-primary ' : ''}${className}`} onClick={onApply}>
      {apply.canApply ? '신청하러 가기' : '공식 누리집 보기'} <Icon name="external" size={18} />
    </ExternalLink>
  );
}

function AiSummary({ summary }) {
  const lines = summary.summary3Lines ?? [];
  const cautions = summary.cautions ?? [];
  if (!summary.available) return null;
  return (
    <div className="pd-ai">
      <p className="pd-ai-note"><Tag tone="line">AI 설명</Tag>{summary.labelText}</p>
      {lines.length > 0 && <ul>{lines.map((line, i) => <li key={i}>{line}</li>)}</ul>}
      {summary.plainTarget && <><h3>누가 받을 수 있나요?</h3><p className="pd-text">{summary.plainTarget}</p></>}
      {summary.plainConditions && <><h3>어떤 조건이 있나요?</h3><p className="pd-text">{summary.plainConditions}</p></>}
      {cautions.length > 0 && <><h3>주의할 점</h3><ul>{cautions.map((caution, i) => <li key={i}>{caution}</li>)}</ul></>}
    </div>
  );
}

function Eligibility({ eligibility }) {
  const reasons = eligibility.reasons ?? [];
  return (
    <>
      {reasons.length === 0 && <p className="pd-area-text">아직 판정한 조건이 없어요.</p>}
      <ul className="pd-criteria">
        {reasons.map((reason, i) => {
          const { mark, label } = reasonResults[reason.result] ?? reasonResults.UNKNOWN;
          return (
            <li key={i}>
              <Mark result={mark} />
              <div>
                <b>{reason.conditionName ?? reason.criterionText}</b>
                {(reason.sentence ?? reason.criterionText) && <small>{reason.sentence ?? reason.criterionText}</small>}
                {reason.myValueSummary && <small>내 정보: {reason.myValueSummary}</small>}
                {reason.sourceExcerpt && <small>원문: {reason.sourceExcerpt}</small>}
                <ExternalLink url={reason.sourceUrl} className="pd-link">근거 보기</ExternalLink>
              </div>
              <span className={`pd-result pd-result-${mark}`}>{label}</span>
            </li>
          );
        })}
      </ul>
      {eligibility.missingFields?.length > 0 && (
        <div className="pd-notice">
          <p>내 상황을 더 입력하면 확인이 필요한 조건을 판정할 수 있어요.</p>
          <Link className="sl-btn" to="/situation">내 상황 입력하기</Link>
        </div>
      )}
    </>
  );
}

function ApplySteps({ steps }) {
  return (
    <ol className="pd-steps">
      {steps.map((step, i) => (
        <li key={i}>
          <span aria-hidden="true">{i + 1}</span>
          <b className="pd-text">{step.text}</b>
          <ExternalLink url={step.sourceUrl} className="pd-link">근거 보기</ExternalLink>
        </li>
      ))}
    </ol>
  );
}

// 정책별 절차를 먼저 쓰고, 없으면 원문 → 일반적인 예시 → 안내 문구 순서로 대신합니다.
function ApplyMethod({ guide }) {
  const verifiedSteps = guide.steps?.verified ? guide.steps.items ?? [] : [];
  const exampleSteps = guide.generalOrderExample?.steps ?? [];
  if (verifiedSteps.length > 0) return <ApplySteps steps={verifiedSteps} />;
  if (guide.rawApplyMethod) return <p className="pd-text pd-body">{guide.rawApplyMethod}</p>;
  if (exampleSteps.length > 0) {
    return (
      <>
        <p className="pd-area-text"><Tag tone="line">일반적인 순서 예시</Tag> 이 정책의 실제 절차와 다를 수 있어요.</p>
        <ApplySteps steps={exampleSteps.map(text => ({ text }))} />
      </>
    );
  }
  return <p className="pd-area-text">{guide.notice || CHECK_NOTICE}</p>;
}

function DocumentInfo({ doc }) {
  const details = [
    doc.conditionText,
    doc.govCheck && '공무원 확인 서류',
    doc.issuer && `발급: ${doc.issuer}`,
    doc.validityText && `유효 기간: ${doc.validityText}`,
    doc.notice,
  ].filter(Boolean);
  return (
    <>
      {details.map((detail, i) => <small key={i}>{detail}</small>)}
      <ExternalLink url={doc.issueUrl} className="pd-link">{doc.name} 발급받기</ExternalLink>
    </>
  );
}

function DocumentList({ policyId, checklist, canCheck, onToast }) {
  const documents = checklist.items ?? [];
  const [checkedById, setCheckedById] = useState(() => Object.fromEntries(documents.map(doc => [doc.documentId, !!doc.checked])));
  const [readiness, setReadiness] = useState(checklist.readiness);
  const [isSaving, setIsSaving] = useState(false);
  // state는 다음 렌더링 전까지 바뀌지 않아 빠른 연속 클릭을 막지 못하므로 ref로 막습니다.
  const isSavingRef = useRef(false);

  async function handleToggle(documentId) {
    if (isSavingRef.current) return;
    isSavingRef.current = true;
    setIsSaving(true);
    const checked = !checkedById[documentId];
    try {
      const { data } = await api.put(`/me/policies/${encodeURIComponent(policyId)}/documents/${encodeURIComponent(documentId)}`, { checked });
      setCheckedById(previous => ({ ...previous, [documentId]: data?.checked ?? checked }));
      setReadiness(data?.readiness);
    } catch {
      onToast('서류 체크를 저장하지 못했어요. 다시 시도해 주세요.');
    }
    isSavingRef.current = false;
    setIsSaving(false);
  }

  if (documents.length === 0) return <p className="pd-area-text">등록된 서류가 없어요. {CHECK_NOTICE}</p>;

  return (
    <>
      {/* 판정 전에는 서버가 센 서류가 없어 total이 0입니다. */}
      {canCheck && readiness?.total > 0 && (
        <p className="pd-readiness" role="status">내게 필요한 서류 {readiness.total}개 중 {readiness.checked ?? 0}개 준비</p>
      )}
      {canCheck && readiness?.total > 0 && readiness.rate != null && <div className="pd-progress"><i style={{ width: `${readiness.rate}%` }} /></div>}
      {/* disabled를 쓰면 방금 누른 체크 상자가 포커스를 잃어서 aria-disabled로 잠급니다. */}
      <ul className="pd-doc-list" aria-busy={isSaving}>
        {documents.map(doc => {
          const requirement = requirementLabels[doc.requirement];
          const title = (
            <span className="pd-doc-name">
              {doc.name}
              {requirement && <> <em>{requirement}</em></>}
              {canCheck && doc.myNeed && <> <em>내게 필요</em></>}
            </span>
          );
          return (
            <li key={doc.documentId}>
              {/* 기관이 직접 확인하는 서류는 회원이 준비하지 않아 체크 상자를 두지 않습니다. */}
              {canCheck && !doc.govCheck ? (
                <label className="bx-check">
                  <input type="checkbox" checked={checkedById[doc.documentId]} aria-disabled={isSaving}
                    onChange={() => handleToggle(doc.documentId)} />
                  {title}
                </label>
              ) : title}
              <DocumentInfo doc={doc} />
            </li>
          );
        })}
      </ul>
    </>
  );
}

// 내 신청 기록을 불러오고 바꿉니다. 바꾼 뒤에는 성공·실패와 관계없이 다시 불러와야 다음 요청을 보냅니다.
function useApplication(policyId, isLoggedIn) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ tick: null });
  const [isSaving, setIsSaving] = useState(false);
  // state는 다음 렌더링 전까지 바뀌지 않아 빠른 연속 클릭을 막지 못하므로 ref로 막습니다.
  const isBusyRef = useRef(false);

  useEffect(() => {
    if (!isLoggedIn) return undefined;
    const controller = new AbortController();
    const settle = next => {
      if (controller.signal.aborted) return;
      isBusyRef.current = false;
      setResult({ tick, ...next });
    };
    fetchApplication(policyId, controller.signal).then(record => settle({ record }), error => settle({ error }));
    return () => controller.abort();
  }, [policyId, isLoggedIn, tick]);

  const current = result.tick === tick ? result : null;
  const isPending = isSaving || !current;
  const isReady = !isPending && !current.error;

  const reload = () => setTick(n => n + 1);

  // send의 결과를 { isDone, value }로, 다른 요청이 끝나지 않아 보내지 않았으면 null을 돌려줍니다.
  async function change(send) {
    if (!isReady || isBusyRef.current) return null;
    isBusyRef.current = true;
    setIsSaving(true);
    let outcome;
    try {
      outcome = { isDone: true, value: await send(current.record) };
    } catch {
      outcome = { isDone: false };
    }
    setIsSaving(false);
    reload();
    return outcome;
  }

  return { record: current?.record, error: current?.error, isPending, isReady, reload, change };
}

function ApplicationRecord({ application, isUpcoming, onApplied, onDelete }) {
  const boxRef = useRef(null);
  const { record, error, isPending, isReady } = application;
  // 접수 전인 정책은 신청했다고 기록할 수 없습니다.
  const showApplied = !isUpcoming && (!isReady || canRecordApplied(record));

  // 누른 버튼이 사라질 수 있어 키보드 포커스를 상자로 옮깁니다.
  function run(action) {
    boxRef.current?.focus();
    action();
  }

  return (
    <div className="pd-record" ref={boxRef} tabIndex={-1}>
      {isPending && <p className="pd-area-text" role="status">신청 기록을 확인하고 있어요.</p>}
      {!isPending && error && (
        <div className="pd-notice">
          <p role="alert">신청 기록을 불러오지 못했어요.</p>
          <button type="button" className="sl-btn" onClick={() => run(application.reload)}>다시 시도</button>
        </div>
      )}
      {isReady && !record && <p className="pd-area-text">아직 남긴 신청 기록이 없어요.</p>}
      {isReady && record && (
        <p className="pd-record-status" role="status">
          <b>{record.statusLabel || '상태 확인 필요'}</b>
          {record.appliedAt && <small>신청일 {record.appliedAt.replaceAll('-', '.')}</small>}
        </p>
      )}
      {showApplied && (
        <button type="button" className="sl-btn bx-btn-lg" disabled={!isReady} onClick={() => run(onApplied)}>신청했어요</button>
      )}
      {isReady && record && (
        <div className="pd-record-links">
          <Link className="pd-link" to="/mypage?tab=applications">마이페이지에서 단계 바꾸기</Link>
          <button type="button" className="pd-undo" onClick={() => run(onDelete)}>기록 삭제</button>
        </div>
      )}
    </div>
  );
}

// 상세 조회(/policies/{id})가 성공한 정책만 이 화면으로 옵니다. 응답에서 값이 없는 필드는 아예 빠져요.
export default function ApiPolicyDetail({ detail }) {
  const { card } = detail;
  const user = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState('summary');
  const [toast, setToast] = useState('');
  const [isSaved, setIsSaved] = useState(!!card.isFavorite);
  const [alertText, setAlertText] = useState('');
  const [askApplied, setAskApplied] = useState(false);
  const isSavingRef = useRef(false);
  const isMountedRef = useRef(true);
  const application = useApplication(card.policyId, !!user);

  // 관심 정책 저장을 기다리는 동안 다른 화면으로 옮겨 갔으면 비교 화면으로 끌고 가지 않습니다.
  useEffect(() => {
    isMountedRef.current = true;
    return () => { isMountedRef.current = false; };
  }, []);

  const path = `/policies/${encodeURIComponent(card.policyId)}`;
  const aiSummary = useApi(`${path}/ai-summary`);
  const guideRequest = useApi(`${path}/application-guide`);
  const documents = useApi(`${path}/documents`);
  const eligibilityRequest = useApi(user ? `/me${path}/eligibility` : null);
  const guide = guideRequest.data ?? {};
  const eligibility = eligibilityRequest.data ?? {};

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const statuses = [card.status, eligibility.status];
  const isClosed = isAfterEnd(card) || card.dDay < 0 || statuses.includes('CLOSED');
  const isUpcoming = isBeforeStart(card) || statuses.includes('UPCOMING');
  const deadline = deadlineOf(card, { isClosed, isUpcoming });
  // 판정 배지가 이미 '모집 예정'이면 같은 문구의 마감 태그를 겹쳐 보여 주지 않습니다.
  const showDeadline = isClosed || eligibility.status !== 'UPCOMING';
  const categoryLabel = categories.find(c => c.code === card.category)?.label;
  const period = formatPeriod(card.applyPeriod);
  const schedules = guide.schedules?.length > 0 ? guide.schedules : [{ label: '신청 기간', ...card.applyPeriod }];
  const methods = [guide.onlineAvailable && '온라인 신청', guide.offlineAvailable && '방문 신청'].filter(Boolean).join(' · ');
  const agencyInfo = [methods, ...contactLines(guide.agency?.contact), guide.agency?.address].filter(Boolean);
  const source = card.source ?? {};
  const sourceInfo = [
    source.sourceName,
    source.sourceModifiedAt && `원천 수정 ${formatDate(source.sourceModifiedAt)}`,
    source.fetchedAt && `수집 ${formatDate(source.fetchedAt)}`,
    source.verifiedAt && `확인 ${formatDate(source.verifiedAt)}`,
  ].filter(Boolean).join(' · ');

  const apply = {
    isLoading: guideRequest.loading,
    url: getApplyUrl(guide.officialSite),
    canApply: !isClosed && !isUpcoming,
    notice: guide.notice || CHECK_NOTICE,
  };

  // 비교 화면에서 넘어오면 담아 둔 목록이 주소(?compare=a,b)에 있습니다.
  const compareParam = new URLSearchParams(location.search).get('compare') ?? '';
  const compareIds = [...new Set(compareParam.split(',').map(id => id.trim()).filter(Boolean))];
  const isInCompare = compareIds.includes(String(card.policyId));
  const isCompareFull = !isInCompare && compareIds.length >= MAX_COMPARE;

  const canAskApplied = !!user && apply.canApply && application.isReady
    && canRecordApplied(application.record);

  function handleApplyClick() {
    if (canAskApplied) setAskApplied(true);
  }

  async function handleApplied() {
    setAskApplied(false);
    const outcome = await application.change(() => saveAsApplied(card.policyId));
    if (outcome === null) return;
    if (!outcome.isDone) setToast('신청 기록을 저장하지 못했어요. 기록을 확인한 뒤 다시 시도해 주세요.');
    else setToast(outcome.value ? '신청했다고 기록했어요' : '이미 남긴 신청 기록이 있어 바꾸지 않았어요');
  }

  async function handleDeleteRecord() {
    if (!window.confirm('신청 기록을 삭제할까요? 메모와 진행 단계도 함께 지워져요. 삭제한 기록은 되돌릴 수 없어요.')) return;
    const outcome = await application.change(record => deleteApplication(record.applicationId));
    if (outcome === null) return;
    setToast(outcome.isDone ? '신청 기록을 삭제했어요' : '신청 기록을 삭제하지 못했어요. 다시 시도해 주세요.');
  }

  function goTab(key, target) {
    setTab(key);
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function goLogin() {
    navigate('/login', { state: { from: location.pathname + location.search } });
  }

  function goCompare() {
    const ids = [...new Set([...compareIds, String(card.policyId)])];
    navigate(`/compare?ids=${ids.map(encodeURIComponent).join(',')}`);
  }

  // 비교는 관심 정책끼리만 할 수 있어, 새로 담을 때는 저장에 성공한 뒤에 비교 화면으로 갑니다.
  // 이미 담긴 목록을 보는 것은 저장에 실패해도 막지 않습니다.
  async function handleCompare() {
    if (!user) {
      goLogin();
      return;
    }
    if (isCompareFull) {
      setToast(`비교는 최대 ${MAX_COMPARE}개까지예요. 비교 목록에서 하나를 빼 주세요.`);
      return;
    }
    if (isSavingRef.current) return;
    isSavingRef.current = true;
    try {
      const { data } = await api.put(`/me/favorites/${encodeURIComponent(card.policyId)}`);
      if (!isMountedRef.current) return;
      setIsSaved(true);
      setAlertText(alertMessage(data ?? {}));
      goCompare();
    } catch (error) {
      if (isInCompare) {
        if (isMountedRef.current) goCompare();
      } else setToast(error.code === 'POLICY_NOT_FOUND'
        ? '정책을 찾을 수 없어 비교에 담지 못했어요.'
        : '비교에 담지 못했어요. 다시 시도해 주세요.');
    }
    isSavingRef.current = false;
  }

  async function handleSave() {
    if (!user) {
      goLogin();
      return;
    }
    if (isSavingRef.current) return;
    isSavingRef.current = true;
    const favoritePath = `/me/favorites/${encodeURIComponent(card.policyId)}`;
    try {
      if (isSaved) {
        await api.delete(favoritePath);
        setAlertText('');
      } else {
        const { data } = await api.put(favoritePath);
        setAlertText(alertMessage(data ?? {}));
      }
      setIsSaved(!isSaved);
      setToast(isSaved ? '관심 정책에서 뺐어요' : '관심 정책에 담았어요');
    } catch {
      setToast(isSaved ? '관심 정책에서 빼지 못했어요. 다시 시도해 주세요.' : '관심 정책에 담지 못했어요. 다시 시도해 주세요.');
    }
    isSavingRef.current = false;
  }

  return (
    <SiteLayout>
      <div className="sl-wrap bx-page pd pd-api">
        <div className="pd-head">
          <Breadcrumb items={[['전체 정책', '/policies'], ['정책 상세']]} />
          <div className="pd-chips">
            {eligibility.status && <StatusBadge status={eligibility.status}>{eligibility.statusLabel}</StatusBadge>}
            {eligibility.ruleRecheck && <Tag tone="line">정책 내용이 바뀌어 재확인 중</Tag>}
            {showDeadline && <Tag tone={deadline.tone}>{deadline.text}</Tag>}
            {categoryLabel && <Tag>{categoryLabel}</Tag>}
          </div>
          <div className="pd-title-row">
            <div>
              <h1>{card.name}</h1>
              {card.organization && <p className="pd-agency">{card.organization}</p>}
            </div>
            <div className="pd-side-actions">
              <div className="pd-actions">
                <button type="button" className={`sl-btn bx-btn-lg pd-save${isSaved ? ' is-saved' : ''}`} aria-pressed={isSaved} onClick={handleSave}>
                  <Icon name="bookmark" size={18} filled={isSaved} /> {isSaved ? '관심 정책 저장됨' : '관심 정책'}
                </button>
                <button type="button" className="sl-btn bx-btn-lg" aria-describedby="pd-compare-note" onClick={handleCompare}>
                  <Icon name="columns" size={18} /> {isInCompare ? '비교 목록 보기' : '비교 담기'}
                </button>
                <PageTools onShare={setToast} />
              </div>
              <p id="pd-compare-note" className="pd-compare-note">
                {isCompareFull ? (
                  <>
                    비교 목록이 가득 찼어요. {' '}
                    <Link to={`/compare?ids=${compareIds.map(encodeURIComponent).join(',')}`}>목록에서 빼기</Link>
                  </>
                ) : `${isInCompare ? '비교 목록 보기' : '비교 담기'}를 누르면 관심 정책에도 담겨요.`}
              </p>
            </div>
          </div>
        </div>

        <dl className="pd-summary pd-summary-3 bx-card" aria-label="핵심 정보">
          <div>
            <dt><Icon name="wallet" size={18} strokeWidth={1.8} />지원 내용</dt>
            <dd><b>{card.amountText || CHECK_NOTICE}</b>{card.supportPeriodText && <small>{card.supportPeriodText}</small>}</dd>
          </div>
          <div>
            <dt><Icon name="calendar-range" size={18} strokeWidth={1.8} />신청 기간</dt>
            <dd><b>{period || CHECK_NOTICE}</b></dd>
          </div>
          <div>
            <dt><Icon name="building" size={18} strokeWidth={1.8} />신청처</dt>
            <dd>
              <b>{guide.agency?.name || card.organization || CHECK_NOTICE}</b>
              {agencyInfo.map(info => <small key={info}>{info}</small>)}
            </dd>
          </div>
        </dl>

        <section className="pd-next" aria-label="다음 할 일">
          <div className="pd-next-title">
            <h2>다음 할 일</h2>
            <p>{isClosed ? '신청 기간이 끝났어요' : card.primaryReason || '신청 방법과 필요한 서류를 확인해 보세요'}</p>
          </div>
          <ApplyAction apply={apply} className="bx-btn-lg" onApply={handleApplyClick} />
        </section>

        <div className="pd-layout">
          <article className="pd-content bx-card">
            <nav className="pd-tabs" aria-label="상세 내용 바로가기">
              {tabs.map(([key, label, target]) => (
                <button key={key} type="button" aria-current={tab === key ? 'true' : undefined}
                  className={tab === key ? 'is-active' : ''} onClick={() => goTab(key, target)}>{label}</button>
              ))}
            </nav>

            <section id="pd-summary-box" className="pd-intro" aria-label="요약">
              <Area request={aiSummary} name="AI 설명을">{summary => <AiSummary summary={summary} />}</Area>
              <p className="pd-text pd-body">{detail.description || `등록된 설명이 없어요. ${CHECK_NOTICE}`}</p>
            </section>

            <section id="pd-criteria" className="pd-section">
              <h2>자격 판정 {eligibility.status && <StatusBadge status={eligibility.status}>{eligibility.statusLabel}</StatusBadge>}</h2>
              {user
                ? <Area request={eligibilityRequest} name="자격 판정을">{result => <Eligibility eligibility={result} />}</Area>
                : <LoginNotice>로그인하고 내 상황을 입력하면 조건별 판정을 볼 수 있어요.</LoginNotice>}
            </section>

            <section id="pd-steps" className="pd-section">
              <h2>신청 방법</h2>
              <Area request={guideRequest} name="신청 방법을">
                {result => (
                  <>
                    <ApplyMethod guide={result} />
                    {result.afterApply?.length > 0 && (
                      <div className="pd-after">
                        <h3>신청한 뒤에는</h3>
                        <ul>{result.afterApply.map((text, i) => <li key={i}>{text}</li>)}</ul>
                      </div>
                    )}
                  </>
                )}
              </Area>
            </section>

            <section id="pd-source" className="pd-source" aria-label="원문·출처">
              <Icon name="database" size={16} strokeWidth={1.8} />
              <span>{sourceInfo || '출처 정보가 아직 없어요.'}</span>
              <Link to="/support/inquiry?type=policy">정보가 다르면 1:1 문의</Link>
            </section>
          </article>

          <aside className="pd-side">
            <section className="pd-box bx-card">
              <h2>내 신청 기록</h2>
              {user
                ? <ApplicationRecord application={application} isUpcoming={isUpcoming} onApplied={handleApplied} onDelete={handleDeleteRecord} />
                : <LoginNotice>로그인하면 신청 기록을 남길 수 있어요.</LoginNotice>}
            </section>

            <section className="pd-box bx-card">
              <h2>신청 일정</h2>
              <ul className="pd-schedule">
                {schedules.map((schedule, i) => (
                  <li key={i}>
                    <div>
                      <b>{schedule.label || '일정'}</b>
                      <small>{formatPeriod(schedule) || CHECK_NOTICE}</small>
                      <ExternalLink url={schedule.sourceUrl} className="pd-link">근거 보기</ExternalLink>
                    </div>
                  </li>
                ))}
              </ul>
              {alertText && <p className="pd-remind"><Icon name="bell-ring" size={16} strokeWidth={1.8} />{alertText}</p>}
              <div className="pd-apply-area"><ApplyAction apply={apply} className="pd-apply" onApply={handleApplyClick} /></div>
            </section>

            <section id="pd-docs" className="pd-box bx-card">
              <h2>서류 준비</h2>
              <Area request={documents} name="필요 서류를">
                {checklist => <DocumentList policyId={card.policyId} checklist={checklist} canCheck={!!user} onToast={setToast} />}
              </Area>
              {!user && <LoginNotice>로그인하면 준비한 서류를 체크할 수 있어요.</LoginNotice>}
            </section>

            <Disclaimer>{eligibility.disclaimer || detail.disclaimer}</Disclaimer>
          </aside>
        </div>

        <SatisfactionSurvey updated={formatDate(source.sourceModifiedAt) || '확인 필요'} />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
      {askApplied && canAskApplied && (
        <AppliedDialog siteName="공식 누리집" onYes={handleApplied} onClose={() => setAskApplied(false)} />
      )}
    </SiteLayout>
  );
}
