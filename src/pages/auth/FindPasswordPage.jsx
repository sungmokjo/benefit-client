import { useState } from 'react';
import { Link } from 'react-router-dom';
import SiteLayout from '../../components/layout/SiteLayout.jsx';
import Icon from '../../components/common/Icon.jsx';
import { TextField } from './AuthParts.jsx';
import { isEmail } from './authUtils.js';

// Figma "U06 비밀번호 찾기": ① 메일 요청 → ② 발송 완료
// 시안은 두 상태를 나란히 보여 주지만, 실제 화면에서는 요청하면 발송 완료로 바뀝니다.

export default function FindPasswordPage() {
  const [email, setEmail] = useState('');
  const [tried, setTried] = useState(false);
  const [sentTo, setSentTo] = useState('');

  const error = tried && (!email.trim() ? '이메일을 입력해 주세요.' : !isEmail(email) ? '이메일 형식이 올바르지 않아요. 예: name@example.com' : '');

  function submit(event) {
    event.preventDefault();
    setTried(true);
    if (!isEmail(email)) return;
    // 재설정 메일 API가 생기면 여기서 부릅니다. 가입 여부와 상관없이 같은 안내를 보여 줘요(계정 보호).
    setSentTo(email.trim());
  }

  return (
    <SiteLayout>
      <div className="sl-wrap au">
        {sentTo ? (
          <section className="au-card au-result" aria-labelledby="find-done-title">
            <div className="au-badge-icon is-blue"><Icon name="send" size={20} /></div>
            <h1 id="find-done-title" className="au-center">메일을 보냈어요</h1>
            <p className="au-verify-desc">
              <b>{sentTo}</b>으로 재설정 링크를 보냈어요.<br />링크는 30분 동안 쓸 수 있어요.
            </p>
            <Link to="/login" className="au-btn">로그인으로 돌아가기</Link>
            <p className="au-small">가입하지 않은 이메일이어도 같은 안내가 보여요(계정 보호).</p>
            <p className="au-small">
              메일이 오지 않았나요?{' '}
              <button type="button" className="au-text-btn au-link" onClick={() => setSentTo('')}>다시 보내기</button>
            </p>
          </section>
        ) : (
          <form className="au-card" onSubmit={submit} noValidate aria-labelledby="find-title">
            <h1 id="find-title">비밀번호 찾기</h1>
            <p className="au-sub">가입한 이메일로 비밀번호 재설정 링크를 보내드려요.</p>
            <div className="au-form">
              <TextField label="이메일" icon="mail" type="email" value={email} onChange={setEmail}
                autoComplete="email" placeholder="name@example.com" autoFocus
                status={error ? 'error' : ''} message={error} />
              <button type="submit" className="au-btn au-btn-primary">재설정 메일 보내기</button>
            </div>
            <p className="au-small au-left"><Icon name="info" size={13} /> 소셜 계정으로 가입했다면 해당 서비스에서 로그인해 주세요.</p>
          </form>
        )}
      </div>
    </SiteLayout>
  );
}
