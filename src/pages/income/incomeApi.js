import { apiRequest } from '../../api/client.js';
import { MEDIAN_INCOME, MEDIAN_INCOME_HALF } from './mockData.js';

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
