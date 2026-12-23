import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import useApi from '../../api/useApi.js';
import { useUser } from '../../auth/session.js';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { DdayTag, Disclaimer, Icon, Mark, StatusBadge, Tag } from '../benefits/ui/BenefitsUi.jsx';
import PolicyGonePage from '../error/PolicyGonePage.jsx';
import ApiPolicyDetail from './ApiPolicyDetail.jsx';
import { policies, defaultPolicyId } from './policyDetailData.js';
import { POLICY_ID, getProgress, setStep, toggleDoc, useNationalScholarship } from '../../application/nationalScholarship.js';
import AppliedDialog from './AppliedDialog.jsx';
import './PolicyDetailPage.css';

const criteriaLabel = { pass: '충족', check: '확인 필요', fail: '미충족' };
// 핵심 정보 4칸의 아이콘 (지원 내용 · 신청 기간 · 서류 마감 · 신청처 순서)
const summaryIcons = ['wallet', 'calendar-range', 'file-check', 'building'];

// 탭을 누르면 해당 영역으로 스크롤합니다. 필요 서류는 오른쪽 서류 준비 카드, 중복 수혜·원문은 출처 상자로 갑니다.
const tabs = [
  ['summary', '요약', 'pd-summary-box'],
  ['criteria', '자격 판정', 'pd-criteria'],
  ['steps', '신청 방법', 'pd-steps'],
  ['documents', '필요 서류', 'pd-docs'],
  ['duplicate', '중복 수혜', 'pd-source'],
  ['source', '원문·출처', 'pd-source'],
];

// 신청한 뒤 '다음 할 일' 제목 (phase: application/nationalScholarship.js의 getProgress)
const nextTitles = {
  docs: missing => `신청은 끝났지만 아직 남았어요: ${missing.join(', ')}`,
  waiting: () => '필요한 서류를 모두 체크했어요. 이제 재단의 결과 안내를 기다리면 돼요',
  finished: () => '심사 결과가 나온 신청으로 기록했어요',
};

// 마감일이 없는 상시 정책은 dday가 null이에요. 모집 예정처럼 '상시'가 아닌 경우는 ddayLabel로 문구를 정해요.

// 정책 id가 바뀌거나 로그인한 사람이 바뀌면 화면 상태를 새로 시작해요. 이전 사람의 판정이 남지 않아야 합니다.
export default function PolicyDetailPage() {
  const { id = defaultPolicyId } = useParams();
  const user = useUser();
  return <PolicyLoader key={`${id}:${user?.userId ?? 'guest'}`} id={id} />;
}

function PolicyLoader({ id }) {
  const messageRef = useRef(null);
  const { data, error, loading, reload } = useApi(`/policies/${encodeURIComponent(id)}`);

  // 예시 정책은 API 주소가 설정되지 않은 배포에서만 보여 줍니다.
  if (error?.code === 'CONFIG_ERROR') {
    return Object.hasOwn(policies, id) ? <PolicyDetail policy={policies[id]} /> : <PolicyGonePage />;
  }
  // 없는 정책은 이름이 빠진 200으로도 오고, 숫자가 아닌 id는 400으로 와요. 서버 점검 등으로 온 다른 404는 오류로 안내합니다.
  const isMissing = error
    ? error.code === 'INVALID_INPUT' || error.code === 'POLICY_NOT_FOUND'
    : !loading && !data?.card?.name;
  if (isMissing) return <PolicyGonePage />;
  if (!loading && !error) return <ApiPolicyDetail detail={data} />;

  // 누른 버튼이 사라지므로 키보드 포커스를 안내 영역으로 옮깁니다.
  function handleRetry() {
    reload();
    messageRef.current?.focus();
  }

  return (
    <SiteLayout>
      <div className="sl-wrap bx-page pd-empty" ref={messageRef} tabIndex={-1}>
        {loading ? <p role="status">정책을 불러오고 있어요.</p> : (
          <>
            <div role="alert">
              <h1>정책을 불러오지 못했어요</h1>
              <p>잠시 후 다시 시도해 주세요.</p>
            </div>
            <button type="button" className="sl-btn" onClick={handleRetry}>다시 시도</button>
          </>
        )}
      </div>
    </SiteLayout>
  );
}

// 예시 정책 화면. API 정책은 ApiPolicyDetail.jsx에서 그립니다.
function PolicyDetail({ policy }) {
  // 비교 목록은 URL로 주고받아요: 혜택 비교(/compare?ids=a,b)에서 정책 이름을 누르면 ?compare=a,b가 붙어 와요.
  const [searchParams] = useSearchParams();
  const compareIds = (searchParams.get('compare') ?? '').split(',').filter(Boolean);
  const inCompare = compareIds.includes(policy?.id);
  const compareHref = `/compare?ids=${[...new Set([...compareIds, policy?.id])].join(',')}`;

  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState('summary');
  const [toast, setToast] = useState('');
  const [localDocs, setLocalDocs] = useState(() => policy?.documents ?? []);
  const [askApplied, setAskApplied] = useState(false);

  // 신청 상태를 저장하는 정책은 아직 국가장학금뿐이에요. 나머지는 이 화면 안에서만 체크돼요.
  const national = useNationalScholarship();
  const tracked = policy?.id === POLICY_ID;
  const { phase, missing, applied } = tracked ? getProgress(national) : { phase: 'before', missing: [], applied: false };
  const docs = tracked ? localDocs.map(doc => ({ ...doc, done: national.docs[doc.id] })) : localDocs;

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!policy) {
    return (
      <SiteLayout>
        <div className="sl-wrap bx-page pd-empty">
          <h1>정책을 찾을 수 없어요</h1>
          <p>주소가 바뀌었거나 모집이 끝나 내려간 정책일 수 있어요.</p>
          <Link className="sl-btn" to="/benefits">맞춤 혜택으로 돌아가기</Link>
        </div>
      </SiteLayout>
    );
  }

  const notify = setToast;
  const goApply = () => notify('공식 신청 사이트 연결은 API 연결 후 제공돼요');

  function goTab(key, target) {
    setTab(key);
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function toggleDocAt(index) {
    if (tracked) toggleDoc(docs[index].id);
    else setLocalDocs(list => list.map((d, j) => (j === index ? { ...d, done: !d.done } : d)));
  }

  function confirmApplied() {
    setStep(1);
    setAskApplied(false);
    notify('신청 완료로 기록했어요. 남은 할 일을 확인해 주세요');
  }

  function undoApplied() {
    setStep(0);
    notify('신청 전으로 되돌렸어요');
  }

  // 공식 사이트 주소가 있으면 새 탭으로 열고, 아직 신청 전이면 돌아왔을 때 볼 질문을 띄워 둬요.
  function renderApply(className, label, iconSize) {
    const content = <>{label} <Icon name="external" size={iconSize} /></>;
    if (!policy.applyUrl) return <button type="button" className={className} onClick={goApply}>{content}</button>;
    return (
      <a className={className} href={policy.applyUrl} target="_blank" rel="noopener noreferrer"
        onClick={() => { if (!applied) setAskApplied(true); }}>{content}</a>
    );
  }

  // 신청을 마쳤으면 첫 번째 마감(학생 신청) 대신 다음 마감을 보여 줘요.
  const headDday = phase === 'docs' ? policy.schedule[1].dday : policy.dday;
  const doneCount = docs.filter(doc => doc.done).length;
  const stepsDone = { before: 0, docs: 1, waiting: 2, finished: 3 }[phase];

  return (
    <SiteLayout>
      <div className="sl-wrap bx-page pd">
        <div className="pd-head">
          <Breadcrumb items={policy.path} />
          <div className="pd-chips">
            <StatusBadge status={policy.status} />
            {applied && <Tag tone="line">신청 완료</Tag>}
            {(phase === 'before' || phase === 'docs') && <DdayTag days={headDday} label={policy.ddayLabel} />}
            {policy.tags.map((tag, i) => <Tag key={tag} tone={i === 0 ? 'plain' : 'line'}>{tag}</Tag>)}
          </div>
          <div className="pd-title-row">
            <div>
              <h1>{policy.title}</h1>
              <p className="pd-agency">{policy.agency}</p>
            </div>
            <div className="pd-actions">
              <button type="button" className={`sl-btn bx-btn-lg pd-save${saved ? ' is-saved' : ''}`} aria-pressed={saved}
                onClick={() => { setSaved(!saved); notify(saved ? '관심 정책에서 뺐어요' : '관심 정책에 담았어요'); }}>
                <Icon name="bookmark" size={18} filled={saved} /> {saved ? '관심 정책 저장됨' : '관심 정책'}
              </button>
              <Link to={compareHref} className="sl-btn bx-btn-lg">
                <Icon name="columns" size={18} /> {inCompare ? '비교 목록 보기' : '비교 담기'}
              </Link>
              <PageTools onShare={notify} />
            </div>
          </div>
        </div>

        <dl className="pd-summary bx-card" aria-label="핵심 정보">
          {policy.summary.map((item, i) => (
            <div key={item.label}>
              <dt><Icon name={summaryIcons[i] ?? 'info'} size={18} strokeWidth={1.8} />{item.label}</dt>
              <dd><b>{item.value}</b>{item.note && <small>{item.note}</small>}</dd>
            </div>
          ))}
        </dl>

        <section className="pd-next" aria-label="다음 할 일">
          <div className="pd-next-title"><h2>다음 할 일</h2><p>{applied ? nextTitles[phase](missing) : policy.nextAction.title}</p></div>
          <ol>
            {policy.nextAction.steps.map((step, i) => {
              const done = stepsDone > i;
              return (
                <li key={step.title} className={done ? 'is-done' : ''}>
                  <span className="pd-num" aria-hidden="true">{done ? <Icon name="check" size={16} /> : i + 1}</span>
                  <div><b>{step.title}</b><small>{done ? '완료로 기록했어요' : step.desc}</small></div>
                </li>
              );
            })}
          </ol>
          {applied ? (
            <div className="pd-next-action">
              {phase === 'docs'
                ? <Link className="sl-btn sl-btn-primary bx-btn-lg" to="/mypage?tab=documents">남은 서류 챙기기</Link>
                : <Link className="sl-btn bx-btn-lg" to="/mypage?tab=applications">신청 현황 보기</Link>}
              {phase !== 'finished' && <button type="button" className="pd-undo" onClick={undoApplied}>아직 신청 전이에요</button>}
            </div>
          ) : renderApply('sl-btn sl-btn-primary bx-btn-lg', '신청하러 가기', 18)}
        </section>

        <div className="pd-layout">
          <article className="pd-content bx-card">
            <div className="pd-tabs" role="tablist">
              {tabs.map(([key, label, target]) => (
                <button key={key} type="button" role="tab" aria-selected={tab === key}
                  className={tab === key ? 'is-active' : ''} onClick={() => goTab(key, target)}>{label}</button>
              ))}
            </div>

            <section id="pd-summary-box" className="pd-ai" aria-label="요약">
              <p className="pd-ai-note"><Tag tone="line">AI 설명</Tag>공고 원문을 쉬운 말로 줄였어요. 숫자와 날짜는 원문과 대조했어요.</p>
              <ul>{policy.aiSummary.map(line => <li key={line}>{line}</li>)}</ul>
            </section>

            <section id="pd-criteria" className="pd-section">
              <h2>자격 판정 <StatusBadge status={policy.status} /></h2>
              <ul className="pd-criteria">
                {policy.criteria.map(item => (
                  <li key={item.title}>
                    <Mark result={item.result} />
                    <div><b>{item.title}</b><small>{item.input}</small></div>
                    <span className={`pd-result pd-result-${item.result}`}>{criteriaLabel[item.result]}</span>
                  </li>
                ))}
              </ul>
              <p className="pd-quote"><Icon name="quote" size={18} strokeWidth={1.6} />{policy.criteriaSource}</p>
            </section>

            <section id="pd-steps" className="pd-section">
              <h2>신청 방법</h2>
              <ol className="pd-steps">
                {policy.steps.map((step, i) => (
                  <li key={step.title}><span aria-hidden="true">{i + 1}</span><b>{step.title}</b><small>{step.desc}</small></li>
                ))}
              </ol>
            </section>

            <section id="pd-source" className="pd-source">
              <Icon name="database" size={16} strokeWidth={1.8} />
              <span>{policy.source.name} · 원천 수정 {policy.source.updated} · 수집 {policy.source.collected} · 규칙 검토 {policy.source.reviewed}</span>
              <button type="button" className="is-link" onClick={() => notify('원문 링크는 API 연결 후 제공돼요')}>원문 보기</button>
              <button type="button" onClick={() => notify('1:1 문의는 고객센터 연결 후 제공돼요')}>정보가 다르면 1:1 문의</button>
            </section>
          </article>

          <aside className="pd-side">
            <section className="pd-box bx-card">
              <h3>신청 일정</h3>
              <ul className="pd-schedule">
                {policy.schedule.map((item, i) => (
                  <li key={item.title}>
                    <DdayTag days={item.dday} label={stepsDone > i ? '완료' : item.ddayLabel} />
                    <div><b>{item.title}</b><small>{item.date}</small></div>
                  </li>
                ))}
              </ul>
              <p className="pd-remind"><Icon name="bell-ring" size={16} strokeWidth={1.8} />관심 정책으로 저장하면 시작일, 7일 전, 3일 전, 1일 전에 알려드려요</p>
              {renderApply(`sl-btn pd-apply${applied ? '' : ' sl-btn-primary'}`, applied ? '한국장학재단 누리집 열기' : policy.applyLabel, 20)}
            </section>

            <section id="pd-docs" className="pd-box bx-card">
              <div className="pd-docs-head"><h3>서류 준비</h3><span>{doneCount} / {docs.length}</span></div>
              <div className="pd-progress"><i style={{ width: `${docs.length ? (doneCount / docs.length) * 100 : 0}%` }} /></div>
              {docs.map((doc, i) => (
                <label key={doc.name} className="bx-check">
                  <input type="checkbox" checked={doc.done}
                    onChange={() => toggleDocAt(i)} />
                  {doc.name}
                </label>
              ))}
              <Link className="sl-btn bx-btn pd-docs-btn" to="/mypage?tab=documents">서류 체크리스트 열기</Link>
            </section>

            <Disclaimer />
          </aside>
        </div>

        <SatisfactionSurvey />
      </div>
      {askApplied && <AppliedDialog onYes={confirmApplied} onClose={() => setAskApplied(false)} />}
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
