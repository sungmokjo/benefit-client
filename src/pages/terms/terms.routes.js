// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import TermsPage from "./TermsPage.jsx";

export default [
  { path: "/terms", Component: TermsPage, navLabel: "약관" },
];
