import { apiRequest } from '../../api/client.js';
import { api, pinAccount } from '../../api/memberApi.js';
import { MEDIAN_INCOME, MEDIAN_INCOME_HALF } from './mockData.js';

export const isApiConfigured = !!(import.meta.env.VITE_API_BASE_URL ?? '').trim();

export const STATUS_LABEL = { ok: '충족', check: '추가 정보 확인 필요', no: '미충족', none: '판정 전' };

// 서버가 한 번에 비교하는 정책 수
export const COMPARE_LIMIT = 20;

// 임시 계산용 구간. 서버의 분류(반올림 전 비율 기준)와 같은 이름을 씁니다.
const PLACEHOLDER_BRACKETS = [
  { max: 50, label: '0~50%' },
  { max: 75, label: '51~75%' },
  { max: 100, label: '76~100%' },
  { max: 200, label: '101~200%' },
  { max: Infinity, label: '200% 초과' },
];

export function ratioOf(income, medianIncome) {
  return (income / medianIncome) * 100;
}

// 고시표의 50% 금액은 단순 반올림과 1원씩 다른 칸이 있어, 100% 금액이 고시값과 같을 때만 고시표 값을 씁니다.
export function halfIncomeOf(year, householdSize, medianIncome) {
  const index = householdSize - 1;
  const noticed = MEDIAN_INCOME_HALF[year]?.[index];
  return noticed && MEDIAN_INCOME[year]?.[index] === medianIncome ? noticed : medianIncome / 2;
}

// API 주소가 없는 배포에서만 임시 값을 씁니다. 다른 오류까지 임시 값으로 가리면 장애를 알 수 없습니다.
function isApiNotConfigured(error) {
  return error.code === 'CONFIG_ERROR';
}

function placeholderYears() {
  return Object.entries(MEDIAN_INCOME).map(([year, amounts]) => ({
    year: Number(year),
    rows: amounts.map((amount, index) => ({ householdSize: index + 1, amount })),
  }));
}

function placeholderResult({ size, min, max, year }) {
  const median = MEDIAN_INCOME[year][size - 1];
  const roundedRatio = (income) => Math.round(ratioOf(income, median) * 10) / 10;
  const bracketOf = (ratio) => PLACEHOLDER_BRACKETS.find(b => ratio <= b.max).label;
  const minLabel = bracketOf(ratioOf(min, median));
  const maxLabel = bracketOf(max === null ? Infinity : ratioOf(max, median));
  return {
    ratioMin: roundedRatio(min),
    ratioMax: max === null ? null : roundedRatio(max),
    bracketLabel: minLabel === maxLabel ? minLabel : null,
  };
}

async function fetchYears(signal) {
  const thisYear = new Date().getFullYear();
  // 다음 해 기준은 고시된 뒤에만 응답에 들어 있어, 앞뒤 해를 함께 묻고 있는 연도만 씁니다.
  const years = [thisYear - 1, thisYear, thisYear + 1].join(',');
  try {
    const { data } = await apiRequest('/reference-values/median-income', { query: { years }, signal });
    return data.years;
  } catch (error) {
    if (isApiNotConfigured(error)) return placeholderYears();
    throw error;
  }
}

// 최신 연도부터 최대 2개의 기준중위소득과, 그 연도에 모두 있는 가구원 수를 돌려줍니다.
export async function loadMedianIncome(signal) {
  const years = (await fetchYears(signal))
    .map(({ year, rows }) => ({ year, amounts: new Map(rows.map(r => [r.householdSize, r.amount])) }))
    .sort((a, b) => b.year - a.year)
    .slice(0, 2);
  const sizes = years.length === 0
    ? []
    : [...years[0].amounts.keys()].filter(n => years.every(y => y.amounts.has(n))).sort((a, b) => a - b);
  if (sizes.length === 0) throw new Error('쓸 수 있는 기준중위소득이 없습니다.');
  return { years, sizes };
}

// 선택한 연도의 기준중위소득 대비 비율을 서버에서 계산합니다. 소득은 주소에 남지 않도록 본문으로만 보냅니다.
// 직접 입력은 min === max, 상한 없는 구간은 max === null이고, 결과의 ratioMin·ratioMax도 같은 규칙을 따릅니다.
export async function calculateRatio({ size, min, max, year }, signal) {
  // 서버의 RANGE는 max가 필수라서, 상한 없는 구간은 하한 금액을 AMOUNT로 보냅니다.
  const isClosedRange = max !== null && max !== min;
  try {
    const { data } = await apiRequest('/income/ratio', {
      method: 'POST',
      body: {
        householdSize: size,
        monthlyIncome: isClosedRange ? { mode: 'RANGE', min, max } : { mode: 'AMOUNT', amount: min },
        year,
      },
      signal,
    });
    const matched = data.results.find(r => r.year === year);
    const ratioMin = isClosedRange ? matched?.ratioMin : matched?.ratio;
    const ratioMax = isClosedRange ? matched?.ratioMax : matched?.ratio;
    if (typeof ratioMin !== 'number' || typeof ratioMax !== 'number') {
      throw new Error('선택한 연도의 계산 결과가 없습니다.');
    }
    if (max === null) {
      // 하한의 구간은 마지막 구간(200% 초과)일 때만 전체 구간에도 맞습니다.
      return { ratioMin, ratioMax: null, bracketLabel: ratioMin > 200 ? matched.jaBracketLabel : null };
    }
    return { ratioMin, ratioMax, bracketLabel: matched.jaBracketLabel ?? null };
  } catch (error) {
    if (isApiNotConfigured(error)) return placeholderResult({ size, min, max, year });
    throw error;
  }
}

// 지금 볼 수 있는 관심 정책 번호를 비교 한도보다 하나 많을 때까지만 모읍니다(넘는지 알려 주기 위해).
async function loadAvailableFavoriteIds() {
  const ids = [];
  let hasFavorites = false;
  for (let page = 0; ; page += 1) {
    const { data, meta } = await api.get('/me/favorites', { query: { page, size: 50 } });
    hasFavorites ||= data.items.length > 0;
    ids.push(...data.items.filter(card => card.available !== false).map(card => card.policyId));
    if (ids.length > COMPARE_LIMIT || page + 1 >= (meta?.totalPages ?? 0)) return { ids, hasFavorites };
  }
}

// 결과가 한도만큼 찼을 때만, 빠진 관심 정책이 있는지 확인합니다. 확인에 실패해도 비교 결과는 보여 줍니다.
async function hasMoreFavorites(items) {
  if (new Set(items.map(row => row.policyId)).size !== COMPARE_LIMIT) return false;
  try {
    const { meta } = await api.get('/me/favorites', { query: { size: 1 } });
    return meta?.totalElements > COMPARE_LIMIT;
  } catch {
    return false;
  }
}

function toComparisonBody({ size, min, max, year }) {
  let monthlyIncome = { mode: 'AMOUNT', amount: min };
  // 상한 없는 구간은 max를 빼고 보냅니다.
  if (max === null) monthlyIncome = { mode: 'RANGE', min };
  else if (max !== min) monthlyIncome = { mode: 'RANGE', min, max };
  return { householdSize: size, monthlyIncome, year };
}

// 관심 정책의 소득 조건을 비교합니다. 소득은 본문으로만 보냅니다.
// request는 '다시 계산'으로 보낸 { size, min, max, year }이고, null이면 값을 생략해 저장된 내 정보로 비교합니다.
// isStale()이 true가 되면(더 새로운 요청이 있으면) 이어지는 요청을 보내지 않습니다.
export async function comparePolicies(request, kosafBracket, isStale) {
  const path = '/me/income/policy-comparison';
  const body = { ...(request && toComparisonBody(request)), ...(kosafBracket && { kosafBracket }) };
  const readItems = ({ data }) => {
    if (!Array.isArray(data?.items)) throw new Error('비교 결과가 없습니다.');
    return data.items;
  };
  const assertSameAccount = pinAccount();

  try {
    const items = readItems(await (Object.keys(body).length === 0 ? api.get(path) : api.post(path, body)));
    assertSameAccount();
    return { items, isTruncated: !isStale() && await hasMoreFavorites(items) };
  } catch (error) {
    if (error.status !== 404 || error.code !== 'POLICY_NOT_FOUND' || isStale()) throw error;
  }

  // 관심 정책 중 하나라도 없어지면 전체가 실패해서, 볼 수 있는 정책만 골라 한 번 더 요청합니다.
  assertSameAccount();
  const { ids, hasFavorites } = await loadAvailableFavoriteIds();
  assertSameAccount();
  if (isStale() || ids.length === 0) {
    return { items: [], isTruncated: false, isAllUnavailable: hasFavorites && ids.length === 0 };
  }
  const items = readItems(await api.post(path, { ...body, policyIds: ids.slice(0, COMPARE_LIMIT) }));
  return { items, isTruncated: ids.length > COMPARE_LIMIT };
}
