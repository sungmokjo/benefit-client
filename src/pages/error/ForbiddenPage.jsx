import { Link, useNavigate } from 'react-router-dom';
import Icon from '../../components/common/Icon.jsx';
import { logout } from '../../auth/session.js';
import ErrorView from './ErrorView.jsx';

// Figma "E06 403 — 접근 권한 없음" (예: 다른 사람의 문의 글, 관리자 화면)

export default function ForbiddenPage() {
  const navigate = useNavigate();

  async function switchAccount() {
    await logout();
    navigate('/login');
  }

  return (
    <ErrorView icon="shieldOff" code="오류 코드 403" title="이 페이지에 접근할 권한이 없어요"
      lines={['다른 계정으로 로그인했거나, 권한이 없는 페이지예요.', '필요하면 고객센터로 문의해 주세요.']}
      actions={(
        <>
          <Link to="/" className="er-btn er-btn-primary"><Icon name="home" size={16} />홈으로 가기</Link>
          <button type="button" className="er-btn" onClick={switchAccount}>다른 계정으로 로그인</button>
        </>
      )} />
  );
}
