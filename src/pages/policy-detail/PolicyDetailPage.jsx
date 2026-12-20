import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SiteLayout, { Breadcrumb } from '../../components/layout/SiteLayout.jsx';
import { policies, defaultPolicyId } from './policyDetailData.js';
import './PolicyDetailPage.css';

const icons = {
  wallet: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M16 12h2M3 9h18" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18" /></>,
  doc: <><path d="M6 3h8l4 4v14H6Z" /><path d="M14 3v4h4M9 13h6m-6 4h4" /></>,
  building: <><rect x="4" y="3" width="16" height="18" rx="1" /><path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01M10 21v-4h4v4" /></>,
  heart: <path d="M20.8 8.5c0 4.5-8.8 11-8.8 11s-8.8-6.5-8.8-11a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z" />,
  columns: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M12 4v16" /></>,
  share: <><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.2 10.8 7.6-4.4m-7.6 6.8 7.6 4.4" /></>,
  flag: <><path d="M5 21V4" /><path d="M5 4h11l-2 4 2 4H5" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  question: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01" /></>,
  x: <><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></>,
  quote: <path d="M7 7h4v4c0 3-1 5-4 6M14 7h4v4c0 3-1 5-4 6" />,
  db: <><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" /></>,
  bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
};

function Icon({ name, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
  );
}

const statusLabel = {
  eligible: ['신청 가능성 높음', 'check'],
  check: ['추가 정보 확인 필요', 'question'],
  ineligible: ['일부 조건 미충족', 'x'],
};
const criteriaLabel = { pass: '충족', check: '확인 필요', fail: '미충족' };
const criteriaIcon = { pass: 'check', check: 'question', fail: 'x' };

const tabs = [
  ['summary', '요약'],
  ['criteria', '자격 판정'],
  ['steps', '신청 방법'],
  ['documents', '필요 서류'],
  ['duplicate', '중복 수혜'],
  ['source', '원문·출처'],
];

function StatusBadge({ status }) {
  const [label, icon] = statusLabel[status];
  return <span className={`pd-badge pd-badge-${status}`}><Icon name={icon} size={12} />{label}</span>;
}

export default function PolicyDetailPage() {
  const { id } = useParams();
  const policy = policies[id ?? defaultPolicyId];

  const [saved, setSaved] = useState(false);
  const [inCompare, setInCompare] = useState(false);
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
          <Link className="pd-btn" to="/benefits">맞춤 혜택으로 돌아가기</Link>
        </div>
      </SiteLayout>
    );
  }

  const notify = setToast;

  function goTab(key) {
    setTab(key);
    document.getElementById(`pd-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify('주소를 복사했어요');
    } catch {
      notify('주소를 복사하지 못했어요. 주소창에서 직접 복사해 주세요.');
    }
  }

  const doneCount = docs.filter(doc => doc.done).length;

  return (
    <SiteLayout>
      <div className="sl-wrap pd">
        <Breadcrumb items={policy.path} />
        <div className="pd-chips">
          <StatusBadge status={policy.status} />
          <span className="pd-chip pd-chip-dday">D-{policy.dday}</span>
          {policy.tags.map(tag => <span key={tag} className="pd-chip">{tag}</span>)}
        </div>

        <div className="pd-title-row">
          <div>
            <h1>{policy.title}</h1>
            <p className="pd-agency">{policy.agency}</p>
          </div>
          <div className="pd-actions">
            <button type="button" className={`pd-btn pd-btn-line${saved ? ' is-on' : ''}`} aria-pressed={saved}
              onClick={() => { setSaved(!saved); notify(saved ? '관심 정책에서 뺐어요' : '관심 정책에 담았어요'); }}>
              <Icon name="heart" size={15} /> 관심 정책
            </button>
            <button type="button" className={`pd-btn${inCompare ? ' is-on' : ''}`} aria-pressed={inCompare}
              onClick={() => { setInCompare(!inCompare); notify(inCompare ? '비교 목록에서 뺐어요' : '비교 목록에 담았어요'); }}>
              <Icon name="columns" size={15} /> 비교 담기
            </button>
            <button type="button" className="pd-btn" onClick={share}><Icon name="share" size={15} /> 공유</button>
            <button type="button" className="pd-btn pd-btn-ghost" onClick={() => notify('오류 신고는 서비스 연결 후 제공돼요')}>
              <Icon name="flag" size={15} /> 오류 신고
            </button>
          </div>
        </div>

        <section className="pd-summary" aria-label="핵심 정보">
          {policy.summary.map(item => (
            <div key={item.label}>
              <span className="pd-summary-label"><Icon name={item.icon} size={14} />{item.label}</span>
              <b>{item.value}</b>
              {item.note && <small>{item.note}</small>}
            </div>
          ))}
        </section>

        <div className="pd-layout">
          <article className="pd-card pd-content">
            <div className="pd-tabs" role="tablist">
              {tabs.map(([key, label]) => (
                <button key={key} type="button" role="tab" aria-selected={tab === key}
                  className={tab === key ? 'is-active' : ''} onClick={() => goTab(key)}>{label}</button>
              ))}
            </div>

            <section id="pd-summary" className="pd-ai">
              <p className="pd-ai-head"><b>AI 설명</b> 원문을 쉽게 요약했어요 · 검증 통과</p>
              <ol>{policy.aiSummary.map(line => <li key={line}>{line}</li>)}</ol>
            </section>

            <section id="pd-criteria" className="pd-section">
              <h2>자격 판정 <StatusBadge status={policy.status} /></h2>
              <ul className="pd-criteria">
                {policy.criteria.map(item => (
                  <li key={item.title} className={`is-${item.result}`}>
                    <Icon name={criteriaIcon[item.result]} size={20} />
                    <div><b>{item.title}</b><small>{item.input}</small></div>
                    <span>{criteriaLabel[item.result]}</span>
                  </li>
                ))}
              </ul>
              <p className="pd-quote"><Icon name="quote" size={14} />{policy.criteriaSource}</p>
            </section>

            <section id="pd-steps" className="pd-section">
              <h2>신청 방법</h2>
              <ol className="pd-steps">
                {policy.steps.map((step, i) => (
                  <li key={step.title}><span>{i + 1}</span><b>{step.title}</b><small>{step.desc}</small></li>
                ))}
              </ol>
            </section>

            <section id="pd-documents" className="pd-section">
              <h2>필요 서류</h2>
              <ul className="pd-doc-list">
                {docs.map(doc => <li key={doc.name}>{doc.name}<span>{doc.done ? '준비 완료' : '준비 필요'}</span></li>)}
              </ul>
            </section>

            <section id="pd-duplicate" className="pd-section">
              <h2>중복 수혜</h2>
              <p className="pd-text">{policy.duplicate}</p>
            </section>

            <section id="pd-source" className="pd-source">
              <Icon name="db" size={15} />
              <span>원천: {policy.source.name} · 원천 수정일 {policy.source.updated} · 수집일 {policy.source.collected} · 검수일 {policy.source.reviewed}</span>
              <button type="button" onClick={() => notify('원문 링크는 API 연결 후 제공돼요')}>원문 보기</button>
            </section>
          </article>

          <aside className="pd-side">
            <section className="pd-card">
              <h3>신청 일정</h3>
              <ul className="pd-schedule">
                {policy.schedule.map(item => (
                  <li key={item.title}><span>D-{item.dday}</span><div><b>{item.title}</b><small>{item.date}</small></div></li>
                ))}
              </ul>
              <p className="pd-remind"><Icon name="bell" size={14} /> 관심 저장하면 시작일 · D-7 · D-1에 알려드려요</p>
              <button type="button" className="pd-apply" onClick={() => notify('공식 신청 사이트 연결은 API 연결 후 제공돼요')}>
                {policy.applyLabel} <Icon name="external" size={15} />
              </button>
            </section>

            <section className="pd-card">
              <div className="pd-docs-head"><h3>서류 준비</h3><b>{doneCount} / {docs.length}</b></div>
              <div className="pd-progress"><i style={{ width: `${(doneCount / docs.length) * 100}%` }} /></div>
              {docs.map((doc, i) => (
                <label key={doc.name} className="pd-check">
                  <input type="checkbox" checked={doc.done}
                    onChange={() => setDocs(list => list.map((d, j) => (j === i ? { ...d, done: !d.done } : d)))} />
                  {doc.name}
                </label>
              ))}
              <button type="button" className="pd-soft" onClick={() => goTab('documents')}>서류 체크리스트 열기</button>
            </section>

            <p className="pd-note"><Icon name="info" size={14} /> 최종 지원 여부는 담당 기관 심사로 결정됩니다.</p>
          </aside>
        </div>
      </div>
      {toast && <div className="pd-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
