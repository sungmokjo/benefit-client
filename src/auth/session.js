import { useSyncExternalStore } from 'react';
import { api, refreshAccessToken, setAccessToken, setSessionExpiredHandler } from '../api/memberApi.js';

// 로그인 상태를 관리합니다.
// 화면에 보여 줄 사용자 정보만 localStorage에 두고, 토큰은 저장하지 않아요(accessToken은 메모리, Refresh 토큰은 쿠키).

const KEY = 'hb-session';
const NICKNAMES_KEY = 'hb-nicknames';
const SITUATION_DRAFT_KEY = 'hyetaek-situation-draft-v2';
const listeners = new Set();

let cachedRaw;
let cachedUser = null;

function readJson(storage, key) {
  try {
    return JSON.parse(storage.getItem(key));
  } catch {
    return null;
  }
}

function read() {
  let raw;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    const user = readJson(window.localStorage, KEY);
    cachedUser = user?.userId ? user : null; // userId가 없으면 API 연동 전에 저장된 임시 로그인이에요.
  }
  return cachedUser;
}

function subscribe(fn) {
  listeners.add(fn);
  // 다른 탭에서 로그인·로그아웃해도 화면이 같이 바뀌도록 합니다.
  // 계정이 바뀌었을 수 있으니 이 탭에 있던 토큰은 버리고, 필요할 때 새 계정의 쿠키로 다시 받아요.
  const onStorage = event => {
    if (event.key !== KEY) return;
    setAccessToken(null);
    fn();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
}

function setUser(user) {
  if (user) window.localStorage.setItem(KEY, JSON.stringify(user));
  else window.localStorage.removeItem(KEY);
  listeners.forEach(fn => fn());
}

function clear() {
  setAccessToken(null);
  window.sessionStorage.removeItem(SITUATION_DRAFT_KEY); // 다음 사람에게 입력 내용이 보이지 않게 지워요.
  setUser(null);
}

setSessionExpiredHandler(clear);

// 현재 로그인한 사용자(없으면 null)를 돌려주는 훅. { userId, name, email, provider, role }
export function useUser() {
  return useSyncExternalStore(subscribe, read, () => null);
}

// 로그인·가입 응답으로 받은 토큰을 쓰기 시작하고, 계정 정보를 불러옵니다.
// nickname: 가입 화면에서 받은 닉네임. 서버에 저장하는 API가 아직 없어서 이 브라우저에만 기억해요.
export async function signIn(token, nickname) {
  setAccessToken(token);
  try {
    const { data } = await api.get('/me/account');
    const nicknames = readJson(window.localStorage, NICKNAMES_KEY) || {};
    if (nickname) {
      nicknames[data.userId] = nickname;
      window.localStorage.setItem(NICKNAMES_KEY, JSON.stringify(nicknames));
    }
    setUser({
      userId: data.userId,
      name: nicknames[data.userId] || data.name || '회원',
      email: data.email,
      provider: data.provider?.toLowerCase(),
      role: data.role,
    });
  } catch (error) {
    setAccessToken(null);
    throw error;
  }
}

// 새로고침했을 때 Refresh 쿠키로 로그인을 이어 갑니다. 만료됐으면 로그아웃 상태로 바뀌어요.
export function restoreSession() {
  if (read()) refreshAccessToken().catch(() => {});
}

export async function logout() {
  try {
    // 토큰이 만료됐으면 다시 받아서 로그아웃해요. 그래야 Refresh 쿠키까지 지워져요.
    await api.post('/auth/logout');
  } catch {
    // 서버에 닿지 못해도 이 브라우저에서는 로그아웃해요.
  }
  clear();
}
