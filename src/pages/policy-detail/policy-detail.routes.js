// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import PolicyDetailPage from "./PolicyDetailPage.jsx";

export default [
  { path: "/benefits/:id", Component: PolicyDetailPage, navLabel: "정책 상세", navTo: "/benefits/national-scholarship-1" },
];
