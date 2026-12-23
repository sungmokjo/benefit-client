// 소득분석 화면용 고정값입니다. 비율과 기준중위소득은 API에서 받습니다(incomeApi.js).
// 아래 기준중위소득은 API 주소가 설정되지 않은 배포에서 쓰는 임시 값이고, 50% 금액을 고를 때도 비교합니다.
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

// '구간 선택' 입력용 월소득 구간 (원). 계산에는 min·max를 함께 써서 비율 범위를 구합니다.
// 마지막 구간은 상한이 없습니다(max: null).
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

// 학자금 지원구간 (한국장학재단 산정, 가~마). value는 API의 kosafBracket 값이고, 앞에 있을수록 낮은 구간입니다.
export const SCHOLARSHIP_LEVELS = [
  { value: 'GA', label: '가' },
  { value: 'NA', label: '나' },
  { value: 'DA', label: '다' },
  { value: 'RA', label: '라' },
  { value: 'MA', label: '마' },
];

// 정책별 소득 기준 (예시 데이터, 실제 기준은 공고문 확인 필요)
// type: 'median'이면 기준중위소득 %, 'scholarship'이면 학자금 지원구간
export const POLICIES = [
  { id: 1, name: '서울시 청년월세 지원', typeLabel: '기준중위소득', type: 'median', limit: 150, criteria: '150% 이하' },
  { id: 2, name: '국가장학금(I유형)', typeLabel: '학자금 지원구간', type: 'scholarship', limit: 'RA', criteria: '라구간 이하' },
  { id: 3, name: '청년내일저축계좌', typeLabel: '기준중위소득', type: 'median', limit: 100, criteria: '100% 이하 + 근로소득', needsEarnedIncome: true },
  { id: 4, name: '국민취업지원제도 I유형', typeLabel: '기준중위소득', type: 'median', limit: 60, criteria: '60% 이하' },
];
