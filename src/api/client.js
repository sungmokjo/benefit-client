// 값이 비어 있어도 API를 쓰지 않는 화면은 떠야 해서, 검사는 호출할 때 합니다.
const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

const DEFAULT_ERROR_MESSAGE = '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.';

// status가 0이면 서버 응답을 받기 전에 실패한 오류입니다.
export class ApiError extends Error {
  constructor(message, { status = 0, code, fieldErrors, traceId, cause } = {}) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors ?? [];
    this.traceId = traceId ?? null;
  }
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// BASE_URL이 '/api/v1' 같은 상대 경로일 수 있어 new URL()을 쓰지 않습니다.
function buildUrl(path, query) {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([key, value]) => {
    const values = Array.isArray(value) ? value : [value];
    values.forEach(entry => {
      if (entry !== undefined && entry !== null) params.append(key, entry);
    });
  });
  const search = params.toString();
  return `${BASE_URL}${path}${search ? `?${search}` : ''}`;
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function toHttpError(status, payload) {
  const serverError = payload?.error;
  if (!isPlainObject(serverError)) {
    // 프록시가 보낸 HTML 등이 화면에 노출되지 않도록 원문을 담지 않습니다.
    return new ApiError(DEFAULT_ERROR_MESSAGE, { status, code: 'HTTP_ERROR' });
  }
  return new ApiError(serverError.message || DEFAULT_ERROR_MESSAGE, {
    status,
    code: serverError.code || 'HTTP_ERROR',
    fieldErrors: serverError.fieldErrors,
    traceId: payload.traceId,
  });
}

// 백엔드 API를 호출해 { data, meta }를 돌려주고, 실패하면 ApiError를 던집니다. path는 '/'로 시작합니다.
// body가 FormData(파일 업로드)면 그대로 보내고, 그 밖에는 JSON으로 보냅니다.
export async function apiRequest(path, { method = 'GET', query, body, headers, signal } = {}) {
  if (!BASE_URL) {
    throw new ApiError('VITE_API_BASE_URL이 비어 있어요. .env.local을 확인해 주세요.', {
      code: 'CONFIG_ERROR',
    });
  }

  const url = buildUrl(path, query);
  const requestHeaders = new Headers(headers);
  requestHeaders.set('Accept', 'application/json');

  // 직렬화 실패는 코드 오류라서 아래 네트워크 오류 처리에 섞이지 않게 밖에서 합니다.
  let requestBody;
  if (body instanceof FormData) {
    // boundary가 붙은 Content-Type은 브라우저가 정하므로 직접 설정하지 않습니다.
    requestBody = body;
  } else if (body !== undefined) {
    requestBody = JSON.stringify(body);
    requestHeaders.set('Content-Type', 'application/json');
  }

  let response;
  let text;
  try {
    response = await fetch(url, { method, headers: requestHeaders, body: requestBody, signal });
    text = await response.text();
  } catch (error) {
    // 취소는 실패가 아니므로 호출한 쪽에서 구분할 수 있게 그대로 던집니다.
    if (signal?.aborted) throw error;
    throw new ApiError('서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.', {
      code: 'NETWORK_ERROR',
      cause: error,
    });
  }

  // 본문 없는 200 응답이 있어 상태 코드나 Content-Type이 아니라 실제 본문으로 판단합니다.
  const isEmpty = text.trim() === '';
  const payload = isEmpty ? undefined : parseJson(text);

  if (!response.ok) throw toHttpError(response.status, payload);
  if (isEmpty) return { data: null, meta: null };
  if (!isPlainObject(payload)) {
    throw new ApiError('서버 응답을 읽지 못했어요. 잠시 후 다시 시도해 주세요.', {
      status: response.status,
      code: 'INVALID_RESPONSE',
    });
  }
  return { data: payload.data ?? null, meta: payload.meta ?? null };
}
