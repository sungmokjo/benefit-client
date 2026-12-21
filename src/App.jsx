import { Routes, Route, Link } from "react-router-dom";

import SignupPage from "./pages/auth/SignupPage.jsx";
import LoginPage from "./pages/auth/LoginPage.jsx";
import MinigamePage from "./pages/minigame/MinigamePage.jsx";

import MyPage from "./pages/mypage/MyPage.jsx";
import MainPage from "./pages/main/MainPage.jsx";
import WaitingRoomPage from "./pages/main/WaitingRoomPage.jsx";

import DebaterRoomPage from "./pages/debate/DebaterRoomPage.jsx";
import AdminPage from "./pages/admin/AdminPage.jsx";
import EmailVerifyPage from "./pages/auth/EmailVerifyPage.jsx";
import SocialSignupPage from "./pages/auth/SocialSignupPage.jsx";
import FindPasswordPage from "./pages/auth/FindPasswordPage.jsx";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage.jsx";

function App() {
  return (
    <div>
      {/* 상단 텍스트 내비게이션 (임시용, 디자인 X) */}
      <nav className="p-4 flex gap-4 border-b">
        <Link to="/">메인</Link>
        <Link to="/register">회원가입</Link>
        <Link to="/login">로그인</Link>
        <Link to="/mypage">마이페이지</Link>
        <Link to="/waiting-room">토론 대기방</Link>
        <Link to="/debate-room">토론방</Link>
        <Link to="/minigame">미니게임</Link>
        <Link to="/admin">관리자</Link>
        <Link to="/register/social">소셜 가입</Link>
        <Link to="/password/find">비밀번호 찾기</Link>
      </nav>

      {/* 페이지 라우팅 */}
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/register" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/waiting-room" element={<WaitingRoomPage />} />
        <Route path="/debate-room" element={<DebaterRoomPage />} />
        <Route path="/minigame" element={<MinigamePage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/register/verify" element={<EmailVerifyPage />} />
        <Route path="/register/social" element={<SocialSignupPage />} />
        <Route path="/password/find" element={<FindPasswordPage />} />
        <Route path="/password/reset" element={<ResetPasswordPage />} />
      </Routes>
    </div>
  );
}

export default App;
