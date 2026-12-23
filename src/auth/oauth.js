import randomId from '../api/randomId.js';

// 카카오·네이버 로그인 창으로 보내고, 돌아왔을 때 필요한 값을 잠시 기억해 둡니다.

const PENDING_KEY = 'hb-oauth';
const SIGNUP_KEY = 'hb-signup';

const providers = {
  kakao: {
    url: 'https://kauth.kakao.com/oauth/authorize', clientId: import.meta.env.VITE_KAKAO_CLIENT_ID,
    reauthQuery: { prompt: 'login' },
  },
  naver: {
    url: 'https://nid.naver.com/oauth2.0/authorize', clientId: import.meta.env.VITE_NAVER_CLIENT_ID,
    reauthQuery: { auth_type: 'reauthenticate' },
  },
};

export const CALLBACK_PATH = '/oauth/callback';

// 카카오·네이버 개발자센터에 등록한 주소와 똑같아야 해요.
function redirectUri() {
  return import.meta.env.VITE_OAUTH_REDIRECT_URI || window.location.origin + CALLBACK_PATH;
}

function save(key, value) {
  window.sessionStorage.setItem(key, JSON.stringify(value));
}

function load(key) {
  try {
    return JSON.parse(window.sessionStorage.getItem(key));
  } catch {
    return null;
  }
}

function openSocialLogin(provider, values, extraQuery) {
  const { url, clientId } = providers[provider];
  if (!clientId) return false;
  const pending = { provider, ...values, state: randomId(), redirectUri: redirectUri() };
  save(PENDING_KEY, pending);
  const query = new URLSearchParams({
    response_type: 'code', client_id: clientId, redirect_uri: pending.redirectUri, state: pending.state, ...extraQuery,
  });
  window.location.assign(`${url}?${query}`);
  return true;
}

// 로그인 창으로 이동합니다. 클라이언트 ID가 설정되지 않았으면 false를 돌려줘요.
export function startSocialLogin(provider, from) {
  return openSocialLogin(provider, { from });
}

// 탈퇴처럼 되돌릴 수 없는 일을 하기 전에, 가입한 소셜로 한 번 더 로그인하게 합니다. 설정이 없으면 false예요.
// 로그인은 바뀌지 않고 from 화면으로 돌아와요. 그 화면은 location.state.reauth로 결과를 받아요.
//   성공: { authorizationCode, redirectUri, state, data }  → POST /auth/reauthenticate에 보내요
//   취소: { error, data }
// data: 돌아온 뒤에도 필요한 값(작성하던 내용 등). userId를 넣어 두고, 돌아왔을 때 계정이 다르면 결과를 버려 주세요.
// 한계: 카카오톡 인앱 브라우저에서는 prompt=login이 동작하지 않아 로그인 창 없이 돌아올 수 있어요.
//       서버도 같은 소셜 계정인지만 보고, 방금 다시 로그인했는지는 확인하지 않아요.
export function startReauth(provider, from, data) {
  return openSocialLogin(provider, { from, isReauth: true, data }, providers[provider].reauthQuery);
}

// 로그인 창에서 돌아왔을 때 한 번만 꺼내 씁니다. state가 다르면 우리가 시작한 로그인이 아니라서 null이에요.
export function takePendingLogin(state) {
  const pending = load(PENDING_KEY);
  window.sessionStorage.removeItem(PENDING_KEY);
  return pending && pending.state === state ? pending : null;
}

// 처음 온 사람이 추가 정보(U05)를 입력하는 동안 가입용 토큰을 기억합니다. { signupToken, provider, emailProvided, from }
export const pendingSignup = {
  save: value => save(SIGNUP_KEY, value),
  load: () => load(SIGNUP_KEY),
  clear: () => window.sessionStorage.removeItem(SIGNUP_KEY),
};

// 로그인·가입을 마친 뒤 갈 화면. 약관 동의와 상황 입력이 남았으면 그쪽을 먼저 보여 줘요.
export function nextPath({ onboardingStatus, reconsentRequired, from = '/' }) {
  if (onboardingStatus === 'CONSENT_REQUIRED' || reconsentRequired) return '/signup/terms';
  if (onboardingStatus === 'IN_PROGRESS' && from === '/') return '/situation';
  return from;
}
