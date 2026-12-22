import { useId } from 'react';
import Icon, { NaverMark } from '../../components/common/Icon.jsx';
import { yearOptions, monthOptions } from './authUtils.js';
import './Auth.css';

// 로그인·소셜 가입 화면에서 같이 쓰는 조각들 (입력칸, 생년월 선택, 소셜 버튼)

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
          {status === 'error' && <Icon name="alert" size={16} />}
          {status === 'ok' && <Icon name="checkCircle" size={14} />}
          {message}
        </p>
      )}
    </div>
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
        <Icon name={error ? 'alert' : 'info'} size={16} />
        {error || hint}
      </p>
    </fieldset>
  );
}

const socialButtons = [
  { key: 'kakao', name: '카카오', mark: <Icon name="kakao" size={22} /> },
  { key: 'naver', name: '네이버', mark: <NaverMark size={15} /> },
];

// action: 버튼 글자 뒷부분 (로그인은 '시작하기', 회원가입은 '가입하기')
export function SocialButtons({ onSelect, action = '시작하기' }) {
  return (
    <div className="au-social">
      {socialButtons.map(b => (
        <button key={b.key} type="button" className={`au-social-btn au-${b.key}`} onClick={() => onSelect(b.key)}>
          {b.mark}{b.name}로 {action}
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
          aria-label={`${b.name}로 시작하기`}>
          {b.mark}
        </button>
      ))}
    </div>
  );
}

export function PrivacyNote() {
  return (
    <div className="au-privacy">
      <Icon name="shield" size={24} />
      <b>혜택바로는 주민등록번호를 받지 않아요</b>
      <p>판정에 필요한 정보만 묻고, 모든 질문에 ‘모름/응답 안 함’을 선택할 수 있어요.</p>
    </div>
  );
}
