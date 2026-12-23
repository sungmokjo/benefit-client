import { ApiError, apiRequest } from './client.js';

// 공통 함수 apiRequest에 로그인 토큰 처리를 더한 것입니다.
// 로그인했으면 토큰을 붙이고, 만료됐으면 다시 받아서 한 번 더 시도해요. 로그인이 필요 없는 API에도 쓸 수 있어요.
//   const { data } = await api.get('/me/account');
// 요청을 시작한 계정과 지금 계정이 다르면(다른 탭에서 바뀐 경우) 새 계정의 토큰으로 보내지 않아요.

// accessToken은 메모리에만 두고, 새로고침하면 Refresh 쿠키로 다시 받아요.
let accessToken = null;
// 토큰 주인의 userId. 로그인·가입으로 막 받은 토큰은 /me/account를 부르기 전까지 null(모름)이에요.
let tokenUserId = null;
// 로그인 토큰이 새로 설정될 때마다 올라가요. 그보다 먼저 시작한 재발급이 새 토큰을 덮지 않게 해요.
let loginGeneration = 0;
let onSessionExpired = () => {};
let readSessionUserId = () => null;

export function setAccessToken(token) {
  accessToken = token;
  tokenUserId = null;
  if (token) loginGeneration += 1;
}

export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

export function setSessionUserIdReader(reader) {
  readSessionUserId = reader;
}

function accountChangedError() {
  // 로그인이 만료된 경우만 401이에요. 계정이 바뀐 경우는 화면이 '로그인 필요'로 안내하지 않게 409로 나눠요.
  const isSignedOut = readSessionUserId() === null;
  const message = isSignedOut
    ? '로그인이 만료됐어요. 다시 로그인해 주세요.'
    : '로그인한 계정이 바뀌어 요청을 보내지 않았어요. 화면을 새로고침한 뒤 다시 시도해 주세요.';
  return new ApiError(message, { status: isSignedOut ? 401 : 409, code: 'ACCOUNT_CHANGED' });
}

// /me/account 응답에서 계정을 확인하지 못하면 로그아웃하지 않고 실패로 알려요.
function accountUserId(response) {
  const userId = response.data?.userId;
  if (!userId) {
    throw new ApiError('계정 정보를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.', { code: 'INVALID_RESPONSE' });
  }
  return userId;
}

// 여러 요청을 이어서 보내는 작업에서 써요. 시작할 때 계정을 잡아 두고, 돌려준 함수는 계정이 바뀌었으면 던져요.
export function pinAccount() {
  const owner = readSessionUserId();
  return () => {
    if (readSessionUserId() !== owner) throw accountChangedError();
  };
}

function send(path, { headers, ...options } = {}, withToken = true) {
  return apiRequest(path, {
    ...options,
    headers: { ...(withToken && accessToken && { Authorization: `Bearer ${accessToken}` }), ...headers },
  });
}

// 토큰 재발급. Refresh 토큰은 한 번 쓰면 바뀌므로, 동시에 여러 번 부르지 않게 하나로 묶어요.
let refreshing = null;

export function refreshAccessToken() {
  if (!refreshing) {
    const generation = loginGeneration;
    let owner = null;
    const run = async () => {
      // 그 사이에 새로 로그인했으면 그 토큰을 그대로 둬요.
      if (generation !== loginGeneration) return;
      owner = readSessionUserId();
      if (owner === null) throw accountChangedError();
      accessToken = null;
      tokenUserId = null;
      const { data } = await send('/auth/token/refresh', { method: 'POST' });
      // Refresh 쿠키는 다른 탭의 계정일 수 있어서, 누구의 토큰인지 확인하고 써요.
      // api.get은 지금 이 재발급이 끝나기를 기다리므로 send로 직접 불러요.
      const account = await send('/me/account', { headers: { Authorization: `Bearer ${data.accessToken}` } });
      if (generation !== loginGeneration) return;
      if (readSessionUserId() !== owner) throw accountChangedError();
      if (accountUserId(account) !== owner) {
        // 화면 계정과 쿠키 계정이 어긋났어요. 서버 로그아웃 없이 이 브라우저의 로그인만 정리해요.
        const error = accountChangedError();
        onSessionExpired();
        throw error;
      }
      accessToken = data.accessToken;
      tokenUserId = owner;
    };
    // 탭을 여러 개 열어도 한 탭씩 차례로 재발급해요.
    refreshing = (navigator.locks ? navigator.locks.request('hb-token-refresh', run) : run())
      .catch(error => {
        const sameLogin = generation === loginGeneration && readSessionUserId() === owner;
        if (error.status === 401 && error.code !== 'ACCOUNT_CHANGED' && sameLogin) onSessionExpired();
        throw error;
      })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}

// 토큰이 꼭 있어야 하는 API. 로그아웃과 본인 확인도 토큰이 없으면 서버가 401로 거절해요.
function needsToken(path) {
  return path.startsWith('/me') || path === '/auth/logout' || path === '/auth/reauthenticate';
}

// 본인 확인(재인증) 실패도 401이지만 로그인이 만료된 것은 아니라서, 토큰을 다시 받아 재시도하지 않아요.
const REAUTH_ERRORS = ['REAUTH_FAILED', 'REAUTH_REQUIRED'];

async function request(path, options = {}) {
  // 첫 await 전에 잡아야, 기다리는 동안 바뀐 계정을 알 수 있어요.
  const owner = readSessionUserId();
  const isWrite = (options.method ?? 'GET') !== 'GET';
  // 쓰기와 내 정보 요청은 시작한 계정으로만 보내요. 그 밖의 조회는 계정이 바뀌면 토큰 없이 보내요.
  const ownerOnly = isWrite || needsToken(path);
  const accountChanged = () => readSessionUserId() !== owner;
  const stopIfChanged = () => {
    if (ownerOnly && accountChanged()) throw accountChangedError();
  };

  if (refreshing) await refreshing.catch(() => {});
  stopIfChanged();

  if (!accountChanged() && accessToken && tokenUserId !== null && tokenUserId !== owner) {
    accessToken = null;
    tokenUserId = null;
    if (isWrite) throw accountChangedError();
  }

  if (needsToken(path) && !accessToken) {
    if (owner === null) throw new ApiError('로그인이 필요해요.', { status: 401, code: 'LOGIN_REQUIRED' });
    await refreshAccessToken();
    stopIfChanged();
  }

  // 주인을 모르는 로그인 토큰(로그인 진행 중)으로는 기존 계정의 쓰기를 보내지 않아요.
  if (isWrite && owner !== null && accessToken && tokenUserId === null) throw accountChangedError();

  const usedToken = accountChanged() ? null : accessToken;
  try {
    const response = await send(path, options, !!usedToken);
    // session.js의 signIn은 '/me/account' 경로에 의존해요. 여기서 로그인 토큰의 주인을 붙입니다.
    if (path === '/me/account' && !isWrite) {
      const userId = accountUserId(response);
      if (usedToken && usedToken === accessToken) tokenUserId = userId;
    }
    return response;
  } catch (error) {
    if (error.status !== 401 || REAUTH_ERRORS.includes(error.code) || !usedToken || owner === null) throw error;
  }

  stopIfChanged();
  await refreshAccessToken().catch(error => {
    if (ownerOnly || error.code !== 'ACCOUNT_CHANGED') throw error;
  });
  stopIfChanged();
  if (isWrite && tokenUserId !== owner) throw accountChangedError();
  return send(path, options, !accountChanged());
}

export const api = {
  // options: { query, signal }
  get: (path, options) => request(path, options),
  post: (path, body, headers) => request(path, { method: 'POST', body, headers }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body, headers) => request(path, { method: 'PATCH', body, headers }),
  delete: (path, body, headers) => request(path, { method: 'DELETE', body, headers }),
  // 로그인·가입처럼 토큰 재발급을 거치면 안 되는 요청
  auth: (path, body) => send(path, { method: 'POST', body }),
};
