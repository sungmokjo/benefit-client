import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import FlowLayout, { FlowIcon } from '../../components/layout/FlowLayout.jsx';
import { steps, regions, savedAnswers, TODAY } from './situationData.js';
import './SituationInputPage.css';

// Figma "U09 상황 입력 (3/7 학업)" (02 사용자 — 약관·상황 입력·분류 결과)
// 7단계 질문지. 주소 뒤에 ?step=3 을 붙이면 Figma와 같은 3단계 화면이 열려요.

function age(year, month) {
  let a = TODAY.getFullYear() - Number(year);
  if (TODAY.getMonth() + 1 < Number(month)) a -= 1;
  return a;
}

// 오른쪽 '지금까지 입력한 내용'에 보여 줄 줄 (stepIndex: 수정을 누르면 갈 단계)
function summaryRows(a) {
  const rows = [];
  if (a.birthYear && a.birthMonth) rows.push(['출생', `${a.birthYear}년 ${a.birthMonth}월 (만 ${age(a.birthYear, a.birthMonth)}세)`, 0]);
  if (a.sido) rows.push(['거주 지역', [a.sido, a.sigungu].filter(Boolean).join(' '), 0]);
  if (a.familySize) rows.push(['가구', [a.familySize, a.livingWith].filter(Boolean).join(' · '), 1]);
  if (a.marriage) rows.push(['혼인', a.marriage, 0]);
  if (a.schoolStatus) rows.push(['학업', [a.schoolStatus, a.schoolType, a.grade].filter(Boolean).join(' · '), 2]);
  if (a.jobStatus) rows.push(['일자리', a.jobStatus, 3]);
  if (a.houseType) rows.push(['주거', [a.houseType, a.ownHouse].filter(Boolean).join(' · '), 4]);
  if (a.incomeBand) rows.push(['소득', `월 ${a.incomeBand}`, 5]);
  return rows;
}

function isAnswered(q, a) {
  if (q.type === 'select') return q.fields.every(f => a[f.name]);
  if (q.multiple) return (a[q.id] || []).length > 0;
  return !!a[q.id];
}

function hhmm(date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function Question({ q, index, answers, setAnswer, showError }) {
  const [whyOpen, setWhyOpen] = useState(false);
  const whyId = `why-${q.id}`;

  function pick(option) {
    if (!q.multiple) return setAnswer(q.id, option);
    const cur = answers[q.id] || [];
    if (option === '해당 없음') return setAnswer(q.id, cur.includes(option) ? [] : [option]);
    const base = cur.filter(o => o !== '해당 없음');
    setAnswer(q.id, base.includes(option) ? base.filter(o => o !== option) : [...base, option]);
  }

  return (
    <fieldset className={`si-q${showError ? ' is-error' : ''}`}>
      <div className="si-q-head">
        <legend>
          <span className="si-q-no">Q{index + 1}</span>
          {q.title}
          {q.optional && <span className="sl-label sl-label-mute">선택</span>}
        </legend>
        <button type="button" className="si-why" aria-expanded={whyOpen} aria-controls={whyId}
          onClick={() => setWhyOpen(v => !v)}>
          왜 묻나요?
        </button>
      </div>
      {whyOpen && <p id={whyId} className="si-why-text">{q.why}</p>}
      {q.note && <p className="fl-note si-note">※ {q.note}</p>}

      {q.type === 'select' ? (
        <div className="si-selects">
          {q.fields.map(f => {
            const options = f.dependsOn ? (regions[answers[f.dependsOn]] || []) : f.options;
            return (
              <label key={f.name}>
                <span className="si-select-label">{f.label}</span>
                <select value={answers[f.name] || ''} disabled={f.dependsOn && !answers[f.dependsOn]}
                  onChange={e => setAnswer(f.name, e.target.value)}>
                  <option value="">선택</option>
                  {options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </label>
            );
          })}
        </div>
      ) : (
        <div className="si-options" style={{ '--cols': q.cols || 3 }}>
          {q.options.map(option => {
            const on = q.multiple ? (answers[q.id] || []).includes(option) : answers[q.id] === option;
            return (
              <button key={option} type="button" className="si-option" aria-pressed={on} onClick={() => pick(option)}>
                {on && <span aria-hidden="true">✓ </span>}{option}
              </button>
            );
          })}
        </div>
      )}
      {showError && <p className="si-error" role="alert">답을 골라 주세요.</p>}
    </fieldset>
  );
}

export default function SituationInputPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const stepNo = Math.min(Math.max(Number(params.get('step')) || 1, 1), steps.length);
  const stepIndex = stepNo - 1;
  const step = steps[stepIndex];

  const [answers, setAnswers] = useState(savedAnswers);
  const [savedAt, setSavedAt] = useState(() => new Date());
  const [tried, setTried] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const visible = step.questions.filter(q => !q.skipIf?.(answers));
  const missing = visible.filter(q => !q.optional && !isAnswered(q, answers));
  const remainMin = Math.max(1, Math.ceil((steps.length - stepNo) * 0.5));

  function setAnswer(name, value) {
    setAnswers(prev => {
      const next = { ...prev, [name]: value };
      if (name === 'sido') next.sigungu = '';
      return next;
    });
    setSavedAt(new Date()); // 자동 저장 API가 생기면 여기서 보냅니다.
  }

  function goTo(index) {
    setTried(false);
    setParams({ step: String(index + 1) });
    window.scrollTo(0, 0);
  }

  function next() {
    if (missing.length) {
      setTried(true);
      return;
    }
    if (stepIndex === steps.length - 1) navigate('/situation/result');
    else goTo(stepIndex + 1);
  }

  const actions = (
    <>
      <button type="button" className="fl-action" onClick={() => { setSavedAt(new Date()); setToast('임시 저장했어요. 나중에 이어서 입력할 수 있어요.'); }}>
        <FlowIcon name="save" />임시 저장
      </button>
      <button type="button" className="fl-action" onClick={() => navigate('/')}>
        <FlowIcon name="close" />나가기
      </button>
    </>
  );

  const rows = summaryRows(answers).filter(r => r[2] < stepIndex);

  return (
    <FlowLayout actions={actions}>
      <div className="sl-wrap si">
        <div className="si-main">
          <div className="si-progress">
            <p><b>{stepNo} / {steps.length}</b> {step.title}</p>
            <small>약 {remainMin}분 남았어요</small>
          </div>
          <ol className="fl-steps si-steps" aria-label="입력 단계">
            {steps.map((s, i) => (
              <li key={s.key}
                className={i < stepIndex ? 'is-done' : i === stepIndex ? 'is-current' : ''}
                aria-current={i === stepIndex ? 'step' : undefined}>
                {s.label}
              </li>
            ))}
          </ol>

          <div className="si-card">
            {visible.map((q, i) => (
              <Question key={q.id} q={q} index={i} answers={answers} setAnswer={setAnswer}
                showError={tried && missing.includes(q)} />
            ))}
          </div>

          <div className="si-nav">
            <button type="button" className="sl-btn si-prev" disabled={stepIndex === 0} onClick={() => goTo(stepIndex - 1)}>
              ← 이전
            </button>
            <span className="si-saved"><FlowIcon name="save" size={13} />{hhmm(savedAt)} 자동 저장됨</span>
            <button type="button" className="sl-btn sl-btn-primary si-next" onClick={next}>
              {stepIndex === steps.length - 1 ? '결과 보기' : '다음'}
            </button>
          </div>
        </div>

        <aside className="si-aside">
          <h2>지금까지 입력한 내용</h2>
          {rows.length ? (
            <dl>
              {rows.map(([label, value, idx]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                  <button type="button" onClick={() => goTo(idx)} aria-label={`${label} 수정`}>수정</button>
                </div>
              ))}
            </dl>
          ) : (
            <p className="si-empty">아직 입력한 내용이 없어요.</p>
          )}
          <p className="si-privacy">입력한 정보는 판정에만 쓰고, 다른 곳에 제공하지 않아요.</p>
        </aside>
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </FlowLayout>
  );
}
