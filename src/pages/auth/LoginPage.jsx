import { Link, useLocation } from 'react-router-dom';
import SiteLayout from '../../components/layout/SiteLayout.jsx';
import useSocialLogin from '../../auth/useSocialLogin.js';
import { SocialButtons, PrivacyNote } from './AuthParts.jsx';

// Figma "U02 로그인" (v7-5): 카카오·네이버 간편 로그인만 씁니다.
// 회원가입 화면(/register)은 따로 있어요. 가입하지 않은 계정을 고르면 가입으로 이어져요.

export default function LoginPage() {
  const location = useLocation();
  const socialLogin = useSocialLogin(location.state?.from);

  return (
    <SiteLayout>
      <div className="sl-wrap au">
        <section className="au-card au-card-login" aria-labelledby="login-title">
          <h1 id="login-title" className="au-center">로그인</h1>
          <p className="au-sub au-center">로그인하고 내 맞춤 혜택과 관심 정책을 확인하세요</p>
          <SocialButtons onSelect={socialLogin.start} />
          {socialLogin.error && <p className="au-fail" role="alert">{socialLogin.error}</p>}
          <p className="au-switch">아직 회원이 아닌가요? <Link to="/register" state={location.state}>회원가입</Link></p>
        </section>

        <PrivacyNote />
      </div>
    </SiteLayout>
  );
}
