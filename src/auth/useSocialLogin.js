import { useNavigate } from 'react-router-dom';
import { findMember, login } from './session.js';

// 카카오·네이버 버튼을 눌렀을 때 하는 일 (로그인 화면 U02, 로그인 필요 화면 E05에서 같이 씀)
// 처음 온 사람은 추가 정보(U05)로, 이미 가입한 사람은 바로 로그인해서 보던 화면(from)으로 보냅니다.
// 소셜 로그인(OAuth) 연동 전이라, 이 브라우저에서 가입을 마쳤는지로 구분합니다(임시).
export default function useSocialLogin(from = '/') {
  const navigate = useNavigate();
  return provider => {
    const member = findMember(provider);
    if (!member) {
      navigate(`/register/social?provider=${provider}`);
      return;
    }
    login(member);
    navigate(from, { replace: true });
  };
}
