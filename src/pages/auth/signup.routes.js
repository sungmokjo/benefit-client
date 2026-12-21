// 소셜 가입 추가 정보(U05) 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import SocialSignupPage from "./SocialSignupPage.jsx";

export default [
  { path: "/register/social", Component: SocialSignupPage, navLabel: "소셜 가입" },
];
