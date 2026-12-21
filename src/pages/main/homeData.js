// 홈 화면(Figma U01)용 임시 데이터입니다.
// 정책 API가 생기면 이 파일 대신 서버에서 받아 오면 됩니다.
// 대학생 탭·마감 목록·공지는 Figma 문구 그대로이고,
// 취업준비생·사회초년생·신혼부부 탭 내용은 Figma에 없어 채워 넣은 예시예요.

export const popularKeywords = ['국가장학금', '청년 월세', '기준중위소득', '근로장학금', 'K-패스'];

export const startSteps = [
  { title: '내 상황 입력', desc: "7단계 · 약 3분, 모르는 건 '모름'으로" },
  { title: '조건별 판정 확인', desc: '충족 · 확인 필요 · 미충족과 공고 원문' },
  { title: '관심 저장 · 마감 알림', desc: '시작일, 7일 전, 1일 전에 알려드려요' },
];

export const quickServices = [
  { label: '내 상황 입력', icon: 'userEdit', to: '/situation' },
  { label: '소득 구간 계산', icon: 'calculator', to: '/income-analysis' },
  { label: '신청 일정', icon: 'calendar', to: '/application-schedule' },
  { label: '서류 체크리스트', icon: 'clipboardCheck', to: '/documents/review' },
  { label: '혜택 비교', icon: 'columns', to: '/compare' },
  { label: '모집 예정 정책', icon: 'calendarClock', to: '/missed' },
  { label: '고객센터', icon: 'headset', to: '/support' },
];

// dday: 숫자면 'D-n', null이면 '상시'
export const closingThisWeek = [
  { id: 'seoul-loan-interest', dday: 5, title: '대학생 학자금 대출 이자 지원', org: '서울특별시', summary: '학자금 대출 이자 전액', category: '장학금' },
  { id: 'national-1', dday: 19, title: '2027학년도 1학기 국가장학금(I유형)', org: '한국장학재단', summary: '지원구간별 차등', category: '장학금' },
  { id: 'work-study', dday: 19, title: '2027년 1학기 근로장학금', org: '한국장학재단', summary: '교내·교외 근로 장학금', category: '장학금' },
  { id: 'seoul-youth-rent', dday: 26, title: '서울시 청년월세 지원', org: '서울특별시', summary: '월 최대 20만 원', category: '주거' },
];

export const peerGroups = [
  {
    key: 'student',
    label: '대학생',
    items: [
      { id: 'national-2', dday: 19, title: '2027학년도 1학기 국가장학금(II유형)', org: '한국장학재단', summary: '대학 · 대학별 기준', category: '장학금' },
      { id: 'housing-scholarship', dday: 19, title: '주거안정 장학금', org: '한국장학재단', summary: '월 최대 20만 원', category: '주거' },
      { id: 'k-pass', dday: null, title: 'K-패스 청년 대중교통비 환급', org: '국토교통부', summary: '대중교통비 30% 환급', category: '교통' },
    ],
  },
  {
    key: 'jobseeker',
    label: '취업준비생',
    items: [
      { id: 'national-employment', dday: null, title: '국민취업지원제도', org: '고용노동부', summary: '구직촉진수당 월 50만 원', category: '일자리' },
      { id: 'youth-job-allowance', dday: 12, title: '서울시 청년수당', org: '서울특별시', summary: '월 50만 원 · 최대 6개월', category: '일자리' },
      { id: 'k-pass', dday: null, title: 'K-패스 청년 대중교통비 환급', org: '국토교통부', summary: '대중교통비 30% 환급', category: '교통' },
    ],
  },
  {
    key: 'newcomer',
    label: '사회초년생',
    items: [
      { id: 'youth-future-account', dday: 33, title: '청년도약계좌', org: '서민금융진흥원', summary: '정부기여금 월 최대 3.3만 원', category: '자산 형성' },
      { id: 'youth-rent-deposit', dday: null, title: '청년 전용 버팀목 전세자금', org: '주택도시기금', summary: '연 1%대 전세자금 대출', category: '주거' },
      { id: 'seoul-youth-rent', dday: 26, title: '서울시 청년월세 지원', org: '서울특별시', summary: '월 최대 20만 원', category: '주거' },
    ],
  },
  {
    key: 'newlywed',
    label: '신혼부부',
    items: [
      { id: 'newlywed-loan', dday: null, title: '신혼부부 전용 전세자금', org: '주택도시기금', summary: '연 1~2%대 전세자금 대출', category: '주거' },
      { id: 'first-meet-voucher', dday: null, title: '첫만남이용권', org: '보건복지부', summary: '출생아 1명당 200만 원 이상', category: '생활 지원' },
      { id: 'newlywed-rental', dday: 41, title: '신혼희망타운 입주자 모집', org: '한국토지주택공사', summary: '수도권 공공분양', category: '주거' },
    ],
  },
];

export const categories = [
  { label: '장학금', icon: 'cap', count: 128 },
  { label: '주거', icon: 'house', count: 64 },
  { label: '일자리', icon: 'briefcase', count: 92 },
  { label: '교통', icon: 'bus', count: 18 },
  { label: '자산 형성', icon: 'piggy', count: 27 },
  { label: '생활 지원', icon: 'handHeart', count: 143 },
  { label: '건강', icon: 'pulse', count: 51 },
  { label: '문화', icon: 'ticket', count: 22 },
];

export const notices = [
  { id: 3, date: '12.18', title: '2027학년도 1학기 국가장학금 1차 신청 안내 (~1.7 18시)' },
  { id: 2, date: '12.10', title: '2027년 기준중위소득 반영 및 판정 결과 업데이트 안내' },
  { id: 1, date: '12.04', title: '혜택바로 서비스 오픈 안내' },
];

export const howWeJudge = [
  { tone: 'ok', mark: 'check', title: '조건마다 근거를 붙여 판정해요', desc: '담당 공고 원문을 보고 검토한 규칙만 판정에 써요' },
  { tone: 'warn', mark: 'question', title: "모르는 조건은 '확인 필요'로 남겨요", desc: '입력하지 않은 정보로 결과를 추정하지 않아요' },
  { tone: 'mute', mark: 'source', title: '출처와 확인한 날짜를 보여줘요', desc: '정부24·복지로 등 원천과 수정일을 함께 표시해요' },
];
