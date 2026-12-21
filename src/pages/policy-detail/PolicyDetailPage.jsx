import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { policies, defaultPolicyId } from './policyDetailData.js';
import './PolicyDetailPage.css';

const icons = {
  heart: <path d="M20.8 8.5c0 4.5-8.8 11-8.8 11s-8.8-6.5-8.8-11a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
};

function Icon({ name, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
  );
}

// 판정 상태 키는 API 명세의 MatchStatus(LIKELY, NEEDS_INFO, UPCOMING …)와 같아요.
const statusLabel = {
  LIKELY: '신청 가능성 높음',
  NEEDS_INFO: '추가 정보 확인 필요',
  UPCOMING: '모집 예정',
  PARTIAL: '일부 조건 미충족',
  INELIGIBLE: '해당하지 않음',
};
const criteriaLabel = { pass: '충족', check: '확인 필요', fail: '미충족' };
const criteriaClass = { pass: 'ok', check: 'warn', fail: 'mute' };
const statusClass = { LIKELY: 'ok', NEEDS_INFO: 'warn', UPCOMING: 'info', PARTIAL: 'mute', INELIGIBLE: 'mute' };

// 탭을 누르면 해당 영역으로 스크롤합니다. 필요 서류는 오른쪽 서류 준비 카드, 중복 수혜·원문은 출처 상자로 갑니다.
const tabs = [
  ['summary', '요약', 'pd-summary-box'],
  ['criteria', '자격 판정', 'pd-criteria'],
  ['steps', '신청 방법', 'pd-steps'],
  ['documents', '필요 서류', 'pd-docs'],
  ['duplicate', '중복 수혜', 'pd-source'],
  ['source', '원문·출처', 'pd-source'],
];

// 마감일이 없는 상시 정책은 dday가 null이에요. 모집 예정처럼 '상시'가 아닌 경우는 ddayLabel로 문구를 정해요.
const ddayText = dday => (dday == null ? '상시' : `D-${dday}`);

function StatusLabel({ status }) {
  return <span className={`sl-label sl-label-${statusClass[status]}`}>{statusLabel[status]}</span>;
}

// 정책 id가 바뀌면(예: /benefits/a → /benefits/b) 화면 상태를 새로 시작해요.
export default function PolicyDetailPage() {
  const { id = defaultPolicyId } = useParams();
  return <PolicyDetail key={id} policy={policies[id]} />;
}

function PolicyDetail({ policy }) {
  // 비교 목록은 URL로 주고받아요: 혜택 비교(/compare?ids=a,b)에서 정책 이름을 누르면 ?compare=a,b가 붙어 와요.
  const [searchParams] = useSearchParams();
  const compareIds = (searchParams.get('compare') ?? '').split(',').filter(Boolean);
  const inCompare = compareIds.includes(policy?.id);
  const compareHref = `/compare?ids=${[...new Set([...compareIds, policy?.id])].join(',')}`;

  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState('summary');
  const [toast, setToast] = useState('');
  const [docs, setDocs] = useState(() => policy?.documents ?? []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!policy) {
    return (
      <SiteLayout>
        <div className="sl-wrap pd-empty">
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

  const doneCount = docs.filter(doc => doc.done).length;

  return (
    <SiteLayout>
      <div className="sl-wrap pd">
        <Breadcrumb items={policy.path} />
        <div className="pd-chips">
          <StatusLabel status={policy.status} />
          <span className="sl-label sl-label-info">{policy.ddayLabel ?? (policy.dday == null ? '상시 신청' : `마감 D-${policy.dday}`)}</span>
          <span className="pd-tags">{policy.tags.join(' · ')}</span>
        </div>

        <div className="pd-title-row">
          <div>
            <h1>{policy.title}</h1>
            <p className="pd-agency">{policy.agency}</p>
          </div>
          <div className="pd-actions">
            <button type="button" className="sl-btn" aria-pressed={saved}
              onClick={() => { setSaved(!saved); notify(saved ? '관심 정책에서 뺐어요' : '관심 정책에 담았어요'); }}>
              <Icon name="heart" size={14} /> {saved ? '관심 정책 저장됨' : '관심 정책'}
            </button>
            <Link to={compareHref} className="sl-btn">
              <Icon name="plus" size={14} /> {inCompare ? '비교 목록 보기' : '비교 담기'}
            </Link>
            <PageTools onShare={notify} />
          </div>
        </div>

        <dl className="pd-summary" aria-label="핵심 정보">
          {policy.summary.map(item => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd><b>{item.value}</b>{item.note && <small>{item.note}</small>}</dd>
            </div>
          ))}
        </dl>

        <section className="pd-next" aria-label="다음 할 일">
          <div className="pd-next-title"><h2>다음 할 일</h2><p>{policy.nextAction.title}</p></div>
          <ol>
            {policy.nextAction.steps.map(step => (
              <li key={step.title}><b>{step.title}</b><small>{step.desc}</small></li>
            ))}
          </ol>
          <button type="button" className="sl-btn sl-btn-primary pd-next-btn" onClick={goApply}>신청하러 가기 <Icon name="external" size={14} /></button>
        </section>

        <div className="pd-layout">
          <article className="pd-content">
            <div className="pd-tabs" role="tablist">
              {tabs.map(([key, label, target]) => (
                <button key={key} type="button" role="tab" aria-selected={tab === key}
                  className={tab === key ? 'is-active' : ''} onClick={() => goTab(key, target)}>{label}</button>
              ))}
            </div>

            <section id="pd-summary-box" className="pd-ai">
              <h2 className="pd-ai-head">한눈에 보기</h2>
              <p className="pd-ai-note">공고 원문을 쉬운 말로 옮겼어요(AI 요약). 숫자와 날짜는 원문과 대조했어요.</p>
              <ul>{policy.aiSummary.map(line => <li key={line}>{line}</li>)}</ul>
            </section>

            <section id="pd-criteria" className="pd-section">
              <h2>자격 판정 <StatusLabel status={policy.status} /></h2>
              <table className="pd-table">
                <thead><tr><th scope="col">조건</th><th scope="col">내 정보</th><th scope="col">결과</th></tr></thead>
                <tbody>
                  {policy.criteria.map(item => (
                    <tr key={item.title}>
                      <th scope="row">{item.title}</th>
                      <td>{item.input.replace(/^입력: /, '')}</td>
                      <td className={`pd-result pd-result-${criteriaClass[item.result]}`}>{criteriaLabel[item.result]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="pd-quote">{policy.criteriaSource}</p>
            </section>

            <section id="pd-steps" className="pd-section">
              <h2>신청 방법</h2>
              <ol className="pd-steps">
                {policy.steps.map((step, i) => (
                  <li key={step.title}><span>{i + 1}단계</span><b>{step.title}</b><small>{step.desc}</small></li>
                ))}
              </ol>
            </section>

            <section id="pd-source" className="pd-source">
              <span>출처: {policy.source.name} · 원천 수정 {policy.source.updated} · 수집 {policy.source.collected} · 규칙 검토 {policy.source.reviewed}</span>
              <button type="button" onClick={() => notify('원문 링크는 API 연결 후 제공돼요')}>원문 보기</button>
              <button type="button" onClick={() => notify('1:1 문의는 고객센터 연결 후 제공돼요')}>정보가 다르면 1:1 문의</button>
            </section>
          </article>

          <aside className="pd-side">
            <section className="pd-box">
              <h3>신청 일정</h3>
              <ul className="pd-schedule">
                {policy.schedule.map(item => (
                  <li key={item.title}><div><b>{item.title}</b><small>{item.date}</small></div><span>{item.ddayLabel ?? ddayText(item.dday)}</span></li>
                ))}
              </ul>
              <p className="pd-remind">관심 정책으로 저장하면 시작일, 7일 전, 1일 전에 알려드려요</p>
              <button type="button" className="sl-btn sl-btn-primary pd-apply" onClick={goApply}>
                {policy.applyLabel} <Icon name="external" size={14} />
              </button>
            </section>

            <section id="pd-docs" className="pd-box">
              <div className="pd-docs-head"><h3>서류 준비</h3><span>{doneCount} / {docs.length}</span></div>
              <div className="pd-progress"><i style={{ width: `${docs.length ? (doneCount / docs.length) * 100 : 0}%` }} /></div>
              {docs.map((doc, i) => (
                <label key={doc.name} className="pd-check">
                  <input type="checkbox" checked={doc.done}
                    onChange={() => setDocs(list => list.map((d, j) => (j === i ? { ...d, done: !d.done } : d)))} />
                  {doc.name}
                </label>
              ))}
              <Link className="sl-btn pd-apply" to="/mypage?tab=documents">서류 체크리스트 열기</Link>
            </section>

            <p className="pd-note">※ 최종 지원 여부는 담당 기관 심사로 결정됩니다.</p>
          </aside>
        </div>

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
