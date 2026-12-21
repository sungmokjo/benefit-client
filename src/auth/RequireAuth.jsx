import { useUser } from './session.js';
import UnauthorizedPage from '../pages/error/UnauthorizedPage.jsx';

// 로그인한 사람만 볼 수 있는 화면을 감쌉니다. 로그인 전이면 E05(401) 화면을 보여 줘요.
// 사용 예: <Route path="/mypage" element={<RequireAuth><MyPage /></RequireAuth>} />
export default function RequireAuth({ children }) {
  const user = useUser();
  return user ? children : <UnauthorizedPage />;
}
