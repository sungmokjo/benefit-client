import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ApiError } from '../../api/client.js';
import { api } from '../../api/memberApi.js';
import { useUser } from '../../auth/session.js';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { isEmail } from '../auth/authUtils.js';
import InquiryHistory from './InquiryHistory.jsx';
import { inquiryTypes, isApiConfigured, typeFromParam, typeLabel } from './inquiryData.js';
import './InquiryPage.css';

// Figma U23 1:1 문의 작성
const TITLE_MAX = 50;
const CONTENT_MAX = 1000; // Figma에 글자 수 제한이 없어서 임시로 정했어요. (서버 한도는 제목 100자, 내용 2,000자)
const EMAIL_MAX = 320; // 서버 한도
const FIELDS = ['category', 'title', 'content', 'replyEmail'];
// 이 기기와 서버의 시계가 조금 달라도 방금 보낸 문의를 찾을 수 있게 두는 여유 시간
const CLOCK_GAP_MS = 5 * 60 * 1000;

const messages = {
  notConfigured: '지금은 문의를 등록할 수 없어요. 쓰신 내용은 그대로 남아 있어요.',
  signedOut: '로그인 상태가 바뀌었어요. ‘문의 등록’을 다시 눌러 주세요.',
  earlierRegistered: '앞서 보낸 문의는 등록돼 있어요. 지금 내용을 새 문의로 보내려면 ‘문의 등록’을 다시 눌러 주세요.',
  unknown: '문의가 등록됐는지 확인하지 못했어요. ‘문의 등록’을 다시 누르면 등록됐는지 먼저 확인할게요.',
};

// 서버가 문의를 받았는지 알 수 없는 실패. ApiError가 아닌 예상 밖의 오류도 여기에 넣습니다.
function isUnknownResult(error) {
  const { status, code } = error;
  return !(error instanceof ApiError) || code === 'NETWORK_ERROR' || code === 'INVALID_RESPONSE' || status >= 500;
}

function normalize(text) {
  return (text ?? '').replace(/\r\n/g, '\n').trim();
}

function isSamePayload(a, b) {
  return a.category === b.category && a.title === b.title && a.content === b.content
    && a.replyEmail === b.replyEmail;
}

function isMatch({ payload, startedAt }, inquiry) {
  return inquiry.category === payload.category
    && normalize(inquiry.title) === normalize(payload.title)
    && normalize(inquiry.content) === normalize(payload.content)
    && normalize(inquiry.replyEmail) === normalize(payload.replyEmail)
    && new Date(inquiry.createdAt).getTime() >= startedAt - CLOCK_GAP_MS;
}

function LoginNotice() {
  const location = useLocation();
  return (
    <section className="iq-form iq-login">
      <h2>로그인하고 문의해 주세요</h2>
      <p>1:1 문의와 답변 확인은 로그인한 뒤에 할 수 있어요.</p>
      <Link className="sl-btn sl-btn-primary" to="/login" state={{ from: location.pathname + location.search }}>로그인</Link>
    </section>
  );
}

function InquiryDone({ inquiry }) {
  const titleRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section className="iq-form iq-done">
      <h2 ref={titleRef} tabIndex={-1}>문의를 등록했어요</h2>
      <p>
        {inquiry.replyEmail
          ? '답변이 등록되면 적어 주신 이메일로도 보내드려요. 메일이 오지 않으면 아래 ‘내 문의 내역’에서 확인해 주세요.'
          : '답변은 아래 ‘내 문의 내역’에서 볼 수 있어요.'}
      </p>
      <dl>
        <div><dt>문의 유형</dt><dd>{typeLabel(inquiry.category)}</dd></div>
        <div><dt>제목</dt><dd>{inquiry.title}</dd></div>
      </dl>
      <div className="iq-actions">
        <Link className="sl-btn sl-btn-primary" to="/support">고객센터로 가기</Link>
      </div>
    </section>
  );
}

// 답변 받을 이메일은 개인정보이고 제목과 내용에도 개인정보가 있을 수 있어, 모두 이 컴포넌트의 state에만 두고, 주소·저장소·콘솔에 남기지 않습니다.
function InquiryWorkspace({ isLoggedIn, onSubmitStart, onSubmitEnd, onDiscard }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [category, setCategory] = useState(() => typeFromParam(params.get('type')));
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [replyByEmail, setReplyByEmail] = useState(false);
  const [replyEmail, setReplyEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [formErrors, setFormErrors] = useState([]);
  const [submitError, setSubmitError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [doneInquiry, setDoneInquiry] = useState(null);
  const [historyKey, setHistoryKey] = useState(0);
  // state는 다음 렌더링 전까지 바뀌지 않아 빠른 연속 클릭을 막지 못하므로 ref로 막습니다.
  const isSubmittingRef = useRef(false);
  // 등록됐는지 모르는 시도 [{ payload, startedAt }]. 있으면 다시 보내기 전에 내역부터 확인합니다.
  const unknownAttemptsRef = useRef([]);
  // 앞서 등록됐다고 이미 알린 내역의 inquiryId. 같은 내용으로 다시 보낸 시도를 이 내역으로 착각하지 않게 비교에서 뺍니다.
  const notifiedIdsRef = useRef(new Set());
  // 기다리는 동안 화면이 사라지거나(이동·계정 전환) 로그인이 풀렸는지 보내기 직전에 확인합니다.
  const isMountedRef = useRef(false);
  const isLoggedInRef = useRef(isLoggedIn);
  const categoryRef = useRef(null);
  const titleRef = useRef(null);
  const contentRef = useRef(null);
  const replyEmailRef = useRef(null);
  const isExpired = isApiConfigured && !isLoggedIn && !isSubmitting;

  useEffect(() => {
    isMountedRef.current = true;
    return () => { isMountedRef.current = false; };
  }, []);

  useEffect(() => {
    isLoggedInRef.current = isLoggedIn;
  }, [isLoggedIn]);

  useEffect(() => {
    if (window.location.hash === '#iq-history') document.getElementById('iq-history')?.scrollIntoView();
  }, []);

  function clearError(field) {
    setErrors(previous => ({ ...previous, [field]: undefined }));
    setNotice('');
  }

  function showErrors(nextErrors) {
    setErrors(nextErrors);
    const firstField = FIELDS.find(field => nextErrors[field]);
    const inputRefs = { category: categoryRef, title: titleRef, content: contentRef, replyEmail: replyEmailRef };
    if (firstField) inputRefs[firstField].current?.focus();
  }

  function clearForm() {
    setTitle('');
    setContent('');
    setReplyEmail('');
    unknownAttemptsRef.current = [];
    notifiedIdsRef.current.clear();
  }

  function handleCancel() {
    if (isSubmittingRef.current) return;
    const isDirty = title.trim() || content.trim() || replyEmail.trim();
    if (isDirty && !window.confirm('작성 중인 내용이 사라져요. 그래도 나갈까요?')) return;
    navigate('/support');
  }

  function handleFailure(error, attempt) {
    if (isUnknownResult(error)) {
      unknownAttemptsRef.current.push(attempt);
      setSubmitError(messages.unknown);
      return;
    }
    if (error.status === 401 || error.code === 'ACCOUNT_CHANGED') {
      setSubmitError(messages.signedOut);
      return;
    }
    if (error.code === 'CONFIG_ERROR') {
      setSubmitError(messages.notConfigured);
      return;
    }
    // 이메일 칸이 숨겨져 있으면 칸 아래에 보여 줄 수 없어 위쪽 오류로 보냅니다.
    const visibleFields = FIELDS.filter(field => field !== 'replyEmail' || attempt.payload.replyEmail);
    const known = error.fieldErrors.filter(({ field }) => visibleFields.includes(field));
    const unknown = error.fieldErrors.filter(({ field }) => !visibleFields.includes(field));
    if (known.length + unknown.length === 0) {
      setSubmitError(error.message);
      return;
    }
    setFormErrors(unknown.map(({ message }) => message || '입력한 내용을 다시 확인해 주세요.'));
    showErrors(Object.fromEntries(known.map(({ field, message }) => [field, message || '다시 확인해 주세요.'])));
  }

  async function send(payload) {
    if (unknownAttemptsRef.current.length > 0) {
      let candidates;
      try {
        const { data: recent } = await api.get('/me/inquiries?page=0&size=50');
        candidates = recent.filter(inquiry => !notifiedIdsRef.current.has(inquiry.inquiryId));
      } catch (error) {
        // 확인하지 못했는데 다시 보내면 같은 문의가 두 번 등록될 수 있습니다.
        setSubmitError(error.status === 401 || error.code === 'ACCOUNT_CHANGED' ? messages.signedOut : messages.unknown);
        return error;
      }
      // 계정이 바뀌면 key가 달라져 이 화면도 사라지므로, 다른 사람 이름으로 보내지 않습니다.
      if (!isMountedRef.current) return null;
      if (!isLoggedInRef.current) {
        setSubmitError(messages.signedOut);
        return new ApiError(messages.signedOut, { status: 401 });
      }
      const registered = unknownAttemptsRef.current.filter(attempt => candidates.some(inquiry => isMatch(attempt, inquiry)));
      if (registered.some(attempt => isSamePayload(attempt.payload, payload))) {
        clearForm();
        setNotice('이미 등록돼 있어요. 아래 ‘내 문의 내역’에서 확인해 주세요.');
        setHistoryKey(previous => previous + 1);
        return null;
      }
      if (registered.length > 0) {
        // 알린 시도는 잊어야 다음에 누를 때 새 문의로 보낼 수 있습니다.
        unknownAttemptsRef.current = unknownAttemptsRef.current.filter(attempt => !registered.includes(attempt));
        candidates.filter(inquiry => inquiry.inquiryId != null && registered.some(attempt => isMatch(attempt, inquiry)))
          .forEach(inquiry => notifiedIdsRef.current.add(inquiry.inquiryId));
        setNotice(messages.earlierRegistered);
        setHistoryKey(previous => previous + 1);
        return null;
      }
    }

    const attempt = { payload, startedAt: Date.now() };
    try {
      await api.post('/me/inquiries', payload);
    } catch (error) {
      handleFailure(error, attempt);
      return error;
    }
    clearForm();
    setDoneInquiry(payload);
    setHistoryKey(previous => previous + 1);
    return null;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmittingRef.current || isExpired) return;
    setFormErrors([]);
    setSubmitError('');
    setNotice('');

    const payload = {
      category,
      title: title.trim(),
      content: content.trim(),
      ...(replyByEmail && { replyEmail: replyEmail.trim() }),
    };
    const inputErrors = {};
    if (!payload.title) inputErrors.title = '제목을 입력해 주세요.';
    if (!payload.content) inputErrors.content = '내용을 입력해 주세요.';
    if (replyByEmail) {
      if (!payload.replyEmail) inputErrors.replyEmail = '이메일을 입력해 주세요.';
      else if (!isEmail(payload.replyEmail)) inputErrors.replyEmail = '이메일 주소를 다시 확인해 주세요. 예: name@example.com';
    }
    showErrors(inputErrors);
    if (Object.keys(inputErrors).length > 0) return;
    if (!isApiConfigured) {
      setSubmitError(messages.notConfigured);
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    onSubmitStart();
    let error = null;
    try {
      error = await send(payload);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      onSubmitEnd(error);
    }
  }

  return (
    <>
      {doneInquiry ? <InquiryDone inquiry={doneInquiry} /> : (
        <form className="iq-form" onSubmit={handleSubmit} noValidate>
          {formErrors.length > 0 && (
            <div className="iq-alert" role="alert">{formErrors.map((message, i) => <p key={i}>{message}</p>)}</div>
          )}

          <fieldset className="iq-field iq-types" aria-describedby={errors.category ? 'iq-category-help' : undefined}>
            <legend>문의 유형 <em aria-hidden="true">*</em><span className="iq-hidden">(필수)</span></legend>
            <div className="iq-type-row">
              {inquiryTypes.map(type => (
                <label key={type.code} className={category === type.code ? 'is-active' : ''}>
                  <input type="radio" name="iq-type" value={type.code} checked={category === type.code}
                    ref={category === type.code ? categoryRef : undefined}
                    onChange={() => { if (!isSubmitting) { setCategory(type.code); clearError('category'); } }} />
                  {type.label}
                </label>
              ))}
            </div>
            {errors.category && <small id="iq-category-help" className="iq-error">{errors.category}</small>}
          </fieldset>

          <div className="iq-field">
            <label htmlFor="iq-title">제목 <em aria-hidden="true">*</em><span className="iq-hidden">(필수)</span></label>
            <input id="iq-title" ref={titleRef} value={title} maxLength={TITLE_MAX} readOnly={isSubmitting} autoComplete="off"
              onChange={e => { setTitle(e.target.value); clearError('title'); }}
              placeholder="예) 학자금 지원구간을 모를 때 판정이 어떻게 되나요?"
              aria-invalid={!!errors.title} aria-describedby="iq-title-help" />
            <small id="iq-title-help" className={errors.title ? 'iq-error' : ''}>
              {errors.title ?? `${title.length} / ${TITLE_MAX}자`}
            </small>
          </div>

          <div className="iq-field">
            <label htmlFor="iq-content">내용 <em aria-hidden="true">*</em><span className="iq-hidden">(필수)</span></label>
            <textarea id="iq-content" ref={contentRef} value={content} maxLength={CONTENT_MAX} rows={8} readOnly={isSubmitting}
              onChange={e => { setContent(e.target.value); clearError('content'); }}
              placeholder={'예) 국가장학금 판정 결과가 ‘추가 정보 확인 필요’로 나와요.\n지원구간을 아직 통지받지 못했는데 신청은 해도 되나요?'}
              aria-invalid={!!errors.content} aria-describedby="iq-content-privacy iq-content-help" />
            <small id="iq-content-privacy">주민등록번호, 연락처, 계좌번호 같은 개인정보는 적지 마세요.</small>
            <small id="iq-content-help" className={errors.content ? 'iq-error' : ''}>
              {errors.content ?? `${content.length} / ${CONTENT_MAX}자`}
            </small>
          </div>

          <label className="iq-check">
            <input type="checkbox" checked={replyByEmail} aria-disabled={isSubmitting}
              onChange={e => { if (!isSubmitting) { setReplyByEmail(e.target.checked); clearError('replyEmail'); } }} />
            이메일 답변도 원해요
          </label>
          {replyByEmail && (
            <div className="iq-field">
              <label htmlFor="iq-reply-email">답변 받을 이메일 <em aria-hidden="true">*</em><span className="iq-hidden">(필수)</span></label>
              <input id="iq-reply-email" type="email" ref={replyEmailRef} value={replyEmail} maxLength={EMAIL_MAX} readOnly={isSubmitting} autoComplete="email"
                onChange={e => { setReplyEmail(e.target.value); clearError('replyEmail'); }}
                placeholder="예) name@example.com"
                aria-invalid={!!errors.replyEmail} aria-describedby="iq-reply-email-privacy iq-reply-email-help" />
              <small id="iq-reply-email-privacy">답변을 보내는 데만 쓰고 문의와 함께 보관해요. 탈퇴하면 지워요.</small>
              <small id="iq-reply-email-help" className={errors.replyEmail ? 'iq-error' : ''}>
                {errors.replyEmail ?? '답변이 등록되면 이 주소로도 보내드려요. 메일이 오지 않으면 ‘내 문의 내역’에서 확인해 주세요.'}
              </small>
            </div>
          )}

          {isExpired ? (
            <div className="iq-alert" role="alert">
              <p>로그인이 만료됐어요. 쓰신 내용은 이 화면에 남아 있어요. 새 탭에서 로그인한 뒤 돌아와 이어서 등록해 주세요.</p>
              <div className="iq-alert-actions">
                <Link to="/login" target="_blank" rel="noopener noreferrer">새 탭에서 로그인</Link>
                <button type="button" className="sl-btn" onClick={onDiscard}>내용 지우기</button>
              </div>
            </div>
          ) : submitError && <div className="iq-alert" role="alert"><p>{submitError}</p></div>}
          <div role="status">{notice && <p className="iq-notice">{notice}</p>}</div>

          {/* 등록 중에 disabled를 쓰면 방금 누른 버튼이 포커스를 잃어서 aria-disabled를 씁니다. */}
          <div className="iq-actions">
            <button type="button" className="sl-btn" aria-disabled={isSubmitting} onClick={handleCancel}>취소</button>
            <button type="submit" className="sl-btn sl-btn-primary" aria-disabled={isSubmitting || isExpired}>
              {isSubmitting ? '등록 중' : '문의 등록'}
            </button>
          </div>
        </form>
      )}
      {isApiConfigured && isLoggedIn && <InquiryHistory key={historyKey} />}
    </>
  );
}

export default function InquiryPage() {
  const user = useUser();
  const userId = user?.userId ?? null;
  // 등록 중에 로그인이 만료되면 useUser()가 먼저 null이 됩니다. 이때만 쓰던 내용을 남기려고 보낸 사람을 기억합니다.
  // { userId, isFailed } isFailed: 로그인 만료(401)나 계정 변경(ACCOUNT_CHANGED)으로 등록이 끝난 상태
  const [sender, setSender] = useState(null);
  const [toast, setToast] = useState('');
  const pageTitleRef = useRef(null);

  // 같은 사람으로 다시 로그인했으면 기억을 지웁니다. 남겨 두면 다음에 로그아웃해도 내용이 보입니다.
  if (userId !== null && sender?.isFailed) setSender(null);

  // 이 탭에서 로그아웃하면 홈으로 이동하며 내용이 사라집니다. 다른 탭에서 로그아웃한 경우는 여기서 지웁니다.
  useEffect(() => {
    function handleStorage(event) {
      if (event.key === null || (event.key === 'hb-session' && event.newValue === null)) setSender(null);
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function handleSubmitEnd(error) {
    setSender(previous => {
      if (previous?.userId !== userId) return previous;
      return error?.status === 401 || error?.code === 'ACCOUNT_CHANGED' ? { userId, isFailed: true } : null;
    });
  }

  // 보낸 사람을 잊으면 작성 화면이 사라지면서 제목·내용·이메일·기억한 시도가 모두 지워집니다.
  function handleDiscard() {
    setSender(null);
    pageTitleRef.current?.focus();
  }

  const ownerId = userId ?? sender?.userId ?? null;

  return (
    <SiteLayout>
      <div className="sl-wrap iq">
        <Breadcrumb items={[['고객지원', '/support'], ['1:1 문의']]} />
        <div className="iq-title-row">
          <div>
            <h1 ref={pageTitleRef} tabIndex={-1}>1:1 문의하기</h1>
            <p className="iq-sub">
              {isApiConfigured && '답변은 이 화면의 ‘내 문의 내역’에서 볼 수 있어요. '}
              정책 정보가 틀렸다면 문의 유형에서 ‘{typeLabel('BENEFIT')}’를 골라 주세요.
            </p>
          </div>
          <PageTools onShare={setToast} />
        </div>

        {isApiConfigured && ownerId === null ? <LoginNotice /> : (
          // 다른 사람으로 바뀌면 key가 달라져 제목·내용·이메일·완료 화면·내역이 모두 비워집니다.
          <InquiryWorkspace key={ownerId ?? 'guest'} isLoggedIn={userId !== null}
            onSubmitStart={() => setSender({ userId, isFailed: false })} onSubmitEnd={handleSubmitEnd} onDiscard={handleDiscard} />
        )}

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
