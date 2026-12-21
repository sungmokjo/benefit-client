import { Navigate, useLocation } from 'react-router-dom';

// Figma v7-5에서 이메일 회원가입(U03·U04)이 없어졌어요.
// 가입도 카카오·네이버 로그인으로 시작하므로 /register로 들어오면 로그인 화면(U02)으로 보냅니다.

export default function SignupPage() {
  const location = useLocation();
  return <Navigate to="/login" replace state={location.state} />;
}
