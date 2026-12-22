// 소셜 로그인·가입 라우트예요. App.jsx가 *.routes.js 파일을 자동으로 모아요.
import { CALLBACK_PATH } from "../../auth/oauth.js";
import OAuthCallbackPage from "./OAuthCallbackPage.jsx";
import SocialSignupPage from "./SocialSignupPage.jsx";

export default [
  { path: "/register/social", Component: SocialSignupPage },
  { path: CALLBACK_PATH, Component: OAuthCallbackPage },
];
