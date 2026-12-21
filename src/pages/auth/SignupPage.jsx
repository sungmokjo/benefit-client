import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FlowLayout from '../../components/layout/FlowLayout.jsx';
import Icon from '../../components/common/Icon.jsx';
import { saveSignupDraft } from '../../auth/session.js';
import { TextField, PasswordField, BirthField, SignupSteps } from './AuthParts.jsx';
import { isEmail, passwordRules, isStrongPassword, ageFrom, MIN_AGE } from './authUtils.js';

// Figma "U03 회원가입 — 계정 만들기" (가입 1/4단계)
// 다음 → U04 이메일 인증(/register/verify) → U08 약관 동의 → U09 내 상황 입력

export default function SignupPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  // 입력칸을 한 번 벗어난 뒤부터 오류를 보여 줍니다(타이핑 중에는 빨간 글씨 없이).
  const [touched, setTouched] = useState({});
  const touch = key => () => setTouched(prev => ({ ...prev, [key]: true }));

  const age = ageFrom(year, month);
  const errors = {
    email: !email.trim() ? '이메일을 입력해 주세요.' : !isEmail(email) ? '이메일 형식이 올바르지 않아요. 예: name@example.com' : '',
    password: isStrongPassword(password) ? '' : '영문, 숫자, 특수문자를 섞어 8자 이상으로 만들어 주세요.',
    confirm: !confirm ? '비밀번호를 한 번 더 입력해 주세요.' : confirm !== password ? '비밀번호가 일치하지 않아요.' : '',
    birth: age !== null && age < MIN_AGE ? `만 ${MIN_AGE}세 미만은 가입할 수 없어요.` : (!year || !month) ? '생년월을 선택해 주세요.' : '',
  };
  const valid = Object.values(errors).every(e => !e);
  const show = key => (touched[key] || touched.submit) && errors[key];

  function submit(event) {
    event.preventDefault();
    setTouched(prev => ({ ...prev, submit: true }));
    if (!valid) return;
    // 회원가입 API가 생기면 여기서 계정을 만들고 인증 메일을 보냅니다. 비밀번호는 저장하지 않아요.
    saveSignupDraft({ email: email.trim(), birthYear: year, birthMonth: month });
    navigate('/register/verify');
  }

  const birthError = (touched.birth || touched.submit || (age !== null && age < MIN_AGE)) ? errors.birth : '';

  return (
    <FlowLayout>
      <div className="sl-wrap au">
        <form className="au-card au-card-wide" onSubmit={submit} noValidate aria-labelledby="signup-title">
          <SignupSteps current={0} />
          <h1 id="signup-title">이메일로 회원가입</h1>
          <p className="au-sub">가입 후 인증 메일을 보내드려요.</p>

          <div className="au-form">
            <TextField label="이메일" required icon="mail" type="email" value={email} onChange={setEmail}
              onBlur={touch('email')} autoComplete="email" placeholder="name@example.com"
              status={show('email') ? 'error' : ''} message={show('email')} />

            <div>
              <PasswordField label="비밀번호" required value={password} onChange={setPassword}
                onBlur={touch('password')} autoComplete="new-password" placeholder="비밀번호"
                status={show('password') ? 'error' : password && isStrongPassword(password) ? 'ok' : ''}
                message={show('password')} />
              <ul className="au-rules" aria-label="비밀번호 조건">
                {passwordRules.map(rule => {
                  const ok = rule.test(password);
                  return (
                    <li key={rule.key} className={ok ? 'is-ok' : ''}>
                      <Icon name="check" size={13} strokeWidth={2.4} />{rule.label}
                      <span className="au-hidden">{ok ? ' 충족' : ' 미충족'}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <PasswordField label="비밀번호 확인" required value={confirm} onChange={setConfirm}
              onBlur={touch('confirm')} autoComplete="new-password" placeholder="비밀번호를 한 번 더 입력"
              status={show('confirm') ? 'error' : confirm && confirm === password ? 'ok' : ''}
              message={show('confirm') || (confirm && confirm === password ? '비밀번호가 일치해요.' : '')} />

            <BirthField year={year} month={month}
              onYear={v => { setYear(v); touch('birth')(); }} onMonth={v => { setMonth(v); touch('birth')(); }}
              error={birthError} hint="만 14세 미만은 가입할 수 없어요. 생년월은 만 나이 계산에만 써요." />

            <button type="submit" className="au-btn au-btn-primary" aria-disabled={!valid}>다음</button>
          </div>

          <p className="au-foot">이미 계정이 있나요?<Link to="/login" className="au-link">로그인</Link></p>
        </form>
      </div>
    </FlowLayout>
  );
}
