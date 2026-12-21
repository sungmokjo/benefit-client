// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import NotificationsPage from "./NotificationsPage.jsx";

export default [
  { path: "/notifications", Component: NotificationsPage, navLabel: "알림함" },
];
