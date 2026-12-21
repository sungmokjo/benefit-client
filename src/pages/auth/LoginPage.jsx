import { useLocation } from 'react-router-dom';
import SiteLayout from '../../components/layout/SiteLayout.jsx';
import useSocialLogin from '../../auth/useSocialLogin.js';
import { SocialButtons, PrivacyNote } from './AuthParts.jsx';

// Figma "U02 로그인" (v7-5): 카카오·네이버 간편 로그인만 씁니다.
// 처음 온 사람은 여기서 바로 가입으로 이어져서 회원가입 화면이 따로 없어요.

export default function LoginPage() {
  const location = useLocation();
  const socialLogin = useSocialLogin(location.state?.from);

  return (
    <SiteLayout>
      <div className="sl-wrap au">
        <section className="au-card au-card-login" aria-labelledby="login-title">
          <h1 id="login-title" className="au-center">로그인</h1>
          <p className="au-sub au-center">로그인하고 내 맞춤 혜택과 관심 정책을 확인하세요</p>
          <SocialButtons onSelect={socialLogin} />
        </section>

        <PrivacyNote />
      </div>
    </SiteLayout>
  );
}
