import { useLocation, useNavigate } from 'react-router-dom';
import ErrorView from './ErrorView.jsx';
import useSocialLogin from '../../auth/useSocialLogin.js';
import { SocialCircles } from '../auth/AuthParts.jsx';

// Figma "E05 401 — 로그인 필요·세션 만료"
// 로그인이 필요한 화면은 App.jsx에서 <RequireAuth>로 감싸면, 로그인 전에는 이 화면이 보여요.
// 로그인하면 보던 화면(지금 주소)으로 돌아갑니다.

export default function UnauthorizedPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.pathname.startsWith('/error') ? '/' : location.pathname + location.search;
  const socialLogin = useSocialLogin(from);

  return (
    <ErrorView icon="lock" code="오류 코드 401" title="로그인이 필요해요" links={false}
      lines={['마이페이지와 관심 정책은 로그인한 뒤에 볼 수 있어요.', '오랫동안 사용하지 않아 자동으로 로그아웃됐을 수도 있어요.']}>
      <div className="er-box er-box-center">
        <b>로그인하면 보던 화면으로 돌아가요</b>
        <button type="button" className="er-btn er-btn-primary er-btn-block"
          onClick={() => navigate('/login', { state: { from } })}>
          로그인
        </button>
        <SocialCircles onSelect={socialLogin.start} />
        {socialLogin.error && <p className="au-fail" role="alert">{socialLogin.error}</p>}
      </div>
    </ErrorView>
  );
}
