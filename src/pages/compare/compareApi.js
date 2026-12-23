// 혜택 비교에서 쓰는 API 호출과, 서버 응답을 화면용 값으로 바꾸는 함수들
import { api } from '../../api/memberApi.js';

const PAGE_SIZE = 50;
const MAX_PAGES = 20;

const itemLabels = {
  AMOUNT: '지원 금액',
  SUPPORT_PERIOD: '지원 기간',
  ELIGIBILITY: '지원 자격',
  INCOME_CONDITION: '소득 기준',
  APPLY_PERIOD: '신청 기간',
  DOCUMENTS: '필요 서류',
  DUPLICATE: '중복 수혜',
  APPLY_METHOD: '신청 방법',
};

const CELL_RESULTS = ['PASS', 'UNKNOWN', 'FAIL'];

const asText = value => (typeof value === 'string' ? value.trim() : '');
const asId = value => (value === null || value === undefined || value === '' ? null : String(value));
const policyIdOf = policy => asId(policy?.policyId ?? policy?.id);

// 서버가 준 주소라도 javascript: 같은 주소가 링크가 되지 않게 http·https만 통과시킵니다.
// 'https://gov.kr@evil.example'처럼 @ 앞에 다른 주소를 적어 속이는 링크도 막습니다.
export function toSafeUrl(value) {
  try {
    const url = new URL(value);
    if (url.username || url.password) return null;
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

// 관심 정책은 끝 페이지까지 받아요. 한 페이지라도 실패하면 오류예요. 순서는 마이페이지와 같은 마감순이에요.
export async function fetchFavorites(_, signal) {
  const byId = new Map();
  for (let page = 0; page < MAX_PAGES; page += 1) {
    signal.throwIfAborted();
    const { data, meta } = await api.get('/me/favorites', { query: { sort: 'DEADLINE', page, size: PAGE_SIZE }, signal });
    if (!Array.isArray(data?.items)) throw new Error('INVALID_FAVORITES');
    data.items.forEach(card => {
      const id = policyIdOf(card);
      if (id !== null && !byId.has(id)) byId.set(id, { ...card, id });
    });
    if (page + 1 >= (meta?.totalPages ?? 0)) break;
  }
  return [...byId.values()];
}

// 값에 policyId가 있으면 그 값으로 열을 맞추고, 없으면 policies와 같은 순서로 봐요. 맞출 수 없으면 null
function alignValues(values, columnIds) {
  if (!Array.isArray(values) || values.length !== columnIds.length) return null;
  const valueIds = values.map(value => asId(value?.policyId));
  if (valueIds.every(id => id === null)) return values;
  const byId = new Map(values.map((value, i) => [valueIds[i], value]));
  return columnIds.every(id => byId.has(id)) ? columnIds.map(id => byId.get(id)) : null;
}

// 고른 정책과 열이 정확히 맞을 때만 표를 만들어요. 아니면 다른 정책의 값이 보일 수 있어 null을 돌려줘요.
export function toTable(data, selectedIds) {
  if (!Array.isArray(data?.policies) || !Array.isArray(data.rows) || data.rows.length === 0) return null;
  const columnIds = data.policies.map(policyIdOf);
  const isSameSet = columnIds.length === selectedIds.length
    && new Set(columnIds).size === columnIds.length
    && columnIds.every(id => selectedIds.includes(id));
  if (!isSameSet) return null;

  const rows = [];
  for (const row of data.rows) {
    const values = alignValues(row?.values, columnIds);
    if (!values) return null;
    rows.push({
      item: String(row.item),
      label: Object.hasOwn(itemLabels, row.item) ? itemLabels[row.item] : '기타',
      cells: values.map(value => ({
        text: asText(value?.text) || '정보 없음',
        highlight: value?.highlight === true,
        result: CELL_RESULTS.includes(value?.result) ? value.result : null,
      })),
    });
  }
  return { columnIds, rows };
}

export function toSentences(list) {
  if (!Array.isArray(list)) return [];
  return list.map(entry => asText(entry) || asText(entry?.message) || asText(entry?.text)).filter(Boolean);
}

export async function fetchComparison(policyIds, signal) {
  const { data } = await api.get('/me/comparisons', { query: { policyIds }, signal });
  return data;
}

// relationType·relationStatus는 값 목록이 정해지지 않아 번역하지 않고, 서버가 준 문장과 근거만 보여 줘요.
export function toDuplicates(data, favorites) {
  if (!Array.isArray(data?.pairs) || !Array.isArray(data.warnings)) throw new Error('INVALID_ANALYSIS');
  const names = new Map(favorites.map(card => [card.id, asText(card.name)]));
  (Array.isArray(data.targets) ? data.targets : []).forEach(target => {
    const name = asText(target?.name);
    if (name) names.set(policyIdOf(target), name);
  });
  const nameOf = policy => {
    const isObject = typeof policy === 'object' && policy !== null;
    return (isObject && asText(policy.name))
      || names.get(isObject ? policyIdOf(policy) : asId(policy))
      || '이름을 확인하지 못한 정책';
  };
  const namesOf = entry => `${nameOf(entry?.policyA)} · ${nameOf(entry?.policyB)}`;

  return {
    warnings: data.warnings.map(warning => ({
      names: namesOf(warning),
      message: asText(warning?.message) || '함께 받을 수 있는지 확인이 필요해요.',
    })),
    pairs: data.pairs.map(pair => ({
      names: namesOf(pair),
      message: asText(pair?.message),
      condition: asText(pair?.condition),
      excerpt: asText(pair?.evidenceExcerpt),
      date: asText(pair?.evidenceDate),
      url: toSafeUrl(pair?.evidenceUrl),
    })),
  };
}

export async function fetchDuplicates(policyIds, signal) {
  const { data } = await api.get('/me/duplicate-analysis', { query: { policyIds }, signal });
  return data;
}
