// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import NoticeDetailPage from "./NoticeDetailPage.jsx";

export default [
  { path: "/notices/:id", Component: NoticeDetailPage, navLabel: "공지 상세", navTo: "/notices/24" },
];
