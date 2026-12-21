import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import FlowLayout from '../../components/layout/FlowLayout.jsx';
import Icon from '../../components/common/Icon.jsx';
import { readSignupDraft, clearSignupDraft, login, nameFromEmail } from '../../auth/session.js';
import { SignupSteps } from './AuthParts.jsx';

// Figma "U04 회원가입 — 이메일 인증" (가입 2/4단계)
// 인증 API가 아직 없어서 6자리 숫자를 모두 넣으면 인증된 것으로 처리합니다(임시).

const LENGTH = 6;
const VALID_MS = 10 * 60 * 1000; // 인증번호 유효 시간 10분
const RESEND_MS = 60 * 1000; // 재발송은 1분에 한 번

function format(ms) {
  const total = Math.ceil(ms / 1000);
  const m = String(Math.floor(total / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export default function EmailVerifyPage() {
  const navigate = useNavigate();
  const [draft] = useState(readSignupDraft);
  const [digits, setDigits] = useState(() => Array(LENGTH).fill(''));
  const [sentAt, setSentAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [status, setStatus] = useState('');
  const refs = useRef([]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!draft) return <Navigate to="/register" replace />;

  const left = Math.max(0, sentAt + VALID_MS - now);
  const expired = left === 0;
  const resendWait = Math.max(0, sentAt + RESEND_MS - now);
  const code = digits.join('');
  const complete = code.length === LENGTH;

  function focus(index) {
    refs.current[Math.max(0, Math.min(LENGTH - 1, index))]?.focus();
  }

  function fill(start, text) {
    const nums = text.replace(/\D/g, '').slice(0, LENGTH - start).split('');
    if (!nums.length) return;
    setDigits(prev => {
      const next = [...prev];
      nums.forEach((n, i) => { next[start + i] = n; });
      return next;
    });
    focus(start + nums.length);
  }

  function onChange(index, value) {
    if (!value) {
      setDigits(prev => prev.map((d, i) => (i === index ? '' : d)));
      return;
    }
    // 휴대폰 자동 입력처럼 여러 자리가 한 번에 들어오면 뒤 칸까지 채웁니다.
    fill(index, value.length > 2 ? value : value.slice(-1));
  }

  function onKeyDown(index, event) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault();
      setDigits(prev => prev.map((d, i) => (i === index - 1 ? '' : d)));
      focus(index - 1);
    } else if (event.key === 'ArrowLeft') {
      focus(index - 1);
    } else if (event.key === 'ArrowRight') {
      focus(index + 1);
    }
  }

  function onPaste(index, event) {
    event.preventDefault();
    fill(index, event.clipboardData.getData('text'));
  }

  function resend() {
    if (resendWait > 0) return;
    // 인증 메일 재발송 API가 생기면 여기서 부릅니다.
    const t = Date.now();
    setSentAt(t);
    setNow(t);
    setDigits(Array(LENGTH).fill(''));
    setStatus('인증 메일을 다시 보냈어요.');
    focus(0);
  }

  function submit(event) {
    event.preventDefault();
    if (expired) {
      setStatus('인증 시간이 지났어요. 인증 메일을 다시 받아 주세요.');
      return;
    }
    if (!complete) {
      setStatus('6자리 인증번호를 모두 입력해 주세요.');
      return;
    }
    // 인증번호 확인 API가 생기면 여기서 { email, code }를 보내고, 틀리면 오류 문구를 보여 주세요.
    login({ email: draft.email, name: nameFromEmail(draft.email) });
    clearSignupDraft();
    navigate('/signup/terms');
  }

  return (
    <FlowLayout>
      <div className="sl-wrap au">
        <form className="au-card au-card-wide au-center" onSubmit={submit} noValidate aria-labelledby="verify-title">
          <SignupSteps current={1} />
          <div className="au-badge-icon"><Icon name="mailCheck" size={22} /></div>
          <h1 id="verify-title">인증 메일을 보냈어요</h1>
          <p className="au-verify-desc">
            <b>{draft.email}</b>으로 보낸<br />6자리 인증번호를 입력해 주세요.
          </p>

          <div className={`au-code${expired ? ' is-error' : ''}`} role="group" aria-label="인증번호 6자리">
            {digits.map((d, i) => (
              <input key={i} ref={el => { refs.current[i] = el; }} value={d}
                inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={LENGTH}
                aria-label={`${i + 1}번째 숫자`} autoFocus={i === 0}
                onChange={e => onChange(i, e.target.value)} onKeyDown={e => onKeyDown(i, e)} onPaste={e => onPaste(i, e)} />
            ))}
          </div>

          <p className={`au-timer${expired ? ' is-expired' : ''}`} aria-live="off">
            <Icon name="timer" size={15} />
            {expired ? '인증 시간이 지났어요' : `남은 시간 ${format(left)}`}
          </p>

          <button type="submit" className="au-btn au-btn-primary" aria-disabled={!complete || expired}>인증 완료</button>
          {status && <p className="au-small" role="status">{status}</p>}

          <p className="au-foot">
            메일이 오지 않았나요?
            <button type="button" className="au-text-btn au-link" onClick={resend} disabled={resendWait > 0}>
              {resendWait > 0 ? `${Math.ceil(resendWait / 1000)}초 후 다시 보내기` : '인증 메일 다시 보내기'}
            </button>
          </p>
          <p className="au-small">스팸함도 확인해 주세요. 재발송은 1분에 한 번 할 수 있어요.</p>
          <p className="au-small"><Link to="/register">이메일 주소 바꾸기</Link></p>
        </form>
      </div>
    </FlowLayout>
  );
}
