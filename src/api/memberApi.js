import { apiRequest } from './client.js';

// 공통 함수 apiRequest에 로그인 토큰 처리를 더한 것입니다.
// 로그인했으면 토큰을 붙이고, 만료됐으면 다시 받아서 한 번 더 시도해요. 로그인이 필요 없는 API에도 쓸 수 있어요.
//   const { data } = await api.get('/me/account');

// accessToken은 메모리에만 두고, 새로고침하면 Refresh 쿠키로 다시 받아요.
let accessToken = null;
let onSessionExpired = () => {};

export function setAccessToken(token) {
  accessToken = token;
}

export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

function send(path, { headers, ...options } = {}) {
  return apiRequest(path, {
    ...options,
    headers: { ...(accessToken && { Authorization: `Bearer ${accessToken}` }), ...headers },
  });
}

// 토큰 재발급. Refresh 토큰은 한 번 쓰면 바뀌므로, 동시에 여러 번 부르지 않게 하나로 묶어요.
let refreshing = null;

export function refreshAccessToken() {
  if (!refreshing) {
    const run = async () => {
      accessToken = null;
      const { data } = await send('/auth/token/refresh', { method: 'POST' });
      accessToken = data.accessToken;
    };
    // 탭을 여러 개 열어도 한 탭씩 차례로 재발급해요.
    refreshing = (navigator.locks ? navigator.locks.request('hb-token-refresh', run) : run())
      .catch(error => {
        if (error.status === 401) onSessionExpired();
        throw error;
      })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}

// 토큰이 꼭 있어야 하는 API. 로그아웃도 토큰이 없으면 서버가 401로 거절해요.
function needsToken(path) {
  return path.startsWith('/me') || path === '/auth/logout';
}

async function request(path, options) {
  if (refreshing) await refreshing.catch(() => {});
  if (needsToken(path) && !accessToken) await refreshAccessToken();
  const hadToken = !!accessToken;
  try {
    return await send(path, options);
  } catch (error) {
    if (error.status !== 401 || !hadToken) throw error;
    await refreshAccessToken();
    return send(path, options);
  }
}

export const api = {
  // options: { query, signal }
  get: (path, options) => request(path, options),
  post: (path, body, headers) => request(path, { method: 'POST', body, headers }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body, headers) => request(path, { method: 'PATCH', body, headers }),
  delete: path => request(path, { method: 'DELETE' }),
  // 로그인·가입처럼 토큰 재발급을 거치면 안 되는 요청
  auth: (path, body) => send(path, { method: 'POST', body }),
};
