import { Link, useLocation } from 'react-router-dom';
import SiteLayout from '../../components/layout/SiteLayout.jsx';
import useSocialLogin from '../../auth/useSocialLogin.js';
import { SocialButtons, PrivacyNote } from './AuthParts.jsx';

// 회원가입 화면: 카카오·네이버 계정을 고르면 추가 정보(U05)와 약관 동의로 이어져요.
// Figma v7-5에는 회원가입 화면이 따로 없어서, 로그인(U02)과 같은 모양으로 만들었어요.
// 이미 가입한 계정을 고르면 다시 가입하지 않고 바로 로그인돼요.

export default function SignupPage() {
  const location = useLocation();
  const socialLogin = useSocialLogin(location.state?.from);

  return (
    <SiteLayout>
      <div className="sl-wrap au">
        <section className="au-card au-card-login" aria-labelledby="signup-title">
          <h1 id="signup-title" className="au-center">회원가입</h1>
          <p className="au-sub au-center">쓰던 계정으로 가입하고 내게 맞는 혜택을 찾아보세요</p>
          <SocialButtons onSelect={socialLogin.start} action="가입하기" />
          {socialLogin.error && <p className="au-fail" role="alert">{socialLogin.error}</p>}
          <p className="au-switch">이미 가입했나요? <Link to="/login" state={location.state}>로그인</Link></p>
        </section>

        <PrivacyNote />
      </div>
    </SiteLayout>
  );
}
