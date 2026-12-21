import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import SiteLayout from '../../components/layout/SiteLayout.jsx';
import Icon from '../../components/common/Icon.jsx';
import { PasswordField } from './AuthParts.jsx';
import { passwordRules, isStrongPassword } from './authUtils.js';

// Figma "U07 비밀번호 재설정": 정상 링크 / 만료된 링크
// 메일 링크 예: /password/reset?token=abc  (token이 없거나 ?expired=1이면 만료 화면)
// 토큰 확인 API가 생기면 서버 응답으로 만료 여부를 정하면 됩니다.

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const expired = !params.get('token') || params.get('expired') === '1';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [tried, setTried] = useState(false);

  const strong = isStrongPassword(password);
  const missing = passwordRules.filter(r => !r.test(password)).map(r => r.label);
  const pwError = tried && !strong ? `${missing.join(', ')} 조건을 채워 주세요.` : '';
  const confirmError = (tried || confirm) && confirm !== password
    ? (confirm ? '비밀번호가 일치하지 않아요.' : '비밀번호를 한 번 더 입력해 주세요.')
    : '';

  function submit(event) {
    event.preventDefault();
    setTried(true);
    if (!strong || confirm !== password) return;
    // 비밀번호 변경 API가 생기면 여기서 { token, password }를 보냅니다.
    navigate('/login', { replace: true, state: { notice: '비밀번호를 바꿨어요. 새 비밀번호로 로그인해 주세요.' } });
  }

  if (expired) {
    return (
      <SiteLayout>
        <div className="sl-wrap au">
          <section className="au-card au-result" aria-labelledby="reset-expired-title">
            <div className="au-badge-icon is-red"><Icon name="linkOff" size={20} /></div>
            <h1 id="reset-expired-title" className="au-center">링크가 만료됐어요</h1>
            <p>재설정 링크는 30분 동안만 쓸 수 있어요. 다시 요청해 주세요.</p>
            <Link to="/password/find" className="au-btn au-btn-primary">재설정 메일 다시 받기</Link>
          </section>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <div className="sl-wrap au">
        <form className="au-card" onSubmit={submit} noValidate aria-labelledby="reset-title">
          <h1 id="reset-title">새 비밀번호 설정</h1>
          <p className="au-sub">바꾸면 다른 기기의 로그인은 모두 해제돼요.</p>
          <div className="au-form">
            <PasswordField label="새 비밀번호" value={password} onChange={setPassword} autoComplete="new-password"
              placeholder="영문·숫자·특수문자 포함 8자 이상" autoFocus
              status={pwError ? 'error' : strong ? 'ok' : ''}
              message={pwError || (strong ? '사용할 수 있는 비밀번호예요.' : '')} />
            <PasswordField label="새 비밀번호 확인" value={confirm} onChange={setConfirm} autoComplete="new-password"
              placeholder="한 번 더 입력"
              status={confirmError ? 'error' : confirm && confirm === password ? 'ok' : ''}
              message={confirmError} />
            <button type="submit" className="au-btn au-btn-primary">비밀번호 변경</button>
          </div>
        </form>
      </div>
    </SiteLayout>
  );
}
