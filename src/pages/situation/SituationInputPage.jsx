import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { readAmount, withCommas } from '../../components/common/amountInput.js';
import FlowLayout, { FlowIcon } from '../../components/layout/FlowLayout.jsx';
import { useUser } from '../../auth/session.js';
import ApiErrorView from '../error/ApiErrorView.jsx';
import { completeOnboarding, loadForm, saveStep, savedNames, unsupportedRegion } from './situationApi.js';
import './SituationInputPage.css';

// "왜 묻나요?" 버튼의 동그라미 물음표. 색은 버튼 글자색을 따라가요.
function HelpIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="16" cy="16" r="13" />
      <path d="M13.17 12A3 3 0 1 1 17.2 15.75 2 2 0 0 0 16 17.6V18M16 21v1" />
    </svg>
  );
}

// Figma "U09 상황 입력 (3/7 학업)" (02 사용자 — 약관·상황 입력·분류 결과)
// 7단계 질문지. 주소 뒤에 ?step=3 을 붙이면 Figma와 같은 3단계 화면이 열려요.

function age(year, month) {
  const today = new Date();
  let a = today.getFullYear() - Number(year);
  if (today.getMonth() + 1 < Number(month)) a -= 1;
  return a;
}

const noAnswer = { UNKNOWN: '모름', DECLINED: '응답 안 함' };

// 서버 질문의 답을 요약에 보여 줄 글자로 바꿔요. 답하지 않았으면 빈 글자예요.
function answerText(q, value) {
  if (value === undefined || value === '') return '';
  const skipped = noAnswer[value?.mode ?? value];
  if (skipped) return `${q.title} ${skipped}`;
  if (q.options) {
    const labels = q.options.filter(o => [value].flat().includes(o.value)).map(o => o.label).join(', ');
    // '예'·'아니요'만으로는 무슨 답인지 알 수 없어서 질문 이름을 붙여요.
    return ['true', 'false'].includes(value) ? `${q.title} ${labels}` : labels;
  }
  if (value.mode === 'RANGE') return `${q.title} 범위로 답함`;
  return `${q.title} ${q.inputType === 'AMOUNT' ? `${Number(value).toLocaleString('ko-KR')}원` : value}`;
}

// 오른쪽 '지금까지 입력한 내용'에 보여 줄 줄 (stepIndex: 수정을 누르면 갈 단계)
function summaryRows(a, steps) {
  const rows = [];
  if (a.birthYear && a.birthMonth) rows.push(['출생', `${a.birthYear}년 ${a.birthMonth}월 (만 ${age(a.birthYear, a.birthMonth)}세)`, 0]);
  if (a.sido) rows.push(['거주 지역', [a.sido, a.sigungu].filter(Boolean).join(' '), 0]);
  if (a.familySize) rows.push(['가구', [a.familySize, a.livingWith].filter(Boolean).join(' · '), 1]);
  // 서버가 혼인 상태를 물으면 1단계에는 이 질문이 없어요. 예전 초안에 남은 답은 보여 주지 않아요.
  if (a.marriage && steps[0].questions.some(q => q.id === 'marriage')) rows.push(['혼인', a.marriage, 0]);
  if (a.schoolStatus) rows.push(['학업', [a.schoolStatus, a.schoolType, a.grade].filter(Boolean).join(' · '), 2]);
  if (a.jobStatus) rows.push(['일자리', a.jobStatus, 3]);
  if (a.houseType) rows.push(['주거', [a.houseType, a.ownHouse].filter(Boolean).join(' · '), 4]);
  if (a.incomeBand) rows.push(['소득', a.incomeBand.includes('모름') ? a.incomeBand : `월 ${a.incomeBand}`, 5]);
  // 서버가 질문을 주는 단계 (1단계는 위에서 출생·거주 지역으로 보여 줘요)
  steps.forEach((s, i) => {
    const texts = s.questions.filter(q => q.serverKey && !q.skipIf?.(a)).map(q => answerText(q, a[q.id])).filter(Boolean);
    if (i > 0 && texts.length) rows.push([s.label, texts.join(' · '), i]);
  });
  return rows;
}

function isAnswered(q, a) {
  if (q.type === 'select') return q.fields.every(f => a[f.name]);
  if (q.multiple) return (a[q.id] || []).length > 0;
  return !!a[q.id];
}

// 0이 될 수 없는 숫자 질문
const minimums = { householdSize: 1, grade: 1 };

// 직접 입력한 답이 잘못됐으면 안내 문구, 괜찮으면 빈 글자
function inputError(q, a) {
  const value = a[q.id];
  // 보완 질문에서 답한 '모름'·금액 범위는 입력칸의 답이 아니라서 검사하지 않아요.
  if (q.type !== 'input' || value === undefined || value === '' || typeof value === 'object' || noAnswer[value]) return '';
  if (['NUMBER', 'AMOUNT'].includes(q.inputType)) {
    const min = minimums[q.serverKey] ?? 0;
    return Number.isSafeInteger(Number(value)) && Number(value) >= min ? '' : `${min} 이상의 숫자를 소수점 없이 입력해 주세요.`;
  }
  // 달력이 없는 브라우저에서는 글자로 입력하게 돼요.
  if (q.inputType === 'YEAR_MONTH' && !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return '연도와 월을 2024-03처럼 입력해 주세요.';
  return '';
}

// 고를 때마다 이 브라우저 탭(sessionStorage)에 저장하고, 로그인했으면 단계를 넘길 때 서버에도 저장해요.
// 서버에 저장한 답은 여기서 지워요. 남겨 두면 보완 질문처럼 다른 화면에서 바꾼 답을 예전 답으로 덮어써요.
// 로그아웃하면 session.js가 이 내용을 지워요.
const DRAFT_KEY = 'hyetaek-situation-draft-v2';

// 다른 계정이 남긴 초안은 쓰지 않아요. 로그인 전에 입력한 초안(userId 없음)은 로그인 후에도 이어 씁니다.
function loadDraft(userId) {
  try {
    const draft = JSON.parse(window.sessionStorage.getItem(DRAFT_KEY));
    const isMine = draft?.userId == null || draft.userId === userId;
    if (draft?.answers && isMine) return { answers: draft.answers, savedAt: new Date(draft.savedAt) };
  } catch {
    // 저장된 내용이 깨졌으면 처음부터 시작해요.
  }
  return { answers: {}, savedAt: null };
}

// 바꾼 답만 초안에 더해요.
function saveDraft(changes, userId) {
  const savedAt = new Date();
  try {
    const answers = { ...loadDraft(userId).answers, ...changes };
    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ answers, savedAt, userId }));
  } catch {
    // 저장 공간을 못 쓰는 환경이면 화면 상태로만 유지해요.
  }
  return savedAt;
}

// 서버에 저장한 답을 초안에서 지워요. 보내는 동안 다시 고친 답은 아직 저장되지 않았으니 남겨요.
function removeSavedFromDraft(names, sent, userId) {
  try {
    const { answers, savedAt } = loadDraft(userId);
    if (!savedAt) return;
    const rest = Object.entries(answers)
      .filter(([name, value]) => !names.includes(name) || JSON.stringify(value) !== JSON.stringify(sent[name]));
    if (rest.length) {
      window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ answers: Object.fromEntries(rest), savedAt, userId }));
    } else {
      window.sessionStorage.removeItem(DRAFT_KEY);
    }
  } catch {
    // 초안을 읽거나 쓸 수 없으면 그대로 둬요.
  }
}

// 로그인 전 초안을 처음 연 계정의 것으로 남겨요. 입력 내용과 저장 시각은 그대로 둡니다.
function claimDraft(userId) {
  try {
    const draft = JSON.parse(window.sessionStorage.getItem(DRAFT_KEY));
    if (draft?.answers && draft.userId == null) {
      window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, userId }));
    }
  } catch {
    // 초안을 읽거나 쓸 수 없으면 그대로 둬요.
  }
}

// 필수 답이 비었거나 잘못된 답이 있는 첫 단계 (없으면 -1)
function firstIncompleteStep(steps, a) {
  return steps.findIndex(s => s.questions.some(q => !q.skipIf?.(a) && ((!q.optional && !isAnswered(q, a)) || inputError(q, a))));
}

function hhmm(date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

const inputTypes = { NUMBER: 'number', DATE: 'date', YEAR_MONTH: 'month' };

// 금액은 쉼표를 넣어 보여 주고, 답에는 숫자만 남겨요. 예) '2500000' → '2,500,000'
function AmountInput({ label, value, onChange }) {
  const text = /^\d+$/.test(value) ? withCommas(value) : value;
  return (
    <span className="si-amount">
      <input className="si-input" inputMode="numeric" aria-label={`${label} (원)`} value={text}
        onChange={e => onChange(readAmount(e, 12))} />
      <span aria-hidden="true">원</span>
    </span>
  );
}

// 직접 입력하는 질문. '모름'을 누르면 입력한 값이 지워지고, 값을 입력하면 '모름'이 풀려요.
function AnswerInput({ q, answer, onChange }) {
  const isUnknown = (answer?.mode ?? answer) === 'UNKNOWN';
  // '모름'·'응답 안 함'·금액 범위는 입력칸에 보여 줄 수 없어서 비워 둬요.
  const value = answer === undefined || typeof answer === 'object' || noAnswer[answer] ? '' : String(answer);
  return (
    <div className="si-input-row">
      {q.inputType === 'AMOUNT' ? <AmountInput label={q.title} value={value} onChange={onChange} /> : (
        <input className="si-input" type={inputTypes[q.inputType] ?? 'text'} min={q.inputType === 'NUMBER' ? minimums[q.serverKey] ?? 0 : undefined}
          aria-label={q.title} value={value} onChange={e => onChange(e.target.value)} />
      )}
      {q.canBeUnknown && (
        <button type="button" className="si-option si-unknown" aria-pressed={isUnknown} aria-label={`${q.title} 모름`}
          onClick={() => onChange(isUnknown ? '' : 'UNKNOWN')}>
          {isUnknown && <span aria-hidden="true">✓ </span>}모름
        </button>
      )}
    </div>
  );
}

function Question({ q, index, regions, answers, setAnswer, showError }) {
  const [whyOpen, setWhyOpen] = useState(false);
  const whyId = `why-${q.id}`;
  // 화면 질문의 선택지는 글자, 서버 질문의 선택지는 { value, label }이에요.
  const choices = (q.options ?? []).map(o => (typeof o === 'string' ? { value: o, label: o } : o));

  function pick(option) {
    if (!q.multiple) return setAnswer(q.id, option);
    const cur = answers[q.id] || [];
    if (option === '해당 없음') return setAnswer(q.id, cur.includes(option) ? [] : [option]);
    const base = cur.filter(o => o !== '해당 없음');
    setAnswer(q.id, base.includes(option) ? base.filter(o => o !== option) : [...base, option]);
  }

  const error = inputError(q, answers) || (q.type === 'input' ? '답을 입력해 주세요.' : '답을 골라 주세요.');

  return (
    <fieldset className={`si-q${showError ? ' is-error' : ''}`}>
      <div className="si-q-head">
        <legend>
          <span className="si-q-no">Q{index + 1}</span>
          {q.title}
          {q.optional && <span className="sl-label sl-label-mute">선택</span>}
        </legend>
        {q.why && (
          <button type="button" className="si-why" aria-label="왜 묻나요?" title="왜 묻나요?" aria-expanded={whyOpen} aria-controls={whyId}
            onClick={() => setWhyOpen(v => !v)}>
            <HelpIcon />
          </button>
        )}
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
      ) : q.type === 'input' ? (
        <AnswerInput q={q} answer={answers[q.id]} onChange={value => setAnswer(q.id, value)} />
      ) : (
        <div className="si-options" style={{ '--cols': q.cols || 3 }}>
          {choices.map(({ value, label }) => {
            const on = q.multiple ? (answers[q.id] || []).includes(value) : answers[q.id] === value;
            return (
              <button key={value} type="button" className="si-option" aria-pressed={on} onClick={() => pick(value)}>
                {on && <span aria-hidden="true">✓ </span>}{label}
              </button>
            );
          })}
        </div>
      )}
      {showError && <p className="si-error" role="alert">{error}</p>}
    </fieldset>
  );
}

// 질문을 불러온 다음 입력 화면을 보여 줘요. 로그인 상태가 바뀌면 처음부터 다시 불러옵니다.
export default function SituationInputPage() {
  const user = useUser();
  return <SituationLoader key={user?.userId ?? 'guest'} user={user} />;
}

function SituationLoader({ user }) {
  const isMember = !!user;
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let ignore = false;
    loadForm(isMember).then(
      loaded => { if (!ignore) setForm(loaded); },
      e => { if (!ignore) setError(e); },
    );
    return () => { ignore = true; };
  }, [isMember, tick]);

  if (error) return <ApiErrorView error={error} onRetry={() => { setError(null); setTick(n => n + 1); }} />;
  if (!form) {
    return <FlowLayout><p className="sl-wrap si-loading" role="status">질문을 불러오고 있어요…</p></FlowLayout>;
  }
  return <SituationForm form={form} user={user} />;
}

function SituationForm({ form, user }) {
  const { steps, regions } = form;
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const stepNo = Math.min(Math.max(Number(params.get('step')) || 1, 1), steps.length);
  const stepIndex = stepNo - 1;
  const step = steps[stepIndex];

  const userId = user?.userId ?? null;
  const [draft] = useState(() => loadDraft(userId));
  // 초안에는 아직 서버에 저장하지 않은 답만 있어서, 서버에 저장된 답보다 최신이에요.
  const [answers, setAnswers] = useState({ ...form.savedAnswers, ...draft.answers });
  const [savedAt, setSavedAt] = useState(draft.savedAt);
  const [tried, setTried] = useState(false);
  const [toast, setToast] = useState('');
  const [sending, setSending] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [confirmExit, setConfirmExit] = useState(false);

  useEffect(() => {
    if (userId) claimDraft(userId);
  }, [userId]);

  // 주소에 ?step=7 처럼 넣어 앞 단계를 건너뛰면, 답이 빈 첫 단계로 돌려보내요.
  const blockedAt = firstIncompleteStep(steps, answers);
  useEffect(() => {
    if (blockedAt !== -1 && stepIndex > blockedAt) {
      setParams({ step: String(blockedAt + 1) }, { replace: true, state: { skipped: true } });
    }
  }, [blockedAt, stepIndex, setParams]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const visible = step.questions.filter(q => !q.skipIf?.(answers));
  const invalid = visible.filter(q => inputError(q, answers));
  const missing = visible.filter(q => (!q.optional && !isAnswered(q, answers)) || invalid.includes(q));
  // 지역을 고르는 첫 단계와 결과를 보기 직전에 알려 줘요.
  const skippedRegion = [0, steps.length - 1].includes(stepIndex) ? unsupportedRegion(answers, form) : null;
  const remainMin = Math.max(1, Math.ceil((steps.length - stepNo) * 0.5));

  function setAnswer(name, value) {
    const changes = { [name]: value };
    if (name === 'sido') changes.sigungu = '';
    setAnswers({ ...answers, ...changes });
    setSavedAt(saveDraft(changes, userId));
    setSaveError(null);
  }

  function handleStepSaved(savedStep) {
    removeSavedFromDraft(savedNames(savedStep, answers, form), answers, userId);
  }

  async function saveCurrentStep() {
    await saveStep(step, answers, form);
    handleStepSaved(step);
  }

  // 서버에 보내는 동안 버튼을 막고, 실패하면 이 화면에 그대로 머물며 이유를 알려 줘요. 성공하면 true
  async function sendToServer(task) {
    setSending(true);
    setSaveError(null);
    try {
      await task();
      return true;
    } catch (error) {
      setSaveError(error);
      return false;
    } finally {
      setSending(false);
    }
  }

  async function saveNow() {
    if (sending) return;
    if (invalid.length) {
      setTried(true);
      return;
    }
    setSavedAt(saveDraft({}, userId));
    if (user && !(await sendToServer(saveCurrentStep))) return;
    setToast(user ? '임시 저장했어요.' : '임시 저장했어요. 이 브라우저 탭을 닫기 전까지 이어서 입력할 수 있어요.');
  }

  function goTo(index) {
    setTried(false);
    setSaveError(null);
    setParams({ step: String(index + 1) });
    window.scrollTo(0, 0);
  }

  async function next() {
    if (sending) return;
    if (missing.length) {
      setTried(true);
      return;
    }
    if (stepIndex < steps.length - 1) {
      if (!user || await sendToServer(saveCurrentStep)) goTo(stepIndex + 1);
    } else if (blockedAt !== -1) {
      goTo(blockedAt);
    } else if (!user) {
      // 판정은 회원만 받을 수 있어요. 로그인하고 돌아오면 입력한 내용이 그대로 있어요.
      navigate('/login', { state: { from: `/situation?step=${stepNo}` } });
    } else if (await sendToServer(() => completeOnboarding(answers, form, handleStepSaved))) {
      navigate('/situation/result');
    }
  }

  const actions = (
    <>
      <button type="button" className="fl-action" disabled={sending} onClick={saveNow}>
        <FlowIcon name="save" />임시 저장
      </button>
      <button type="button" className="fl-action" aria-expanded={confirmExit} onClick={() => setConfirmExit(true)}>
        <FlowIcon name="close" />나가기
      </button>
    </>
  );

  const rows = summaryRows(answers, steps).filter(r => r[2] < stepIndex);

  return (
    <FlowLayout actions={actions}>
      {confirmExit && (
        <div className="sl-wrap si-exit" role="alertdialog" aria-label="나가기 확인">
          <p><b>입력을 멈추고 나갈까요?</b> 지금까지 입력한 내용은 이 브라우저 탭에 임시 저장돼 있어서, 탭을 닫기 전에는 다시 들어와 이어서 할 수 있어요.</p>
          <div>
            <button type="button" className="sl-btn" onClick={() => setConfirmExit(false)}>계속 입력하기</button>
            <button type="button" className="sl-btn sl-btn-dark" onClick={() => navigate('/')}>나가기</button>
          </div>
        </div>
      )}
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

          {location.state?.skipped && (
            <p className="fl-note si-skipped" role="status">※ 앞 단계에 답하지 않았거나 고쳐야 할 답이 있어서 이 단계로 왔어요.</p>
          )}
          <div className="si-card">
            {visible.map((q, i) => (
              <Question key={q.id} q={q} index={i} regions={regions} answers={answers} setAnswer={setAnswer}
                showError={tried && missing.includes(q)} />
            ))}
          </div>

          {skippedRegion && (
            <p className="fl-note si-skipped" role="status">
              ※ ‘{skippedRegion}’ 지역은 아직 준비 중이에요. 다음 단계로 갈 수 있지만, 지역 조건은 결과에 반영되지 않아요.
            </p>
          )}
          {saveError && (
            <p className="si-error si-save-error" role="alert">
              {saveError.fieldErrors?.[0]?.message ?? saveError.message}
              {saveError.status === 401 && <> <Link to="/login" state={{ from: `/situation?step=${stepNo}` }}>다시 로그인하기</Link></>}
              {saveError.code === 'SENSITIVE_CONSENT_REQUIRED' && (
                <> <Link to="/mypage?tab=privacy">동의하러 가기</Link></>
              )}
            </p>
          )}
          <div className="si-nav">
            <button type="button" className="sl-btn si-prev" disabled={stepIndex === 0} onClick={() => goTo(stepIndex - 1)}>
              ← 이전
            </button>
            <span className="si-saved">{savedAt && <><FlowIcon name="save" size={13} />{hhmm(savedAt)} 자동 저장됨</>}</span>
            <button type="button" className="sl-btn sl-btn-primary si-next" disabled={sending} onClick={next}>
              {sending ? '저장하는 중…' : stepIndex < steps.length - 1 ? '다음' : user ? '결과 보기' : '로그인하고 결과 보기'}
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
