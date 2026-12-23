// 임시 데이터: API 주소가 설정되지 않은 배포에서만 보여 줍니다. 배포에서도 백엔드에 연결되면 지우세요.
// 정책은 GET /policies, 필터 항목은 GET /codes/policy-filters와 GET /codes/regions 응답과 같은 모양입니다.

// 필터 항목 (2026-12-22 응답과 같음)
export const placeholderFilterOptions = {
  data: {
    categories: [
      { code: 'SCHOLARSHIP_EDU', label: '장학금·학자금·교육비' },
      { code: 'HOUSING', label: '주거' },
      { code: 'EMPLOYMENT', label: '취업·구직' },
      { code: 'ASSET', label: '자산 형성·금융' },
      { code: 'LIVING', label: '생활 안정' },
      { code: 'FAMILY', label: '결혼·출산·육아' },
      { code: 'HEALTH', label: '건강·의료' },
    ],
    policyTypes: [
      { code: 'CASH', label: '현금' },
      { code: 'VOUCHER', label: '바우처' },
      { code: 'LOAN', label: '대출' },
      { code: 'REDUCTION', label: '감면' },
      { code: 'SERVICE', label: '서비스' },
      { code: 'SCHOLARSHIP', label: '장학금' },
    ],
    segments: [
      { code: 'UNIVERSITY_STUDENT', label: '대학생' },
      { code: 'JOB_SEEKER', label: '취업준비생' },
      { code: 'EARLY_CAREER', label: '사회초년생' },
      { code: 'WORKER', label: '직장인' },
      { code: 'NEWLYWED', label: '신혼부부' },
      { code: 'MIDDLE_AGED', label: '중장년' },
      { code: 'YOUTH', label: '청년' },
      { code: 'DEFAULT', label: '기본' },
    ],
  },
};

export const placeholderRegions = {
  data: [
    { code: '11', name: '서울특별시', children: [{ code: '11110', name: '종로구' }, { code: '11680', name: '강남구' }] },
    { code: '26', name: '부산광역시', children: [{ code: '26110', name: '중구' }] },
    { code: '41', name: '경기도', children: [{ code: '41111', name: '수원시 장안구' }] },
  ],
};

// 예시 정책. 로그인할 수 없는 배포에서 쓰므로 판정(status)은 비워 둡니다. policyId는 정책 상세 예시와 이어져요.
// regionCode(null이면 전국)·segments·keywords는 응답에 없고, 아래 검색·필터에만 씁니다.
function example(policy) {
  return { status: null, statusLabel: null, primaryReason: null, isFavorite: false, ...policy };
}

const examplePolicies = [
  example({
    policyId: 'national-scholarship-1',
    name: '2027학년도 1학기 국가장학금(I유형)',
    organization: '한국장학재단',
    amountText: null,
    category: 'SCHOLARSHIP_EDU',
    policyType: 'SCHOLARSHIP',
    applyPeriod: { alwaysOpen: false },
    dDay: 19,
    regionCode: null,
    segments: ['UNIVERSITY_STUDENT', 'YOUTH'],
    keywords: '장학금 등록금 대학생',
  }),
  example({
    policyId: 'seoul-youth-rent',
    name: '서울시 청년월세 지원',
    organization: '서울특별시',
    amountText: null,
    category: 'HOUSING',
    policyType: 'CASH',
    applyPeriod: { alwaysOpen: false },
    dDay: 26,
    regionCode: '11',
    segments: ['EARLY_CAREER', 'YOUTH'],
    keywords: '월세 청년 주거',
  }),
  example({
    policyId: 'student-loan-interest',
    name: '대학생 학자금 대출 이자 지원',
    organization: '서울특별시',
    amountText: null,
    category: 'SCHOLARSHIP_EDU',
    policyType: 'CASH',
    applyPeriod: { alwaysOpen: false },
    dDay: 5,
    regionCode: '11',
    segments: ['UNIVERSITY_STUDENT', 'YOUTH'],
    keywords: '장학금 학자금 대출 이자',
  }),
  example({
    policyId: 'gyeonggi-youth-rent',
    name: '경기도 청년 월세 지원',
    organization: '경기도',
    amountText: null,
    category: 'HOUSING',
    policyType: 'CASH',
    applyPeriod: { alwaysOpen: false },
    dDay: 33,
    regionCode: '41',
    segments: ['EARLY_CAREER', 'YOUTH'],
    keywords: '월세 청년 주거',
  }),
  example({
    policyId: 'jeonse-guarantee-fee',
    name: '청년 전세보증금 반환보증 보증료 지원',
    organization: '국토교통부',
    amountText: null,
    category: 'HOUSING',
    policyType: 'CASH',
    applyPeriod: { alwaysOpen: true },
    dDay: null,
    regionCode: null,
    segments: ['NEWLYWED', 'YOUTH'],
    keywords: '전세 보증금 주거',
  }),
  example({
    policyId: 'k-pass',
    name: 'K-패스 대중교통비 환급',
    organization: '국토교통부',
    amountText: null,
    category: 'LIVING',
    policyType: 'CASH',
    applyPeriod: { alwaysOpen: true },
    dDay: null,
    regionCode: null,
    segments: ['UNIVERSITY_STUDENT', 'JOB_SEEKER', 'WORKER', 'YOUTH'],
    keywords: '교통 버스 지하철',
  }),
  example({
    policyId: 'youth-leap-account',
    name: '청년도약계좌',
    organization: '금융위원회',
    amountText: null,
    category: 'ASSET',
    policyType: 'CASH',
    applyPeriod: { start: '2027-01-01', alwaysOpen: false },
    dDay: null,
    regionCode: null,
    segments: ['EARLY_CAREER', 'WORKER', 'YOUTH'],
    keywords: '적금 저축 자산 형성',
  }),
];

// 띄어쓰기·대소문자가 달라도 찾게 해요. 예) '청년 월세' → '서울시 청년월세 지원'
const normalize = text => text.replace(/\s+/g, '').toLowerCase();

// 서버 대신 검색·필터·쪽 나누기를 적용한 예시 응답을 만듭니다. page는 1부터 셉니다.
export function findPlaceholderPolicies({ q, category, policyType, region, segment, sort, page }, size) {
  const keyword = normalize(q);
  const found = examplePolicies.filter(p => (
    (!keyword || [p.name, p.organization, p.keywords].some(text => normalize(text).includes(keyword)))
    && (!category || p.category === category)
    && (!policyType || p.policyType === policyType)
    && (!region || !p.regionCode || p.regionCode === region)
    && (!segment || p.segments.includes(segment))
  ));
  if (sort === 'DEADLINE') found.sort((a, b) => (a.dDay ?? Infinity) === (b.dDay ?? Infinity) ? 0 : (a.dDay ?? Infinity) - (b.dDay ?? Infinity));
  return {
    data: found.slice((page - 1) * size, page * size),
    meta: { page: page - 1, size, totalElements: found.length, totalPages: Math.ceil(found.length / size) },
  };
}
