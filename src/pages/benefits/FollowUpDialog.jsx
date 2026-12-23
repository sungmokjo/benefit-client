import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadFollowUpQuestions, selectQuestions, sendFollowUpAnswer, useLoader } from './benefitsApi.js';

const UNKNOWN = 'UNKNOWN';
const inputTypes = {
  NUMBER: { inputMode: 'decimal', placeholder: '숫자로 입력' },
  AMOUNT: { inputMode: 'numeric', placeholder: '예) 1,500,000', unit: '원' },
  YEAR_MONTH: { type: 'month', placeholder: '예) 2003-05' },
  TEXT: {},
};

// 민감정보에 동의하지 않은 회원의 민감 질문은 서버가 '모름'과 '응답 안 함'만 받습니다. 질문의 선택지에는 '응답 안 함'이 없어 직접 넣습니다.
function selectableOptions({ options, requiresSensitiveConsent }) {
  if (requiresSensitiveConsent) return [{ value: 'DECLINED', label: '응답 안 함' }];
  return (options ?? []).filter(({ value }) => value !== UNKNOWN);
}

function isAnswerable({ answerType, requiresSensitiveConsent }) {
  if (requiresSensitiveConsent) return answerType === 'SINGLE_SELECT';
  return answerType === 'SINGLE_SELECT' || answerType in inputTypes;
}

// 답하지 않았으면 null, 답했으면 서버에 보낼 { value }, 형식이 틀렸으면 { error }
function parseAnswer({ answerType }, answer) {
  if (answer?.isUnknown) return { value: answerType === 'AMOUNT' ? { mode: UNKNOWN } : UNKNOWN };
  const text = (answer?.text ?? '').trim();
  if (!text) return null;
  if (answerType === 'NUMBER') {
    const digits = text.replaceAll(',', '');
    return /^\d+(\.\d+)?$/.test(digits) ? { value: Number(digits) } : { error: '숫자로 입력해 주세요.' };
  }
  if (answerType === 'AMOUNT') {
    const digits = text.replaceAll(',', '');
    const isValid = /^\d+$/.test(digits) && Number.isSafeInteger(Number(digits));
    return isValid ? { value: { mode: 'AMOUNT', amount: Number(digits) } } : { error: '금액을 원 단위 숫자로 입력해 주세요.' };
  }
  if (answerType === 'YEAR_MONTH') {
    return /^\d{4}-(0[1-9]|1[0-2])$/.test(text) ? { value: text } : { error: '연도와 월을 2003-05처럼 입력해 주세요.' };
  }
  return { value: text };
}

// 입력값이 틀렸다는 서버 설명만 그대로 보여 주고, 나머지 오류는 고정 문구로 알립니다.
function sendErrorText({ status, code, fieldErrors }) {
  if (code === 'SENSITIVE_CONSENT_REQUIRED') return '민감정보 처리에 동의해야 저장할 수 있어요. 마이페이지의 개인정보 관리에서 동의해 주세요.';
  const reason = [400, 422].includes(status) ? fieldErrors?.[0]?.message : null;
  return typeof reason === 'string' && reason.trim() ? reason : '저장하지 못했어요. 다시 시도해 주세요.';
}

function QuestionField({ question, index, answer, error, readOnly, onChange }) {
  const { questionId, answerType, options } = question;
  const id = `bp-q-${index}`;
  const errorId = error ? `${id}-error` : undefined;
  const change = next => { if (!readOnly) onChange(questionId, next); };

  let fields;
  if (!isAnswerable(question)) {
    fields = <p className="bp-q-note">이 질문은 지금 이 화면에서 답할 수 없어요.</p>;
  } else if (answerType === 'SINGLE_SELECT') {
    const choices = selectableOptions(question);
    const unknownLabel = options?.find(({ value }) => value === UNKNOWN)?.label ?? '모름';
    fields = (
      <>
        {choices.map(({ value, label }) => (
          <label key={value}>
            <input type="radio" name={id} aria-describedby={errorId} checked={!answer?.isUnknown && answer?.text === value}
              onChange={() => change({ text: value })} />
            {label}
          </label>
        ))}
        <label>
          <input type="radio" name={id} aria-describedby={errorId} checked={!!answer?.isUnknown} onChange={() => change({ isUnknown: true })} />
          {unknownLabel}
        </label>
      </>
    );
  } else {
    const { unit, ...inputProps } = inputTypes[answerType];
    fields = (
      <>
        <span className="bp-q-input">
          <input {...inputProps} aria-labelledby={id} aria-invalid={!!error} aria-describedby={errorId} autoComplete="off"
            value={answer?.text ?? ''} readOnly={readOnly} disabled={!!answer?.isUnknown}
            onChange={e => change({ text: e.target.value })} />
          {unit}
        </span>
        <label>
          <input type="checkbox" checked={!!answer?.isUnknown} onChange={e => change({ text: answer?.text, isUnknown: e.target.checked })} />
          모름
        </label>
      </>
    );
  }

  return (
    <fieldset data-question={questionId}>
      <legend id={id}>{question.question}</legend>
      {question.requiresSensitiveConsent && (
        <p className="bp-q-note">
          민감정보 처리에 동의해야 다른 답을 고를 수 있어요. <Link to="/mypage?tab=privacy">동의하러 가기</Link>
        </p>
      )}
      {fields}
      {error && <p id={errorId} className="bp-q-error">{error}</p>}
    </fieldset>
  );
}

// 보완 질문 창. policy가 있으면 그 정책의 질문만 보여 줍니다.
// 답은 이 컴포넌트의 state에만 두고 주소·저장소·콘솔에 남기지 않습니다.
export default function FollowUpDialog({ policy, onAnswered, onClose }) {
  const { data, error: loadError, isLoading, reload } = useLoader(loadFollowUpQuestions);
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSending, setIsSending] = useState(false);
  // 일부만 저장되면 실패한 질문만 남깁니다.
  const [failedIds, setFailedIds] = useState(null);
  const dialogRef = useRef(null);
  const titleRef = useRef(null);
  const isSendingRef = useRef(false);
  const isMountedRef = useRef(false);
  // 이 창에서 받은 판정 번호 전체(다시 보낸 답 포함)
  const jobIdsRef = useRef([]);
  const [isShowingAll, setIsShowingAll] = useState(false);

  useEffect(() => {
    isMountedRef.current = true;
    // 개발 모드에서 effect가 두 번 실행돼도 한 번만 엽니다.
    if (!dialogRef.current.open) dialogRef.current.showModal();
    titleRef.current.focus();
    return () => { isMountedRef.current = false; };
  }, []);

  // Escape를 연달아 누르면 브라우저가 cancel 이벤트 없이 창을 닫을 수 있어서, 보내는 중에는 키 입력부터 막습니다.
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && isSendingRef.current) event.preventDefault();
    }
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, []);

  const targetPolicy = isShowingAll ? null : policy;
  const questions = selectQuestions(data ?? [], targetPolicy)
    .filter(({ questionId }) => !failedIds || failedIds.includes(String(questionId)));
  const isLoaded = !isLoading && !loadError;
  const canSubmit = isLoaded && questions.some(isAnswerable);
  const isEmpty = isLoaded && questions.length === 0;
  // 질문이 대표 정책 하나에만 붙어 올 수 있어, 이 정책의 질문이 없어도 다른 질문을 볼 수 있게 합니다.
  const hasOnlyOthers = isEmpty && !!targetPolicy && data.length > 0;
  let emptyText = '지금 답할 질문이 없어요.';
  if (hasOnlyOthers) emptyText = '이 정책에 연결된 질문을 찾지 못했어요. 필요한 조건은 정책 상세에서 볼 수 있어요.';
  else if (targetPolicy) emptyText = '이 정책에 더 물어볼 질문이 없어요. 필요한 조건은 정책 상세에서 볼 수 있어요.';

  function close() {
    if (!isSendingRef.current) dialogRef.current.close();
  }

  function showAll() {
    setIsShowingAll(true);
    titleRef.current.focus();
  }

  function handleRetry() {
    reload();
    titleRef.current.focus();
  }

  function handleChange(questionId, answer) {
    setAnswers(previous => ({ ...previous, [questionId]: answer }));
    setErrors(previous => ({ ...previous, [questionId]: undefined }));
    setFormError('');
  }

  function focusQuestion(questionId) {
    const fieldset = [...dialogRef.current.querySelectorAll('fieldset')].find(({ dataset }) => dataset.question === String(questionId));
    fieldset?.querySelector('input:not(:disabled)')?.focus();
  }

  async function sendAll(answered) {
    const failures = {};
    let savedCount = 0;
    for (const { questionId, value } of answered) {
      // 다른 계정으로 바뀌거나 로그아웃하면 화면 전체가 사라지므로, 남은 답을 다른 사람 이름으로 보내지 않습니다.
      if (!isMountedRef.current) break;
      try {
        const jobId = await sendFollowUpAnswer(questionId, value);
        if (jobId) jobIdsRef.current.push(jobId);
        savedCount += 1;
      } catch (error) {
        failures[questionId] = sendErrorText(error);
      }
    }
    return { failures, savedCount };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSendingRef.current) return;

    const parsed = questions
      .filter(isAnswerable)
      .map(question => ({ questionId: question.questionId, ...parseAnswer(question, answers[question.questionId]) }));
    const invalid = parsed.filter(({ error }) => error);
    const answered = parsed.filter(({ value }) => value !== undefined);
    setErrors(Object.fromEntries(invalid.map(({ questionId, error }) => [questionId, error])));
    setFormError('');
    if (invalid.length > 0) {
      focusQuestion(invalid[0].questionId);
      return;
    }
    if (answered.length === 0) {
      setFormError('답한 질문이 없어요. 하나 이상 답해 주세요.');
      return;
    }

    isSendingRef.current = true;
    setIsSending(true);
    const { failures, savedCount } = await sendAll(answered);
    isSendingRef.current = false;
    setIsSending(false);
    if (savedCount > 0 || !isMountedRef.current) {
      onAnswered({
        jobId: jobIdsRef.current.at(-1) ?? null,
        jobIds: [...jobIdsRef.current],
        savedCount,
        unsavedCount: answered.length - savedCount,
      });
    }
    if (!isMountedRef.current) return;

    const nextFailedIds = Object.keys(failures);
    if (nextFailedIds.length === 0) {
      dialogRef.current.close();
      return;
    }
    if (savedCount > 0) setFailedIds(nextFailedIds);
    setErrors(failures);
    setFormError(savedCount > 0
      ? `답변 ${savedCount}개는 저장했고, ${nextFailedIds.length}개는 저장하지 못했어요.`
      : '답변을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
  }

  return (
    <dialog ref={dialogRef} className="bp-dialog bp-modal" aria-labelledby="bp-q-title" onClose={onClose}
      onCancel={e => { if (isSendingRef.current) e.preventDefault(); }}>
      <form onSubmit={handleSubmit} noValidate>
        <h2 id="bp-q-title" ref={titleRef} tabIndex={-1}>보완 질문에 답하기</h2>
        <p>{targetPolicy ? `‘${targetPolicy.name}’ 정책을 다시 판정하는 데 필요한 질문이에요.` : '답하면 ‘추가 정보 확인 필요’ 정책을 다시 판정해요.'} 아는 것만 답해도 돼요.</p>

        <div role="status">
          {isLoading && <p className="bp-q-state">질문을 불러오고 있어요.</p>}
          {isEmpty && <p className="bp-q-state">{emptyText}</p>}
        </div>
        {loadError && (
          <div className="bp-q-state">
            <p role="alert">질문을 불러오지 못했어요.</p>
            <button type="button" className="sl-btn" onClick={handleRetry}>다시 시도</button>
          </div>
        )}
        {isLoaded && questions.map((question, index) => (
          <QuestionField key={question.questionId} question={question} index={index} answer={answers[question.questionId]}
            error={errors[question.questionId]} readOnly={isSending} onChange={handleChange} />
        ))}
        {formError && <p className="bp-q-error" role="alert">{formError}</p>}

        {/* 보내는 중에 disabled를 쓰면 방금 누른 버튼이 포커스를 잃어서 aria-disabled를 씁니다. */}
        <div className="bp-dialog-actions">
          <button type="button" className="sl-btn" aria-disabled={isSending} onClick={close}>닫기</button>
          {canSubmit && (
            <button type="submit" className="sl-btn sl-btn-dark" aria-disabled={isSending}>{isSending ? '저장 중' : '저장하고 다시 판정'}</button>
          )}
          {hasOnlyOthers && <button type="button" className="sl-btn" onClick={showAll}>다른 질문 보기</button>}
          {isEmpty && targetPolicy && (
            <Link className="sl-btn sl-btn-dark" to={`/benefits/${encodeURIComponent(targetPolicy.policyId)}`}>정책 상세 보기</Link>
          )}
        </div>
      </form>
    </dialog>
  );
}
