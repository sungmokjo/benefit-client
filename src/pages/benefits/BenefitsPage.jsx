import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SiteLayout, { SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { BookmarkButton, Disclaimer, DdayTag, Icon, Mark, PageHead, SelectBox, StatusBadge, UnderlineTabs } from './ui/BenefitsUi.jsx';
import { summary, todos as baseTodos, nationalDocsTodo, tabs, policies, excluded, questions, initialSavedIds } from './benefitsData.js';
import { getProgress, useNationalScholarship } from '../../application/nationalScholarship.js';
import ApiBenefits from './ApiBenefits.jsx';
import { isApiConfigured } from './benefitsApi.js';
import './BenefitsPage.css';

const categories = ['전체', ...new Set(policies.map(p => p.category))];
const sorts = ['마감 가까운 순', '이름순'];

// API 주소가 없는 배포에서만 보여 주는 예시 화면
function ExampleBenefits() {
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

  // 국가장학금 할 일은 신청 상태를 따라 바뀌어요: 신청 전 → 남은 서류 → (다 챙기면) 없음
  const { phase, missing } = getProgress(useNationalScholarship());
  const todos = baseTodos.flatMap(todo => {
    if (todo.id !== 'national' || phase === 'before') return [todo];
    if (phase !== 'docs') return [];
    return [{ ...nationalDocsTodo, desc: `${nationalDocsTodo.desc} · ${missing.join(', ')}` }];
  });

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
        : <button type="button" className="sl-btn bx-btn" onClick={() => setDialogOpen(true)}>{action.label}</button>;
    }
    return <Link className={action.primary ? 'sl-btn bx-btn sl-btn-primary' : 'sl-btn bx-btn'} to={action.to}>{action.label}</Link>;
  }

  function renderPolicyAction(p) {
    if (p.judge === 'NEEDS_INFO') {
      return <button type="button" className="sl-btn bx-btn" onClick={() => setDialogOpen(true)}>정보 더 입력하기</button>;
    }
    if (p.judge === 'UPCOMING') {
      return (
        <button type="button" className="sl-btn bx-btn" aria-pressed={!!alerts[p.id]} onClick={() => toggleAlert(p)}>
          {alerts[p.id] ? '알림 받는 중' : '모집 알림 받기'}
        </button>
      );
    }
    return <Link className="sl-btn bx-btn sl-btn-primary" to={`/benefits/${p.id}`}>신청 방법 보기</Link>;
  }

  const high = count('LIKELY');
  const check = count('NEEDS_INFO');

  return (
    <SiteLayout>
      <div className="sl-wrap bx-page benefits-page">
        <PageHead crumbs={[['맞춤 혜택']]} title="맞춤 혜택" onShare={setToast}
          lead={<>
            입력한 상황으로 정책 {summary.checkedCount.toLocaleString()}개를 확인했어요.{' '}
            <b>바로 신청할 수 있는 정책이 {high}개</b>, 정보를 조금 더 알려주면 판단할 수 있는 정책이 {check}개예요.
          </>}>
          <p className="bp-meta">
            <span><Icon name="refresh" size={16} />{summary.judgedAt}</span>
            <span><em>내 소득: {summary.incomeRatio}</em> <Link to="/income-analysis">소득 분석 보기</Link></span>
          </p>
        </PageHead>

        <section className="bp-section" aria-labelledby="bp-todo-title">
          <h2 id="bp-todo-title">지금 할 일 {todos.length}가지</h2>
          <ol className="bp-todos bx-card">
            {todos.map(todo => (
              <li key={todo.id} className="bp-todo">
                <div className="bp-todo-text">
                  <b>{todo.title}</b>
                  <span>{todo.desc}</span>
                </div>
                <span className="bp-todo-label">
                  {todo.label && <span className={`bx-tag ${todo.tone === 'danger' ? 'bx-tag-urgent' : 'bx-tag-plain'}`}>{todo.label}</span>}
                </span>
                <div className="bp-todo-action">{renderTodoAction(todo)}</div>
              </li>
            ))}
          </ol>
        </section>

        <section className="bp-section" aria-labelledby="bp-list-title">
          <h2 id="bp-list-title">내게 맞는 정책</h2>
          <div className="bp-list-head">
            <UnderlineTabs label="판정 상태로 보기" value={tab} onChange={setTab}
              items={tabs.map(([key, label]) => [key, label, count(key)])} />
            <div className="bp-selects">
              <SelectBox label="분야" value={category} onChange={setCategory} options={categories} format={c => `분야: ${c}`} />
              <SelectBox label="정렬" value={sort} onChange={setSort} options={sorts} />
            </div>
          </div>

          <div className="bp-box bx-card">
            {list.length === 0 ? (
              <p className="bp-empty">조건에 맞는 정책이 없어요.</p>
            ) : (
              <ul className="bp-list">
                {list.map(p => (
                  <li key={p.id} className="bp-item">
                    <div className="bp-item-status">
                      <StatusBadge status={p.judge} />
                      {p.judge !== 'UPCOMING' && <DdayTag days={p.days} />}
                    </div>
                    <div className="bp-item-main">
                      <span className="bp-agency">{p.agency}</span>
                      <Link to={`/benefits/${p.id}`} className="bp-item-title">{p.title}</Link>
                      <ul className="bp-conds" aria-label="조건 확인 결과">
                        {p.conds.map(([cond, ok]) => (
                          <li key={cond}>
                            <Mark result={ok ? 'pass' : 'check'} />
                            {cond}
                            <span className="bx-hidden">{ok ? ' 충족' : ' 확인 필요'}</span>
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
                      <BookmarkButton saved={saved[p.id]} onClick={() => toggleSave(p)} />
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="bp-excluded">
              <p>
                <Mark result="fail" />
                <b>조건이 맞지 않는 정책 {excluded.length}개</b>
                <span>{excluded.slice(0, 2).map(([t]) => t).join(', ')} 등 · 이유와 함께 볼 수 있어요</span>
              </p>
              <button type="button" aria-expanded={expanded} onClick={() => setExpanded(v => !v)}>
                {expanded ? '접기' : '펼치기'} <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={18} />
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
          <Disclaimer />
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

export default function BenefitsPage() {
  return isApiConfigured ? <ApiBenefits /> : <ExampleBenefits />;
}
