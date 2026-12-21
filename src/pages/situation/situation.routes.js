// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import SituationInputPage from "./SituationInputPage.jsx";

export default [
  { path: "/situation", Component: SituationInputPage, navLabel: "상황 입력" },
];
