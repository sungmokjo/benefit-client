// 디자인 확인용 예시 데이터예요. 날짜와 판정은 실제 정책 정보가 아니에요.
export const summary = {
  checkedCount: 1284,
  judgedAt: '2026년 12월 19일 09시 판정 · 2027년 기준중위소득 반영',
  incomeRatio: '기준중위소득의 46.2%',
};

// label: 제목 오른쪽 시점 표시 (없으면 null), tone: danger(마감 임박) | plain(일반)
export const todos = [
  {
    id: 'docs',
    label: 'D-5', tone: 'danger',
    title: '학자금 대출 이자 지원 서류 2개 준비하기',
    desc: '12월 24일(목) 마감 · 학자금 대출 내역서, 재학증명서',
    action: { kind: 'link', label: '서류 준비하기', to: '/documents/review', primary: true },
  },
  {
    id: 'questions',
    label: null, tone: 'plain',
    title: '보완 질문 3개에 답하기',
    desc: '‘확인 필요’ 정책 7개를 다시 판정해요',
    action: { kind: 'questions', label: '질문 답하기' },
  },
  {
    id: 'national',
    label: '신청 후', tone: 'plain',
    title: '국가장학금을 신청했다면 상태 바꾸기',
    desc: '‘신청 완료’로 바꾸면 서류 마감을 따로 알려드려요',
    action: { kind: 'link', label: '상태 바꾸기', to: '/mypage?tab=applications' },
  },
];

// 국가장학금을 '신청 완료'로 바꾼 뒤, 서류가 남아 있으면 위의 national 대신 보여 줘요.
export const nationalDocsTodo = {
  id: 'national-docs',
  label: 'D-26', tone: 'plain',
  title: '국가장학금, 신청 뒤 할 일이 남았어요',
  desc: '1월 14일(목) 18시 마감', // 뒤에 남은 서류 이름이 붙어요
  action: { kind: 'link', label: '남은 서류 챙기기', to: '/mypage?tab=documents', primary: true },
};

export const tabs = [
  ['all', '전체'],
  ['LIKELY', '바로 신청 가능'],
  ['NEEDS_INFO', '정보 더 필요'],
  ['UPCOMING', '모집 예정'],
];

// judge: 판정 상태 (API 명세의 MatchStatus: LIKELY, NEEDS_INFO, UPCOMING …). 배지 문구는 ui/statusLabel.js에 있어요.
// conds: [조건, 충족 여부(true: 충족, false: 확인 필요)]
// days: 마감까지 남은 날(상시·예정은 null)
export const policies = [
  {
    id: 'national-scholarship-1', judge: 'NEEDS_INFO', days: 19, category: '장학금',
    agency: '한국장학재단 · 교육부', title: '2027학년도 1학기 국가장학금(I유형)',
    conds: [['대학 재학', true], ['성적 80점 이상', true], ['학자금 지원구간', false]],
    support: '학자금 지원구간별 차등 지원', period: '2026.11.24 ~ 2027.1.7 18:00',
  },
  {
    id: 'work-scholarship-1', judge: 'LIKELY', days: 19, category: '장학금',
    agency: '한국장학재단', title: '2027년 1학기 근로장학금',
    conds: [['대학 재학', true], ['직전 학기 성적', true]],
    support: '교내·교외 근로 시간당 장학금 지급', period: '2026.11.24 ~ 2027.1.7 18:00',
  },
  {
    id: 'seoul-youth-rent', judge: 'LIKELY', days: 26, category: '주거',
    agency: '서울특별시', title: '서울시 청년월세 지원',
    conds: [['만 19~39세', true], ['서울 거주', true], ['무주택 월세', true]],
    support: '월 최대 20만 원 · 최대 12개월', period: '2026.12.1 ~ 2027.1.14',
  },
  {
    id: 'k-pass', judge: 'LIKELY', days: null, category: '교통',
    agency: '국토교통부', title: 'K-패스 청년 대중교통비 환급',
    conds: [['만 19~34세', true], ['대중교통 이용', true]],
    support: '대중교통비 30% 환급', period: '상시 신청',
  },
  {
    id: 'youth-tomorrow-account', judge: 'NEEDS_INFO', days: null, category: '자산 형성',
    agency: '보건복지부', title: '청년내일저축계좌',
    conds: [['만 19~39세', true], ['근로·사업소득', false]],
    support: '월 10만 원 저축 시 정부 지원금 매칭', period: '모집 공고 확인 필요',
  },
  {
    id: 'youth-mind-health', judge: 'UPCOMING', days: null, category: '건강',
    agency: '보건복지부', title: '청년 마음건강 지원',
    conds: [['만 19~34세', true], ['모집 일정', false]],
    support: '전문 심리상담 바우처', period: '2027년 3월 모집 예정',
  },
];

// 관심 정책으로 이미 저장한 정책 id(예시)
export const initialSavedIds = ['national-scholarship-1', 'seoul-youth-rent'];

export const excluded = [
  ['서울 청년수당', '졸업 후 미취업 청년 대상이에요 (입력: 대학 재학 중)'],
  ['청년도약계좌', '개인소득이 있어야 신청할 수 있어요 (입력: 소득 없음)'],
  ['경기도 청년 월세 지원', '경기도 거주자만 신청할 수 있어요 (입력: 서울 마포구)'],
  ['청년 전세보증금 반환보증 보증료 지원', '전세 거주자 대상이에요 (입력: 월세)'],
  ['국민취업지원제도', '구직 중인 사람 대상이에요 (입력: 대학 재학 중)'],
];

export const questions = [
  ['band', '학자금 지원구간을 알고 있나요?', ['1~3구간', '4~6구간', '7~10구간', '잘 모르겠어요']],
  ['income', '본인에게 근로·사업소득이 있나요?', ['있어요', '없어요']],
  ['house', '부모님이 주택을 소유하고 있나요?', ['예', '아니요', '잘 모르겠어요']],
];
