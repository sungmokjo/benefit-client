// 오류 화면(Figma E01~E07) 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import NotFoundPage from "./NotFoundPage.jsx";
import PolicyGonePage from "./PolicyGonePage.jsx";
import ServerErrorPage from "./ServerErrorPage.jsx";
import MaintenancePage from "./MaintenancePage.jsx";
import UnauthorizedPage from "./UnauthorizedPage.jsx";
import ForbiddenPage from "./ForbiddenPage.jsx";
import NetworkErrorPage from "./NetworkErrorPage.jsx";

export default [
  // 주소로 직접 확인할 수 있게 열어 둬요.
  { path: "/error/404", Component: NotFoundPage, navLabel: "오류 화면" },
  { path: "/error/policy", Component: PolicyGonePage },
  { path: "/error/500", Component: ServerErrorPage },
  { path: "/error/503", Component: MaintenancePage },
  { path: "/error/401", Component: UnauthorizedPage },
  { path: "/error/403", Component: ForbiddenPage },
  { path: "/error/network", Component: NetworkErrorPage },
  // 다른 라우트에 없는 주소는 모두 404 화면으로 보내요.
  { path: "*", Component: NotFoundPage },
];
