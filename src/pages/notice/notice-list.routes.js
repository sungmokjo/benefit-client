// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import NoticeListPage from "./NoticeListPage.jsx";

export default [
  { path: "/notices", Component: NoticeListPage, navLabel: "공지사항" },
];
