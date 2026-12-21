import { useSyncExternalStore } from 'react';

// 로그인 상태를 브라우저(localStorage)에 임시로 저장합니다.
// 로그인·회원가입 API가 생기면 login()/logout() 안에서 서버를 부르고,
// 받은 사용자 정보를 저장하도록 바꾸면 됩니다. 화면 쪽 코드는 그대로 둬도 돼요.

const KEY = 'hb-session';
const MEMBERS_KEY = 'hb-members';
const listeners = new Set();

let cachedRaw;
let cachedUser = null;

function read() {
  let raw;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedUser = raw ? JSON.parse(raw) : null;
    } catch {
      cachedUser = null;
    }
  }
  return cachedUser;
}

function emit() {
  listeners.forEach(fn => fn());
}

function subscribe(fn) {
  listeners.add(fn);
  // 다른 탭에서 로그인·로그아웃해도 화면이 같이 바뀌도록 합니다.
  const onStorage = event => { if (event.key === KEY) fn(); };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
}

export function getUser() {
  return read();
}

// user: { email, name, provider }
export function login(user) {
  window.localStorage.setItem(KEY, JSON.stringify(user));
  emit();
}

export function logout() {
  window.localStorage.removeItem(KEY);
  emit();
}

// 현재 로그인한 사용자(없으면 null)를 돌려주는 훅
export function useUser() {
  return useSyncExternalStore(subscribe, read, () => null);
}

// 가입을 마친 소셜 계정을 기억해 두고, 다음에는 추가 정보 없이 바로 로그인시킵니다.
// 가입 여부는 원래 서버가 알려 줘야 해요. 소셜 로그인 API가 생기면 이 두 함수는 지우세요(임시).
function readMembers() {
  try {
    return JSON.parse(window.localStorage.getItem(MEMBERS_KEY)) || {};
  } catch {
    return {};
  }
}

export function findMember(provider) {
  return readMembers()[provider] || null;
}

export function saveMember(user) {
  window.localStorage.setItem(MEMBERS_KEY, JSON.stringify({ ...readMembers(), [user.provider]: user }));
}
