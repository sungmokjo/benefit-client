import { useSyncExternalStore } from 'react';
import {
  api,
  refreshAccessToken,
  setAccessToken,
  setSessionExpiredHandler,
  setSessionUserIdReader,
} from '../api/memberApi.js';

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
  // 뒤로 가기로 저장된 화면이 되살아나면 그동안의 계정 변경을 받지 못했을 수 있어요.
  const onPageShow = event => {
    if (!event.persisted) return;
    setAccessToken(null);
    fn();
  };
  window.addEventListener('pageshow', onPageShow);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('pageshow', onPageShow);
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

// 계정이 바뀐 뒤의 로그아웃에서, 로그아웃한 계정의 입력 초안만 지워요.
function removeSituationDraftOf(userId) {
  if (userId === null) return;
  if (readJson(window.sessionStorage, SITUATION_DRAFT_KEY)?.userId === userId) {
    window.sessionStorage.removeItem(SITUATION_DRAFT_KEY);
  }
}

setSessionExpiredHandler(clear);
setSessionUserIdReader(() => read()?.userId ?? null);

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

// 탈퇴를 마친 뒤, 이 브라우저에 남은 그 회원의 정보를 지웁니다. 서버의 로그인은 탈퇴할 때 이미 지워졌어요.
export function forgetMember(userId) {
  const nicknames = readJson(window.localStorage, NICKNAMES_KEY) || {};
  delete nicknames[userId];
  window.localStorage.setItem(NICKNAMES_KEY, JSON.stringify(nicknames));
  // 그 사이 다른 탭에서 다른 계정으로 로그인했으면 그 로그인은 남겨요.
  if (read()?.userId === userId) {
    clear();
  } else {
    setAccessToken(null);
    removeSituationDraftOf(userId);
  }
}

export async function logout() {
  const userId = read()?.userId ?? null;
  try {
    // 토큰이 만료됐으면 다시 받아서 로그아웃해요. 그래야 Refresh 쿠키까지 지워져요.
    await api.post('/auth/logout');
  } catch {
    // 서버에 닿지 못해도 이 브라우저에서는 로그아웃해요.
  }
  // 그 사이 다른 탭에서 다른 계정으로 로그인했으면, 그 로그인은 남기고 이 탭의 토큰만 버려요.
  const currentUserId = read()?.userId ?? null;
  if (currentUserId !== null && currentUserId !== userId) {
    setAccessToken(null);
    removeSituationDraftOf(userId);
    return;
  }
  clear();
}
