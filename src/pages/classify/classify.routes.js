// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import ClassifyResultPage from "./ClassifyResultPage.jsx";

export default [
  { path: "/situation/result", Component: ClassifyResultPage, navLabel: "분류 결과" },
];
