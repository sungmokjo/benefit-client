// 약관 문서 API(/legal-documents) 응답을 화면에서 쓸 값으로 읽는 함수입니다.
// 명세에 응답 필드가 없어서, 읽을 수 있는 값만 쓰고 나머지는 비워 둡니다.

// client.js와 같은 기준으로, API 주소가 있는 배포인지 확인해요.
export const isApiMode = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '') !== '';

export const termsPath = '/legal-documents/TERMS';

export function termsVersionPath(version) {
  return `${termsPath}?version=${encodeURIComponent(version)}`;
}

// 문자열·숫자만 버전으로 인정해요.
export function readVersion(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) return String(raw);
  if (typeof raw === 'string' && raw.trim()) return raw.trim();
  return null;
}

export function readContent(payload) {
  const content = payload?.content;
  return typeof content === 'string' && content.trim() ? content : null;
}

// 시행일을 'YYYY.MM.DD'로 보여 줘요. 날짜로 읽을 수 없으면 null.
export function readEffectiveDate(payload) {
  const raw = payload?.effectiveDate ?? payload?.effectiveAt ?? payload?.effectiveFrom;
  if (typeof raw !== 'string') return null;
  const match = raw.match(/^(\d{4})[-.](\d{2})[-.](\d{2})(T.*)?$/);
  if (!match) return null;
  const [, year, month, day, time] = match;
  // 시간대가 붙은 시각은 한국 날짜로 바꿔야 하루가 밀리지 않아요.
  if (time && /(Z|[+-]\d{2}:?\d{2})$/.test(time)) {
    const instant = new Date(raw);
    if (Number.isNaN(instant.getTime())) return null;
    // en-CA는 YYYY-MM-DD 형식이에요.
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(instant).replaceAll('-', '.');
  }
  return `${year}.${month}.${day}`;
}

// 버전 목록. 순서는 서버가 준 그대로 두고, 버전을 읽을 수 없는 항목과 중복은 뺍니다.
export function readVersionList(payload) {
  const rows = [payload, payload?.items, payload?.versions].find(Array.isArray) ?? [];
  const found = new Map();
  rows.forEach(row => {
    const isObject = typeof row === 'object' && row !== null;
    const version = readVersion(isObject ? row.version : row);
    if (version && !found.has(version)) {
      found.set(version, {
        version,
        effective: isObject ? readEffectiveDate(row) : null,
        upcoming: isObject && row.upcoming === true,
      });
    }
  });
  return [...found.values()];
}

// 공개 약관 목록(/terms)에서 이용약관의 현재 버전을 읽어요.
export function readListedTermsVersion(payload) {
  const items = Array.isArray(payload?.items) ? payload.items : [];
  return readVersion(items.find(item => item?.type === 'TERMS')?.version);
}
