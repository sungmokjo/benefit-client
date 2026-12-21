// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import ComparePage from "./ComparePage.jsx";

export default [
  { path: "/compare", Component: ComparePage, navLabel: "혜택 비교" },
];
