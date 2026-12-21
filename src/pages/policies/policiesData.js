// 예시 데이터: 정책 검색 API가 연결되기 전까지 화면 확인용으로만 사용해요.
export const filterGroups = [
  { key: 'category', label: '분야', options: ['장학금', '주거', '일자리', '교통', '자산 형성'] },
  { key: 'status', label: '신청 상태', options: ['신청 중', '모집 예정', '상시'] },
  { key: 'region', label: '지역', options: ['전국', '서울특별시', '경기도'] },
];

export const defaultFilters = {
  category: ['장학금', '주거'],
  status: ['신청 중', '상시'],
  region: ['전국', '서울특별시'],
};

export const judgeOptions = [
  ['LIKELY', '신청 가능성 높음'],
  ['NEEDS_INFO', '확인 필요'],
];

// judge: API 명세의 MatchStatus 값이에요.
// LIKELY(신청 가능성 높음) | NEEDS_INFO(추가 정보 확인 필요) | PARTIAL(일부 조건 미충족) | INELIGIBLE(해당하지 않음)
// PARTIAL·INELIGIBLE 이름은 명세 확인 전 임시로 붙였어요.
export const judgeInfo = {
  LIKELY: ['신청 가능성 높음', 'ok'],
  NEEDS_INFO: ['추가 정보 확인 필요', 'warn'],
  PARTIAL: ['일부 조건 미충족', 'mute'],
  INELIGIBLE: ['해당하지 않음', 'mute'],
};

export const policies = [
  {
    id: 'national-scholarship-1',
    registered: '2026-11-20', // 등록일(예시)
    title: '2027학년도 1학기 국가장학금(I유형)',
    agency: '한국장학재단',
    category: '장학금', status: '신청 중', region: '전국', dday: 'D-19', judge: 'NEEDS_INFO',
    reason: '학자금 지원구간을 입력하지 않았어요',
    keywords: '장학금 등록금 대학생',
  },
  {
    id: 'seoul-youth-rent',
    registered: '2026-11-28', // 등록일(예시)
    title: '서울시 청년월세 지원',
    agency: '서울특별시',
    category: '주거', status: '신청 중', region: '서울특별시', dday: 'D-26', judge: 'LIKELY',
    reason: '나이·지역·주거 조건을 모두 충족해요',
    keywords: '월세 청년 주거',
  },
  {
    id: 'student-loan-interest',
    registered: '2026-12-02', // 등록일(예시)
    title: '대학생 학자금 대출 이자 지원',
    agency: '서울특별시',
    category: '장학금', status: '신청 중', region: '서울특별시', dday: 'D-5', judge: 'LIKELY',
    reason: '서울 거주 대학생이고 학자금 대출이 있다고 입력했어요',
    keywords: '장학금 학자금 대출 이자',
  },
  {
    id: 'gyeonggi-youth-rent',
    registered: '2026-12-05', // 등록일(예시)
    title: '경기도 청년 월세 지원',
    agency: '경기도',
    category: '주거', status: '신청 중', region: '경기도', dday: 'D-33', judge: 'INELIGIBLE',
    reason: '경기도 거주자만 신청할 수 있어요 (입력: 서울 마포구)',
    keywords: '월세 청년 주거',
  },
  {
    id: 'jeonse-guarantee-fee',
    registered: '2026-09-14', // 등록일(예시)
    title: '청년 전세보증금 반환보증 보증료 지원',
    agency: '국토교통부',
    category: '주거', status: '상시', region: '전국', dday: '상시', judge: 'PARTIAL',
    reason: '전세 거주자 대상이에요 (입력: 월세)',
    keywords: '전세 보증금 주거',
  },
  {
    id: 'k-pass',
    registered: '2026-10-02', // 등록일(예시)
    title: 'K-패스 대중교통비 환급',
    agency: '국토교통부',
    category: '교통', status: '상시', region: '전국', dday: '상시', judge: 'LIKELY',
    reason: '나이 조건을 충족해요',
    keywords: '교통 버스 지하철',
  },
  {
    id: 'youth-leap-account',
    registered: '2026-12-10', // 등록일(예시)
    title: '청년도약계좌',
    agency: '금융위원회',
    category: '자산 형성', status: '모집 예정', region: '전국', dday: '1월 예정', judge: 'NEEDS_INFO',
    reason: '개인 소득을 입력하지 않았어요',
    keywords: '적금 저축 자산',
  },
];
