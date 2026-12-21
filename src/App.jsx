import { Routes, Route } from "react-router-dom";

import SignupPage from "./pages/auth/SignupPage.jsx";
import LoginPage from "./pages/auth/LoginPage.jsx";
import MinigamePage from "./pages/minigame/MinigamePage.jsx";

import MyPage from "./pages/mypage/MyPage.jsx";
import MainPage from "./pages/main/MainPage.jsx";
import WaitingRoomPage from "./pages/main/WaitingRoomPage.jsx";

import DebaterRoomPage from "./pages/debate/DebaterRoomPage.jsx";
import AdminPage from "./pages/admin/AdminPage.jsx";

import { ErrorBoundary, NetworkBanner } from "./pages/error/ErrorGuards.jsx";

// 새 페이지 라우트는 App.jsx에 적지 않아요.
// 각 페이지 폴더에 `이름.routes.js` 파일을 두면 여기서 자동으로 모아요.
//   예) src/pages/schedule/schedule.routes.js
//   export default [{ path: "/application-schedule", Component: SchedulePage }];
// 그래서 페이지 PR끼리 App.jsx에서 충돌하지 않아요.
const pageRouteModules = import.meta.glob("./pages/**/*.routes.js", { eager: true });
const pageRoutes = Object.values(pageRouteModules).flatMap((module) => module.default ?? []);

function App() {
  return (
    <div>
      {/* 페이지 라우팅 */}
      <NetworkBanner />
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/register" element={<SignupPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/mypage" element={<MyPage />} />
          <Route path="/waiting-room" element={<WaitingRoomPage />} />
          <Route path="/debate-room" element={<DebaterRoomPage />} />
          <Route path="/minigame" element={<MinigamePage />} />
          <Route path="/admin" element={<AdminPage />} />
          {pageRoutes.map(({ path, Component }) => (
            <Route key={path} path={path} element={<Component />} />
          ))}
        </Routes>
      </ErrorBoundary>
    </div>
  );
}

export default App;
