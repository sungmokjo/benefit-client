// 소득분석 화면용 데이터입니다. 아직 API가 없어서 프론트에 고정값으로 둡니다.
// 기준중위소득(월, 원) — 보건복지부 고시. 가구원 수 1~7인.
// 2027년 값은 피그마 시안(U13)과 같은 값이고, 2026년 값은 2025년 7월 고시 기준입니다.
export const MEDIAN_INCOME = {
  2027: [2736042, 4480645, 5718091, 6929885, 8063019, 9129201, 10152665],
  2026: [2564238, 4199292, 5359036, 6494738, 7556719, 8555952, 9515150],
};

// 50% 금액은 고시표 값을 그대로 씁니다 (단순 반올림과 1원씩 다른 칸이 있어요).
// 2026년은 고시표 값을 아직 옮기지 않아 화면에서 반올림해 계산합니다.
export const MEDIAN_INCOME_HALF = {
  2027: [1368021, 2240322, 2859046, 3464942, 4031510, 4564600, 5076332],
};

export const YEARS = [2027, 2026];
export const HOUSEHOLD_SIZES = [1, 2, 3, 4, 5, 6, 7];

// 정부24 지원조건 코드에서 쓰는 중위소득 구간 (예시)
export const GOV24_BRACKETS = [30, 40, 50, 60, 70, 80, 90, 100, 120, 150, 180, 200];

// '구간 선택' 입력용 월소득 구간 (원). 계산에는 구간의 가운데 값을 쓰고,
// 상한이 없는 마지막 구간(max: null)은 하한값으로 계산합니다.
export const INCOME_RANGES = [
  { label: '100만원 미만', min: 0, max: 1000000 },
  { label: '100만~200만원', min: 1000000, max: 2000000 },
  { label: '200만~300만원', min: 2000000, max: 3000000 },
  { label: '300만~400만원', min: 3000000, max: 4000000 },
  { label: '400만~500만원', min: 4000000, max: 5000000 },
  { label: '500만~700만원', min: 5000000, max: 7000000 },
  { label: '700만~1,000만원', min: 7000000, max: 10000000 },
  { label: '1,000만원 이상', min: 10000000, max: null },
];

// 학자금 지원구간 (한국장학재단 산정, 1~10구간)
export const SCHOLARSHIP_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

// 정책별 소득 기준 (예시 데이터, 실제 기준은 공고문 확인 필요)
// type: 'median'이면 기준중위소득 %, 'scholarship'이면 학자금 지원구간
export const POLICIES = [
  { id: 1, name: '서울시 청년월세 지원', typeLabel: '기준중위소득', type: 'median', limit: 150, criteria: '150% 이하' },
  { id: 2, name: '국가장학금(I유형)', typeLabel: '학자금 지원구간', type: 'scholarship', limit: 9, criteria: '9구간 이하' },
  { id: 3, name: '청년내일저축계좌', typeLabel: '기준중위소득', type: 'median', limit: 100, criteria: '100% 이하 + 근로소득', needsEarnedIncome: true },
  { id: 4, name: '국민취업지원제도 I유형', typeLabel: '기준중위소득', type: 'median', limit: 60, criteria: '60% 이하' },
];
