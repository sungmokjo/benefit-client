// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import MissedPage from "./MissedPage.jsx";

export default [
  { path: "/missed", Component: MissedPage, navLabel: "놓친 혜택" },
];
