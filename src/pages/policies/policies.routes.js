// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import PoliciesPage from "./PoliciesPage.jsx";

export default [
  { path: "/policies", Component: PoliciesPage, navLabel: "전체 정책" },
];
