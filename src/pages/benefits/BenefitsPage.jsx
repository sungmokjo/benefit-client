import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { summary, todos, tabs, judgeInfo, policies, excluded, questions, initialSavedIds } from './benefitsData.js';
import './BenefitsPage.css';

const categories = ['전체', ...new Set(policies.map(p => p.category))];
const sorts = ['마감 가까운 순', '이름순'];

function HeartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.8 8.5c0 4.5-8.8 11-8.8 11s-8.8-6.5-8.8-11a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z" />
    </svg>
  );
}

function BenefitsPage() {
  const [tab, setTab] = useState('all');
  const [category, setCategory] = useState('전체');
  const [sort, setSort] = useState(sorts[0]);
  const [saved, setSaved] = useState(() => Object.fromEntries(initialSavedIds.map(id => [id, true])));
  const [alerts, setAlerts] = useState({});
  const [expanded, setExpanded] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [answers, setAnswers] = useState({});
  const [answered, setAnswered] = useState(false);
  const [toast, setToast] = useState('');
  const dialogRef = useRef(null);

  // 질문 창: 열리면 첫 번째 선택지로 포커스, Esc로 닫기
  useEffect(() => {
    if (!dialogOpen) return undefined;
    dialogRef.current?.querySelector('input')?.focus();
    const onKey = e => { if (e.key === 'Escape') setDialogOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialogOpen]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const count = key => (key === 'all' ? policies.length : policies.filter(p => p.judge === key).length);

  const list = useMemo(() => {
    const result = policies.filter(p => (tab === 'all' || p.judge === tab) && (category === '전체' || p.category === category));
    if (sort === '이름순') return [...result].sort((a, b) => a.title.localeCompare(b.title, 'ko'));
    return [...result].sort((a, b) => (a.days ?? 999) - (b.days ?? 999));
  }, [tab, category, sort]);

  function toggleSave(p) {
    const next = !saved[p.id];
    setSaved(prev => ({ ...prev, [p.id]: next }));
    setToast(next ? '관심 정책에 담았어요' : '관심 정책에서 뺐어요');
  }

  function toggleAlert(p) {
    const next = !alerts[p.id];
    setAlerts(prev => ({ ...prev, [p.id]: next }));
    setToast(next ? '모집이 시작되면 알려드릴게요' : '모집 알림을 껐어요');
  }

  function saveAnswers(e) {
    e.preventDefault();
    setAnswered(true);
    setDialogOpen(false);
    setToast('답변을 저장했어요. 다시 판정한 결과는 서비스 연결 후 보여드려요');
  }

  function renderTodoAction(todo) {
    const { action } = todo;
    if (action.kind === 'questions') {
      return answered
        ? <span className="bp-done">답변 완료</span>
        : <button type="button" className="sl-btn" onClick={() => setDialogOpen(true)}>{action.label}</button>;
    }
    return <Link className={action.primary ? 'sl-btn sl-btn-primary' : 'sl-btn'} to={action.to}>{action.label}</Link>;
  }

  function renderPolicyAction(p) {
    if (p.judge === 'NEEDS_INFO') {
      return <button type="button" className="sl-btn" onClick={() => setDialogOpen(true)}>정보 더 입력하기</button>;
    }
    if (p.judge === 'UPCOMING') {
      return (
        <button type="button" className="sl-btn" aria-pressed={!!alerts[p.id]} onClick={() => toggleAlert(p)}>
          {alerts[p.id] ? '알림 받는 중' : '모집 알림 받기'}
        </button>
      );
    }
    return <Link className="sl-btn sl-btn-primary" to={`/benefits/${p.id}`}>신청 방법 보기</Link>;
  }

  const high = count('LIKELY');
  const check = count('NEEDS_INFO');

  return (
    <SiteLayout>
      <div className="sl-wrap benefits-page">
        <Breadcrumb items={[['맞춤 혜택']]} />
        <div className="bp-title-row">
          <div>
            <h1>맞춤 혜택</h1>
            <p className="bp-lead">
              입력한 상황으로 정책 {summary.checkedCount.toLocaleString()}개를 확인했어요.{' '}
              <b>바로 신청할 수 있는 정책이 {high}개</b>, 정보를 조금 더 알려주면 판단할 수 있는 정책이 {check}개예요.
            </p>
            <p className="bp-meta">
              <span>{summary.judgedAt}</span>
              <span>내 소득: {summary.incomeRatio} <Link to="/income-analysis">소득 분석 보기</Link></span>
            </p>
          </div>
          <PageTools onShare={setToast} />
        </div>

        <section className="bp-section" aria-labelledby="bp-todo-title">
          <h2 id="bp-todo-title">지금 할 일 {todos.length}가지</h2>
          <ol className="bp-todos">
            {todos.map(todo => (
              <li key={todo.id} className={`bp-todo bp-todo-${todo.tone}`}>
                <span className="bp-todo-label">
                  {todo.tone === 'warn'
                    ? <><span className="bp-badge bp-badge-warn bp-badge-q" aria-hidden="true">?</span><span className="bp-tone-warn">{todo.label}</span></>
                    : <span className={`bp-badge bp-badge-${todo.tone === 'danger' ? 'danger' : 'navy'}`}>{todo.label}</span>}
                </span>
                <div className="bp-todo-text">
                  <b>{todo.title}</b>
                  <span>{todo.desc}</span>
                </div>
                <div className="bp-todo-action">{renderTodoAction(todo)}</div>
              </li>
            ))}
          </ol>
        </section>

        <section className="bp-section" aria-labelledby="bp-list-title">
          <h2 id="bp-list-title">내게 맞는 정책</h2>
          <div className="bp-list-head">
            <div className="bp-tabs" role="group" aria-label="판정 상태로 보기">
              {tabs.map(([key, label]) => (
                <button key={key} type="button" aria-pressed={tab === key}
                  className={tab === key ? 'is-active' : ''} onClick={() => setTab(key)}>
                  {label} <span>{count(key)}</span>
                </button>
              ))}
            </div>
            <div className="bp-selects">
              <label>
                <span className="bp-hidden">분야</span>
                <select value={category} onChange={e => setCategory(e.target.value)}>
                  {categories.map(c => <option key={c} value={c}>분야: {c}</option>)}
                </select>
              </label>
              <label>
                <span className="bp-hidden">정렬</span>
                <select value={sort} onChange={e => setSort(e.target.value)}>
                  {sorts.map(s => <option key={s}>{s}</option>)}
                </select>
              </label>
            </div>
          </div>

          <div className="bp-box">
          {list.length === 0 ? (
            <p className="bp-empty">조건에 맞는 정책이 없어요.</p>
          ) : (
            <ul className="bp-list">
              {list.map(p => {
                const [label, tone] = judgeInfo[p.judge];
                return (
                  <li key={p.id} className="bp-item">
                    <div className="bp-item-status">
                      <span className={`bp-badge bp-badge-${tone}`}>{label}</span>
                      <span className={p.days !== null && p.days <= 7 ? 'bp-badge bp-badge-danger' : 'bp-badge bp-badge-navy'}>
                        {p.days !== null ? `D-${p.days}` : p.judge === 'UPCOMING' ? '예정' : '상시'}
                      </span>
                    </div>
                    <div className="bp-item-main">
                      <span className="bp-agency">{p.agency}</span>
                      <Link to={`/benefits/${p.id}`} className="bp-item-title">{p.title}</Link>
                      <ul className="bp-conds" aria-label="조건 확인 결과">
                        {p.conds.map(([cond, ok]) => (
                          <li key={cond} className={ok ? 'is-ok' : 'is-check'}>
                            <span className="bp-cond-icon" aria-hidden="true">{ok ? '✓' : '?'}</span>
                            {cond}
                            <span className="bp-hidden">{ok ? ' 충족' : ' 확인 필요'}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bp-item-support">
                      <b>{p.support}</b>
                      <span>{p.period}</span>
                    </div>
                    <div className="bp-item-action">
                      {renderPolicyAction(p)}
                      <button type="button" className="bp-heart" aria-pressed={!!saved[p.id]}
                        aria-label={saved[p.id] ? '관심 정책에서 빼기' : '관심 정책에 담기'} onClick={() => toggleSave(p)}>
                        <HeartIcon />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="bp-excluded">
            <p>
              <span className="bp-x" aria-hidden="true">✕</span>
              <b>조건이 맞지 않는 정책 {excluded.length}개</b>
              <span>{excluded.slice(0, 2).map(([t]) => t).join(', ')} 등 · 이유와 함께 볼 수 있어요</span>
            </p>
            <button type="button" aria-expanded={expanded} onClick={() => setExpanded(v => !v)}>
              {expanded ? '접기' : '펼치기'} <span aria-hidden="true">{expanded ? '▴' : '▾'}</span>
            </button>
          </div>
          {expanded && (
            <ul className="bp-excluded-list">
              {excluded.map(([title, reason]) => (
                <li key={title}><b>{title}</b><span>{reason}</span></li>
              ))}
            </ul>
          )}
          </div>
          <p className="bp-notice"><span aria-hidden="true">ⓘ</span> 최종 지원 여부는 담당 기관 심사로 결정됩니다. 현재 화면은 예시 데이터예요.</p>
        </section>

        <SatisfactionSurvey />
      </div>

      {dialogOpen && (
        <div className="bp-overlay" onClick={() => setDialogOpen(false)}>
          <form ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="bp-q-title" className="bp-dialog"
            onClick={e => e.stopPropagation()} onSubmit={saveAnswers}>
            <h2 id="bp-q-title">질문 {questions.length}개에 답하기</h2>
            <p>답하면 &lsquo;추가 정보 확인 필요&rsquo; 정책을 다시 판정해요.</p>
            {questions.map(([key, q, options]) => (
              <fieldset key={key}>
                <legend>{q}</legend>
                {options.map(o => (
                  <label key={o}>
                    <input type="radio" name={key} value={o} checked={answers[key] === o}
                      onChange={() => setAnswers(prev => ({ ...prev, [key]: o }))} />
                    {o}
                  </label>
                ))}
              </fieldset>
            ))}
            <div className="bp-dialog-actions">
              <button type="button" className="sl-btn" onClick={() => setDialogOpen(false)}>닫기</button>
              <button type="submit" className="sl-btn sl-btn-dark" disabled={Object.keys(answers).length < questions.length}>저장하고 다시 판정</button>
            </div>
          </form>
        </div>
      )}
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}

export default BenefitsPage;
