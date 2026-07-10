import { Routes, Route, Link } from "react-router-dom";

import AdminPage from "./AdminPage.jsx";
import DebateRoomPage from "./DebaterRoomPage.jsx";
import LoginPage from "./LoginPage.jsx";
import MainPage from "./MainPage.jsx";
import MinigamePage from "./MinigamePage.jsx";
import MyPage from "./MyPage.jsx";
import SignupPage from "./SignupPage.jsx";
import WaitingRoomPage from "./WaitingRoomPage.jsx";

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
      </nav>

      {/* 페이지 라우팅 */}
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/register" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/waiting-room" element={<WaitingRoomPage />} />
        <Route path="/debate-room" element={<DebateRoomPage />} />
        <Route path="/minigame" element={<MinigamePage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </div>
  );
}

export default App;
