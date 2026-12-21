import { useNavigate } from 'react-router-dom';

// 이전 화면으로 돌아가는 훅. 주소를 바로 입력해 들어와 뒤로 갈 곳이 없으면 홈으로 보냅니다.
export default function useGoBack() {
  const navigate = useNavigate();
  return () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'));
}
