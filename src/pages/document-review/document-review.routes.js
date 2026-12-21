// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import DocumentReviewPage from "./DocumentReviewPage.jsx";

export default [
  { path: "/documents/review", Component: DocumentReviewPage, navLabel: "서류 사전 검토" },
];
