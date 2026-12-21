import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import SiteLayout from '../../components/layout/SiteLayout.jsx';
import Icon from '../../components/common/Icon.jsx';
import { login, nameFromEmail } from '../../auth/session.js';
import { TextField, PasswordField, SocialButtons, PrivacyNote } from './AuthParts.jsx';
import { isEmail } from './authUtils.js';

// Figma "U02 로그인"
// 로그인 API가 아직 없어서, 형식만 맞으면 로그인된 것으로 처리합니다(임시).

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const notice = location.state?.notice;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [keep, setKeep] = useState(true);
  const [tried, setTried] = useState(false);

  const emailError = tried && (!email.trim() ? '이메일을 입력해 주세요.' : !isEmail(email) ? '이메일 형식이 올바르지 않아요. 예: name@example.com' : '');
  const passwordError = tried && !password ? '비밀번호를 입력해 주세요.' : '';

  function submit(event) {
    event.preventDefault();
    setTried(true);
    if (!isEmail(email) || !password) return;
    // 로그인 API가 생기면 여기서 { email, password, keep }을 보내고, 실패하면 오류 문구를 보여 주세요.
    login({ email: email.trim(), name: nameFromEmail(email.trim()), keep });
    navigate(from, { replace: true });
  }

  function social(provider) {
    // 소셜 로그인(OAuth) 연동 전까지는 추가 정보 입력 화면(U05)으로 바로 보냅니다.
    navigate(`/register/social?provider=${provider}`, { state: { from } });
  }

  return (
    <SiteLayout>
      <div className="sl-wrap au">
        <section className="au-card" aria-labelledby="login-title">
          <h1 id="login-title" className="au-center">로그인</h1>
          <p className="au-sub au-center">로그인하고 내 맞춤 혜택과 관심 정책을 확인하세요</p>

          {notice && <p className="au-ok-box" role="status"><Icon name="checkCircle" size={16} />{notice}</p>}

          <SocialButtons onSelect={social} />
          <div className="au-divider">또는 이메일로 로그인</div>

          <form className="au-form" onSubmit={submit} noValidate>
            <TextField label="이메일" icon="mail" type="email" value={email} onChange={setEmail}
              autoComplete="email" placeholder="name@example.com"
              status={emailError ? 'error' : ''} message={emailError} />
            <PasswordField label="비밀번호" value={password} onChange={setPassword}
              autoComplete="current-password" placeholder="비밀번호"
              status={passwordError ? 'error' : ''} message={passwordError} />

            <div className="au-row">
              <label className="au-check">
                <input type="checkbox" checked={keep} onChange={e => setKeep(e.target.checked)} />
                로그인 상태 유지
              </label>
              <Link to="/password/find">비밀번호 찾기</Link>
            </div>

            <button type="submit" className="au-btn au-btn-primary">로그인</button>
          </form>

          <p className="au-foot">
            아직 회원이 아니신가요?
            <Link to="/register" className="au-link">회원가입 <Icon name="chevron" size={12} /></Link>
          </p>
        </section>

        <PrivacyNote />
      </div>
    </SiteLayout>
  );
}
