// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import InquiryPage from "./InquiryPage.jsx";

export default [
  { path: "/support/inquiry", Component: InquiryPage, navLabel: "1:1 문의" },
];
