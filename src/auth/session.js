import { useSyncExternalStore } from 'react';

// 로그인 상태를 브라우저(localStorage)에 임시로 저장합니다.
// 로그인·회원가입 API가 생기면 login()/logout() 안에서 서버를 부르고,
// 받은 사용자 정보를 저장하도록 바꾸면 됩니다. 화면 쪽 코드는 그대로 둬도 돼요.

const KEY = 'hb-session';
const SIGNUP_KEY = 'hb-signup-draft';
const listeners = new Set();

let cachedRaw;
let cachedUser = null;

function read() {
  let raw = null;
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

// user: { email, name, provider? }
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

// 가입 중인 정보(이메일·생년월 등)는 단계를 넘어가는 동안만 sessionStorage에 둡니다.
export function saveSignupDraft(draft) {
  window.sessionStorage.setItem(SIGNUP_KEY, JSON.stringify(draft));
}

export function readSignupDraft() {
  try {
    return JSON.parse(window.sessionStorage.getItem(SIGNUP_KEY)) || null;
  } catch {
    return null;
  }
}

export function clearSignupDraft() {
  window.sessionStorage.removeItem(SIGNUP_KEY);
}

// 이메일 앞부분을 화면에 보일 이름으로 씁니다. (서버가 이름을 주면 그걸 쓰세요)
export function nameFromEmail(email = '') {
  return email.split('@')[0] || '회원';
}
