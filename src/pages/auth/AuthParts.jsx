import { useId, useState } from 'react';
import Icon, { NaverMark } from '../../components/common/Icon.jsx';
import { signupSteps, yearOptions, monthOptions } from './authUtils.js';
import './Auth.css';

// 로그인·회원가입 화면에서 같이 쓰는 조각들 (입력칸, 생년월 선택, 단계 표시, 소셜 버튼)

// status: '' | 'error' | 'ok' | 'focus'
// message: 입력칸 아래 안내/오류 문구
export function TextField({
  label, required, icon, type = 'text', value, onChange, onBlur, status = '', message,
  placeholder, autoComplete, trailing, inputMode, maxLength, autoFocus,
}) {
  const id = useId();
  const msgId = `${id}-msg`;
  return (
    <div className={`au-field${status ? ` is-${status}` : ''}`}>
      <label htmlFor={id}>{label}{required && <em aria-hidden="true"> *</em>}</label>
      <div className="au-input">
        {icon && <Icon name={icon} size={18} className="au-input-icon" />}
        <input id={id} type={type} value={value} onChange={e => onChange(e.target.value)} onBlur={onBlur}
          placeholder={placeholder} autoComplete={autoComplete} inputMode={inputMode} maxLength={maxLength}
          autoFocus={autoFocus} required={required}
          aria-invalid={status === 'error' || undefined} aria-describedby={message ? msgId : undefined} />
        {trailing}
      </div>
      {message && (
        <p id={msgId} className="au-msg" role={status === 'error' ? 'alert' : undefined}>
          {status === 'error' && <Icon name="alert" size={14} />}
          {status === 'ok' && <Icon name="checkCircle" size={14} />}
          {message}
        </p>
      )}
    </div>
  );
}

// 비밀번호 입력칸 + 보기/숨기기 버튼
export function PasswordField(props) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField {...props} icon="lock" type={visible ? 'text' : 'password'}
      trailing={(
        <button type="button" className="au-eye" onClick={() => setVisible(v => !v)}
          aria-label={visible ? '비밀번호 숨기기' : '비밀번호 보기'} aria-pressed={visible}>
          <Icon name={visible ? 'eye' : 'eyeOff'} size={18} />
        </button>
      )} />
  );
}

export function BirthField({ year, month, onYear, onMonth, error, hint }) {
  const id = useId();
  const msgId = `${id}-msg`;
  return (
    <fieldset className={`au-field au-birth${error ? ' is-error' : ''}`} aria-describedby={msgId}>
      <legend>생년월<em aria-hidden="true"> *</em></legend>
      <div className="au-birth-row">
        <div className="au-select">
          <select value={year} onChange={e => onYear(e.target.value)} aria-label="태어난 해" aria-invalid={!!error || undefined}>
            <option value="">년도</option>
            {yearOptions.map(y => <option key={y} value={y}>{y}년</option>)}
          </select>
          <Icon name="chevronDown" size={16} />
        </div>
        <div className="au-select">
          <select value={month} onChange={e => onMonth(e.target.value)} aria-label="태어난 달" aria-invalid={!!error || undefined}>
            <option value="">월</option>
            {monthOptions.map(m => <option key={m} value={m}>{m}월</option>)}
          </select>
          <Icon name="chevronDown" size={16} />
        </div>
      </div>
      <p id={msgId} className={`au-msg${error ? '' : ' au-msg-hint'}`} role={error ? 'alert' : undefined}>
        <Icon name={error ? 'alert' : 'info'} size={14} />
        {error || hint}
      </p>
    </fieldset>
  );
}

// 가입 4단계 표시줄. current: 0부터 셈
export function SignupSteps({ current }) {
  return (
    <ol className="fl-steps au-steps" aria-label="가입 단계">
      {signupSteps.map((label, i) => (
        <li key={label}
          className={i < current ? 'is-done' : i === current ? 'is-current' : ''}
          aria-current={i === current ? 'step' : undefined}>
          {i + 1}. {label}
        </li>
      ))}
    </ol>
  );
}

const socialButtons = [
  { key: 'kakao', label: '카카오로 시작하기', mark: <Icon name="kakao" size={18} /> },
  { key: 'naver', label: '네이버로 시작하기', mark: <NaverMark size={13} /> },
  { key: 'apple', label: 'Apple로 시작하기', mark: <Icon name="apple" size={18} /> },
];

export function SocialButtons({ onSelect }) {
  return (
    <div className="au-social">
      {socialButtons.map(b => (
        <button key={b.key} type="button" className={`au-social-btn au-${b.key}`} onClick={() => onSelect(b.key)}>
          {b.mark}{b.label}
        </button>
      ))}
    </div>
  );
}

// 둥근 소셜 아이콘 버튼 (오류 페이지 E05에서 씀)
export function SocialCircles({ onSelect }) {
  return (
    <div className="au-social-circles">
      {socialButtons.map(b => (
        <button key={b.key} type="button" className={`au-circle au-${b.key}`} onClick={() => onSelect(b.key)}
          aria-label={b.label}>
          {b.mark}
        </button>
      ))}
    </div>
  );
}

export function PrivacyNote() {
  return (
    <div className="au-privacy">
      <Icon name="shield" size={20} />
      <b>혜택바로는 주민등록번호를 받지 않아요</b>
      <p>판정에 필요한 정보만 묻고, 모든 질문에 ‘모름/응답 안 함’을 선택할 수 있어요.</p>
    </div>
  );
}
