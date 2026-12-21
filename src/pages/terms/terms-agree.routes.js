// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import TermsAgreePage from "./TermsAgreePage.jsx";

export default [
  { path: "/signup/terms", Component: TermsAgreePage, navLabel: "약관 동의" },
];
