// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import SupportPage from "./SupportPage.jsx";

export default [
  { path: "/support", Component: SupportPage, navLabel: "고객센터" },
];
