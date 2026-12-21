import { Routes, Route, Link, useLocation } from "react-router-dom";

import SignupPage from "./pages/auth/SignupPage.jsx";
import LoginPage from "./pages/auth/LoginPage.jsx";
import MinigamePage from "./pages/minigame/MinigamePage.jsx";

import MyPage from "./pages/mypage/MyPage.jsx";
import MainPage from "./pages/main/MainPage.jsx";
import WaitingRoomPage from "./pages/main/WaitingRoomPage.jsx";

import DebaterRoomPage from "./pages/debate/DebaterRoomPage.jsx";
import AdminPage from "./pages/admin/AdminPage.jsx";
import NoticeListPage from "./pages/notice/NoticeListPage.jsx";
import NoticeDetailPage from "./pages/notice/NoticeDetailPage.jsx";

// 임시 텍스트 내비게이션은 기존 스켈레톤 화면에서만 보여 줘요.
// 새 화면은 공통 머리글(SiteLayout·FlowLayout)이 있어서 여기서 숨겨요.
const LEGACY_PATHS = ["/", "/register", "/login", "/mypage", "/waiting-room", "/debate-room", "/minigame", "/admin"];

function App() {
  const { pathname } = useLocation();
  const showTempNav = LEGACY_PATHS.includes(pathname.replace(/\/$/, "") || "/");
  return (
    <div>
      {/* 상단 텍스트 내비게이션 (임시용, 디자인 X) */}
      {showTempNav && (
        <nav className="p-4 flex gap-4 border-b">
          <Link to="/">메인</Link>
          <Link to="/register">회원가입</Link>
          <Link to="/login">로그인</Link>
          <Link to="/mypage">마이페이지</Link>
          <Link to="/waiting-room">토론 대기방</Link>
          <Link to="/debate-room">토론방</Link>
          <Link to="/minigame">미니게임</Link>
          <Link to="/admin">관리자</Link>
          <Link to="/notices">공지사항</Link>
          <Link to="/notices/24">공지 상세</Link>
        </nav>
      )}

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
        <Route path="/notices" element={<NoticeListPage />} />
        <Route path="/notices/:id" element={<NoticeDetailPage />} />
      </Routes>
    </div>
  );
}

export default App;
