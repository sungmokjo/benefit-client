import { useState } from 'react';
import { startSocialLogin } from './oauth.js';

// 카카오·네이버 버튼을 눌렀을 때 하는 일 (로그인, 회원가입, 로그인 필요 화면 E05에서 같이 씀)
// from: 로그인한 뒤 돌아갈 주소
const names = { kakao: '카카오', naver: '네이버' };

export default function useSocialLogin(from = '/') {
  const [error, setError] = useState('');

  function start(provider) {
    if (startSocialLogin(provider, from)) return;
    console.warn(`VITE_${provider.toUpperCase()}_CLIENT_ID가 비어 있어요. .env.example을 보고 .env.local에 넣어 주세요.`);
    setError(`${names[provider]} 로그인을 아직 준비하고 있어요.`);
  }

  return { start, error };
}
