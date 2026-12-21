// 이 페이지의 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import IncomeAnalysisPage from "./IncomeAnalysisPage.jsx";

export default [
  { path: "/income-analysis", Component: IncomeAnalysisPage, navLabel: "소득 분석" },
];
