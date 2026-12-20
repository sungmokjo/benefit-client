import { Routes, Route, Link } from "react-router-dom";

import SignupPage from "./pages/auth/SignupPage.jsx";
import LoginPage from "./pages/auth/LoginPage.jsx";
import MinigamePage from "./pages/minigame/MinigamePage.jsx";

import MyPage from "./pages/mypage/MyPage.jsx";
import MainPage from "./pages/main/MainPage.jsx";
import WaitingRoomPage from "./pages/main/WaitingRoomPage.jsx";

import DebaterRoomPage from "./pages/debate/DebaterRoomPage.jsx";
import AdminPage from "./pages/admin/AdminPage.jsx";
import PolicyDetailPage from "./pages/policy-detail/PolicyDetailPage.jsx";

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
        <Link to="/benefits/national-scholarship-1">정책 상세</Link>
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
        <Route path="/benefits/:id" element={<PolicyDetailPage />} />
      </Routes>
    </div>
  );
}

export default App;
