// 디자인 확인용 예시 데이터입니다. 실제 공고 내용과 다를 수 있어요.
// 나중에 정책 상세 API가 생기면 이 파일을 API 호출로 바꾸면 됩니다.

export const policies = {
  'national-scholarship-1': {
    id: 'national-scholarship-1',
    title: '2027학년도 1학기 국가장학금(I유형)',
    agency: '한국장학재단 · 교육부',
    category: '장학금',
    path: [['맞춤 혜택', '/benefits'], ['장학금', '/benefits'], ['정책 상세']],
    status: 'NEEDS_INFO', // MatchStatus: LIKELY | NEEDS_INFO | UPCOMING | PARTIAL | INELIGIBLE
    dday: 19,
    tags: ['장학금', '온라인 신청'],
    summary: [
      { label: '지원 내용', value: '등록금 범위 내 차등 지원', note: '학자금 지원구간에 따라 금액이 달라져요' },
      { label: '학생 신청', value: '2026.11.24 09:00 ~ 2027.1.7 18:00' },
      { label: '서류·가구원 동의 마감', value: '2027.1.14(목) 18:00', note: '학생 신청과 마감이 달라요' },
      { label: '신청처', value: '한국장학재단 누리집', note: '온라인 신청' },
    ],
    nextAction: {
      title: '학자금 지원구간만 확인되면 신청할 수 있어요',
      steps: [
        { title: '1월 7일(목) 18시까지 신청', desc: '한국장학재단 누리집' },
        { title: '1월 14일(목) 18시까지 서류·가구원 동의', desc: '부모님 동의 필요' },
        { title: '재단이 지원구간 통지', desc: '문자로 안내해요' },
      ],
    },
    aiSummary: [
      '대학 등록금 부담을 덜어 주는 장학금으로, 가구 소득·재산으로 정해지는 학자금 지원구간에 따라 금액이 달라져요.',
      '이번 학기 신청은 2027년 1월 7일 18시까지이고, 서류 제출과 가구원 정보제공 동의는 1월 14일 18시까지예요.',
      '신청 뒤 재단이 소득을 조사해 지원구간을 알려주고, 성적 등 기준을 충족하면 등록금에서 차감돼요.',
    ],
    criteria: [
      { result: 'pass', title: '대한민국 국적의 국내 대학 재학생', input: '입력: 4년제 대학 3학년 재학' },
      { result: 'pass', title: '직전 학기 12학점 이상 이수, 80점 이상', input: '입력: 80점(B0) 이상' },
      { result: 'check', title: '학자금 지원구간 9구간 이하', input: '재단이 소득인정액으로 산정해요. 통지받은 구간이 없어요.' },
    ],
    criteriaSource: '원문: "학자금 지원구간 1~9구간 해당자 … 직전학기 성적 기준 충족자" — 2027-1 국가장학금 공고',
    steps: [
      { title: '누리집 로그인', desc: '한국장학재단 회원가입·로그인' },
      { title: '장학금 신청', desc: '1.7(목) 18:00까지' },
      { title: '서류 제출·가구원 동의', desc: '1.14(목) 18:00까지' },
      { title: '소득 조사·결과 확인', desc: '재단이 문자로 안내' },
    ],
    documents: [
      // id는 마이페이지 서류 체크리스트와 같아요. 체크 상태는 application/nationalScholarship.js에 저장해요.
      { id: 'n1', name: '가족관계증명서' },
      { id: 'n2', name: '재학증명서' },
      { id: 'n3', name: '가구원 정보제공 동의' },
      { id: 'n4', name: '성적증명서(해당 시)' },
    ],
    schedule: [
      { dday: 19, title: '학생 신청 마감', date: '2027.1.7(목) 18:00' },
      { dday: 26, title: '서류 제출·가구원 동의 마감', date: '2027.1.14(목) 18:00' },
    ],
    applyLabel: '한국장학재단에서 신청하기',
    applyUrl: 'https://www.kosaf.go.kr',
    source: { name: '정부24 공공서비스(혜택) 정보', updated: '2026.11.20', collected: '12.19', reviewed: '12.18' },
  },
  // 다른 페이지(맞춤 혜택·전체 정책·혜택 비교)에서 링크되는 예시 정책
  'work-scholarship-1': {
    id: 'work-scholarship-1',
    title: '2027년 1학기 근로장학금',
    agency: '한국장학재단',
    category: '장학금',
    path: [['맞춤 혜택', '/benefits'], ['장학금', '/benefits'], ['정책 상세']],
    status: 'LIKELY',
    dday: 19,
    tags: ['장학금', '온라인 신청'],
    summary: [
      { label: '지원 내용', value: '교내·교외 근로 시간당 장학금 지급' },
      { label: '학생 신청', value: '2026.11.24 09:00 ~ 2027.1.7 18:00' },
      { label: '신청처', value: '한국장학재단 누리집', note: '온라인 신청' },
    ],
    nextAction: {
      title: '조건을 모두 충족해요. 마감 전에 신청하세요',
      steps: [
        { title: '1월 7일(목) 18시까지 신청', desc: '한국장학재단 누리집' },
        { title: '학교에서 근로지 배정', desc: '학교별로 안내해요' },
      ],
    },
    aiSummary: [
      '학교 안팎 기관에서 일하고 근로 시간만큼 장학금을 받는 제도예요.',
      '국가장학금과 함께 신청할 수 있고, 선발과 근로지 배정은 학교에서 해요.',
    ],
    criteria: [
      { result: 'pass', title: '국내 대학 재학생', input: '입력: 4년제 대학 3학년 재학' },
      { result: 'pass', title: '직전 학기 성적 기준 충족', input: '입력: 80점(B0) 이상' },
    ],
    criteriaSource: '원문: "국내 대학 재학생 중 직전학기 성적 기준 충족자" — 2027-1 근로장학금 공고',
    steps: [
      { title: '누리집 로그인', desc: '한국장학재단 회원가입·로그인' },
      { title: '근로장학금 신청', desc: '1.7(목) 18:00까지' },
      { title: '학교 선발·근로지 배정', desc: '학교 공지 확인' },
    ],
    documents: [
      { name: '재학증명서', done: true },
      { name: '가구원 정보제공 동의', done: false },
    ],
    schedule: [
      { dday: 19, title: '학생 신청 마감', date: '2027.1.7(목) 18:00' },
    ],
    applyLabel: '한국장학재단에서 신청하기',
    source: { name: '정부24 공공서비스(혜택) 정보', updated: '2026.11.20', collected: '12.19', reviewed: '12.18' },
  },
  'seoul-youth-rent': {
    id: 'seoul-youth-rent',
    title: '서울시 청년월세 지원',
    agency: '서울특별시',
    category: '주거',
    path: [['맞춤 혜택', '/benefits'], ['주거', '/benefits'], ['정책 상세']],
    status: 'LIKELY',
    dday: 26,
    tags: ['주거', '온라인 신청'],
    summary: [
      { label: '지원 내용', value: '월 최대 20만 원 · 최대 12개월' },
      { label: '신청 기간', value: '2026.12.1 ~ 2027.1.14' },
      { label: '신청처', value: '서울주거포털', note: '온라인 신청' },
    ],
    nextAction: {
      title: '나이·지역·주거 조건을 모두 충족해요',
      steps: [
        { title: '1월 14일(목)까지 신청', desc: '서울주거포털' },
        { title: '소득·재산 조사', desc: '서울시가 확인해요' },
      ],
    },
    aiSummary: [
      '서울에 사는 무주택 청년의 월세를 매달 최대 20만 원씩 최대 12개월 지원해요.',
      '신청자가 많으면 소득이 낮은 순으로 선정해요.',
    ],
    criteria: [
      { result: 'pass', title: '만 19~39세', input: '입력: 만 22세' },
      { result: 'pass', title: '서울 거주', input: '입력: 서울 마포구' },
      { result: 'pass', title: '무주택 월세 거주', input: '입력: 월세' },
    ],
    criteriaSource: '원문: "서울시 거주 만 19~39세 무주택 청년 1인 가구" — 2027 서울시 청년월세 지원 공고',
    steps: [
      { title: '서울주거포털 로그인', desc: '본인 인증' },
      { title: '온라인 신청', desc: '1.14(목)까지' },
      { title: '선정 결과 확인', desc: '문자로 안내' },
    ],
    documents: [
      { name: '임대차계약서', done: true },
      { name: '월세 이체 내역', done: false },
    ],
    schedule: [
      { dday: 26, title: '신청 마감', date: '2027.1.14(목)' },
    ],
    applyLabel: '서울주거포털에서 신청하기',
    source: { name: '서울시 청년 정책 정보', updated: '2026.11.28', collected: '12.19', reviewed: '12.18' },
  },
  'k-pass': {
    id: 'k-pass',
    title: 'K-패스 청년 대중교통비 환급',
    agency: '국토교통부',
    category: '교통',
    path: [['맞춤 혜택', '/benefits'], ['교통', '/benefits'], ['정책 상세']],
    status: 'LIKELY',
    dday: null,
    tags: ['교통', '상시 신청'],
    summary: [
      { label: '지원 내용', value: '대중교통비 30% 환급', note: '월 15회 이상 이용 시' },
      { label: '신청 기간', value: '상시 신청' },
      { label: '신청처', value: 'K-패스 누리집·카드사' },
    ],
    nextAction: {
      title: '언제든 신청할 수 있어요',
      steps: [
        { title: 'K-패스 카드 발급', desc: '참여 카드사' },
        { title: '누리집에서 회원가입', desc: '카드 등록' },
      ],
    },
    aiSummary: [
      '버스·지하철을 한 달에 15번 이상 타면 이용 금액의 일부를 돌려받아요.',
      '청년(만 19~34세)은 30%를 환급받아요.',
    ],
    criteria: [
      { result: 'pass', title: '만 19~34세', input: '입력: 만 22세' },
      { result: 'pass', title: '대중교통 이용', input: '입력: 대중교통으로 통학' },
    ],
    criteriaSource: '원문: "만 19~34세 청년 환급률 30%" — K-패스 안내',
    steps: [
      { title: '카드 발급', desc: '참여 카드사' },
      { title: '누리집 회원가입·카드 등록', desc: '상시' },
    ],
    documents: [],
    schedule: [
      { dday: null, title: '상시 신청', date: '마감 없음' },
    ],
    applyLabel: 'K-패스 누리집에서 신청하기',
    source: { name: '정부24 공공서비스(혜택) 정보', updated: '2026.10.02', collected: '12.19', reviewed: '12.18' },
  },
  'youth-tomorrow-account': {
    id: 'youth-tomorrow-account',
    title: '청년내일저축계좌',
    agency: '보건복지부',
    category: '자산 형성',
    path: [['맞춤 혜택', '/benefits'], ['자산 형성', '/benefits'], ['정책 상세']],
    status: 'NEEDS_INFO',
    dday: null,
    ddayLabel: '공고 전',
    tags: ['자산 형성', '모집 공고 확인 필요'],
    summary: [
      { label: '지원 내용', value: '월 10만 원 저축 시 정부 지원금 매칭', note: '3년 유지 조건' },
      { label: '신청 기간', value: '모집 공고 확인 필요' },
      { label: '신청처', value: '복지로·주민센터' },
    ],
    nextAction: {
      title: '근로·사업소득 정보를 입력해 주세요',
      steps: [
        { title: '내 상황에서 소득 입력', desc: '근로·사업소득 여부' },
        { title: '모집 공고 확인', desc: '복지로 공지' },
      ],
    },
    aiSummary: [
      '일하는 청년이 매달 10만 원을 저축하면 정부가 지원금을 더해 줘요.',
      '근로·사업소득이 있어야 해서, 소득 정보를 입력하면 판정이 정확해져요.',
    ],
    criteria: [
      { result: 'pass', title: '만 19~39세', input: '입력: 만 22세' },
      { result: 'check', title: '근로·사업소득 있음', input: '소득 정보가 입력되지 않았어요.' },
    ],
    criteriaSource: '원문: "근로·사업소득이 있는 만 19~39세 청년" — 보건복지부 안내',
    steps: [
      { title: '모집 공고 확인', desc: '복지로' },
      { title: '온라인 또는 주민센터 신청', desc: '모집 기간 중' },
    ],
    documents: [],
    schedule: [
      { dday: null, ddayLabel: '공고 전', title: '모집 공고', date: '공고 후 안내' },
    ],
    applyLabel: '복지로에서 신청하기',
    source: { name: '복지로 복지서비스 정보', updated: '2026.11.10', collected: '12.19', reviewed: '12.18' },
  },
  'youth-mind-health': {
    id: 'youth-mind-health',
    title: '청년 마음건강 지원',
    agency: '보건복지부',
    category: '건강',
    path: [['맞춤 혜택', '/benefits'], ['건강', '/benefits'], ['정책 상세']],
    status: 'UPCOMING',
    dday: null,
    ddayLabel: '3월 모집 예정',
    tags: ['건강', '모집 예정'],
    summary: [
      { label: '지원 내용', value: '전문 심리상담 바우처', note: '회당 상담비 지원' },
      { label: '신청 기간', value: '2027년 3월 모집 예정' },
      { label: '신청처', value: '복지로·주민센터' },
    ],
    nextAction: {
      title: '모집이 시작되면 알려 드릴게요',
      steps: [
        { title: '모집 시작 알림 받기', desc: '알림함' },
        { title: '3월 모집 공고 확인', desc: '복지로' },
      ],
    },
    aiSummary: [
      '마음이 힘든 청년이 전문 심리상담을 받을 수 있게 바우처를 줘요.',
      '2027년 모집은 3월에 시작할 예정이에요.',
    ],
    criteria: [
      { result: 'pass', title: '만 19~34세', input: '입력: 만 22세' },
      { result: 'check', title: '모집 일정', input: '아직 모집 공고가 나오지 않았어요.' },
    ],
    criteriaSource: '원문: "만 19~34세 청년 대상 심리상담 서비스" — 보건복지부 안내',
    steps: [
      { title: '모집 공고 확인', desc: '2027년 3월 예정' },
      { title: '복지로 또는 주민센터 신청', desc: '모집 기간 중' },
    ],
    documents: [],
    schedule: [
      { dday: null, ddayLabel: '예정', title: '모집 시작', date: '2027년 3월 예정' },
    ],
    applyLabel: '복지로에서 신청하기',
    source: { name: '복지로 복지서비스 정보', updated: '2026.11.20', collected: '12.19', reviewed: '12.18' },
  },
};

export const defaultPolicyId = 'national-scholarship-1';
