// 마이페이지 예시 데이터. 서버 주소(VITE_API_BASE_URL)가 비어 있을 때만 화면에 나와요.
// 서버 연결 코드는 api.js에 있어요.

export const user = {
  name: "이지원",
  email: "jiwon.lee@example.com",
  segments: ["대학생", "청년", "월세"], // SEG-01 생활 상황 분류 결과
};

// 상태 배지 종류: high(신청 가능성 높음) / check(추가 정보 확인 필요) / upcoming(모집 예정)
export const STATUS = {
  high: { label: "신청 가능성 높음", tone: "green", icon: "checkCircle" },
  check: { label: "추가 정보 확인 필요", tone: "orange", icon: "helpCircle" },
  upcoming: { label: "모집 예정", tone: "blue", icon: "calendar" },
  // 서버 MatchStatus
  LIKELY: { label: "신청 가능성 높음", tone: "green" },
  NEEDS_INFO: { label: "추가 정보 확인 필요", tone: "orange" },
  NOTICE_CHECK: { label: "공고 확인 필요", tone: "orange" },
  DUPLICATE_CHECK: { label: "중복 확인 필요", tone: "orange" },
  PARTIAL: { label: "일부 조건 불일치", tone: "orange" },
  UPCOMING: { label: "모집 예정", tone: "blue" },
  NOT_ELIGIBLE: { label: "대상 아님", tone: "red" },
  CLOSED: { label: "마감", tone: "gray" },
  NOT_JUDGED: { label: "판정 전", tone: "gray" },
};

// M01 마이페이지 홈
// 다음에 할 일 (badge: 제목 오른쪽 시점 표시 — 없으면 null, primary: 파란 버튼으로 강조)
export const todos = [
  {
    id: 1,
    badge: "D-5",
    tone: "red",
    title: "학자금 대출 이자 지원 서류 2개 준비하기",
    desc: "12월 24일(목) 마감 · 학자금 대출 내역서, 재학증명서",
    action: "서류 준비하기",
    to: "documents",
    primary: true,
  },
  {
    id: 2,
    badge: null,
    tone: null,
    title: "보완 질문 3개에 답하기",
    desc: "‘확인 필요’ 정책 7개를 다시 판정해요",
    action: "질문 답하기",
    href: "/benefits",
  },
  {
    id: 3,
    badge: "신청 후",
    tone: "gray",
    title: "국가장학금을 신청했다면 상태 바꾸기",
    desc: "‘신청 완료’로 바꾸면 서류 마감일을 따로 알려드려요",
    action: "상태 바꾸기",
    to: "applications",
    national: true, // 국가장학금 신청 상태에 따라 바뀌는 할 일
  },
];

// 국가장학금을 '신청 완료'로 바꾼 뒤, 서류가 남아 있으면 위의 할 일 대신 보여줘요
export const nationalDocsTodo = {
  id: 4,
  badge: "D-26",
  tone: "gray",
  title: "국가장학금, 신청 뒤 할 일이 남았어요",
  desc: "1월 14일(목) 18시 마감", // 뒤에 남은 서류 이름이 붙어요
  action: "남은 서류 챙기기",
  to: "documents",
  primary: true,
};

// 최근 판정이 바뀐 정책 (type: match 새로 맞음 / unmatch 더 이상 맞지 않음)
export const judgeChanges = [
  {
    id: 1,
    type: "match",
    title: "청년 주거급여 분리지급 외 1개가 새로 맞아요",
    desc: "12월 18일 주거 형태를 바꾼 뒤 다시 판정했어요",
  },
  {
    id: 2,
    type: "unmatch",
    title: "청년 전세보증금 반환보증 보증료 지원은 더 이상 맞지 않아요",
    desc: "전세 거주자 대상이에요 (입력: 월세)",
  },
];

// M03 관심 정책
// id는 비교 화면 예시 데이터(compareData.js)와 같아야 비교할 수 있어요. 1번은 그쪽에 없어서 비교를 막아요
export const interestPolicies = [
  { id: 1, canCompare: false, name: "대학생 학자금 대출 이자 지원", org: "서울특별시", status: "high", dday: "D-5", urgent: true, alarm: "시작일·D-7·D-1" },
  { id: "national-scholarship-1", name: "2027학년도 1학기 국가장학금(I유형)", org: "한국장학재단", status: "check", dday: "D-19", alarm: "시작일·D-7·D-1" },
  { id: "work-scholarship-1", name: "2027년 1학기 근로장학금", org: "한국장학재단", status: "high", dday: "D-19", alarm: "D-1" },
  { id: "seoul-youth-rent", name: "서울시 청년월세 지원", org: "서울특별시", status: "high", dday: "D-26", alarm: "시작일·D-7·D-1" },
  { id: "k-pass", name: "K-패스 청년 대중교통비 환급", org: "국토교통부", status: "high", dday: "상시", alarm: "알림 없음" },
  { id: "youth-mind-health", name: "청년 마음건강 지원", org: "보건복지부", status: "upcoming", dday: "상시", alarm: "모집 시작" },
];

// M04 신청 현황 (MY-01 진행 상태)
export const APPLY_STEPS = ["준비 중", "신청 완료", "심사 중", "선정", "지급 완료"];

export const applications = [
  {
    id: 1,
    org: "한국장학재단",
    name: "2027학년도 1학기 국가장학금(I유형)",
    national: true, // step·memo·next·group은 application/nationalScholarship.js의 상태로 채워요
  },
  {
    id: 2,
    org: "서울특별시",
    name: "서울시 청년월세 지원",
    step: 0,
    memo: "임대차계약서 준비 중",
    next: "1.14(목)까지 서울주거포털에서 신청",
    group: "progress",
  },
  {
    id: 3,
    org: "국토교통부",
    name: "K-패스 청년 대중교통비 환급",
    step: 4,
    memo: "11월분 환급 완료",
    next: null,
    group: "done",
  },
];

// M05 서류 체크리스트 (DOC-01)
export const documentGroups = [
  {
    id: "national",
    tab: "국가장학금",
    name: "2027학년도 1학기 국가장학금(I유형)",
    dday: "D-26", // 서류·가구원 동의 마감(1.14) 기준. 체크 상태는 application/nationalScholarship.js에 저장
    docs: [
      { id: "n1", name: "가족관계증명서", type: "필수", desc: "정부24 · 온라인 발급", issuer: "정부24" },
      { id: "n2", name: "재학증명서", type: "필수", desc: "대학 포털 · 온라인 발급", issuer: "대학 포털" },
      { id: "n3", name: "가구원 정보제공 동의", type: "필수", desc: "부모님이 각각 공동인증서로 동의해야 해요 · 1.14(목) 18:00까지", issuer: "한국장학재단 누리집" },
      { id: "n4", name: "성적증명서", type: "조건부", desc: "신입생·편입생은 제출하지 않아요", issuer: "대학 포털" },
    ],
  },
  {
    id: "loan",
    tab: "학자금 이자 지원",
    name: "대학생 학자금 대출 이자 지원",
    dday: "D-5",
    urgent: true,
    docs: [
      { id: "l1", name: "주민등록초본", type: "필수", desc: "정부24 · 온라인 발급", issuer: "정부24", done: true },
      { id: "l2", name: "학자금 대출 내역서", type: "필수", desc: "한국장학재단 누리집", issuer: "한국장학재단 누리집", done: false },
      { id: "l3", name: "재학증명서", type: "필수", desc: "대학 포털 · 온라인 발급", issuer: "대학 포털", done: false },
    ],
  },
  {
    id: "rent",
    tab: "청년월세",
    name: "서울시 청년월세 지원",
    dday: "D-26",
    docs: [
      { id: "r1", name: "임대차계약서 사본", type: "필수", desc: "확정일자가 찍힌 계약서", issuer: "본인 보관", done: false },
      { id: "r2", name: "월세 이체 내역", type: "필수", desc: "최근 3개월 이체 내역", issuer: "거래 은행", done: false },
    ],
  },
];

// M02 내 상황 정보 (ONB-03 7단계 설문 결과)
export const situation = [
  {
    step: 1,
    title: "기본 정보",
    rows: [
      ["출생", "2003년 5월 (만 23세)"],
      ["거주 지역", "서울특별시 마포구"],
      ["혼인", "미혼"],
    ],
  },
  {
    step: 2,
    title: "가구",
    rows: [
      ["가구원 수", "4명"],
      ["가구 형태", "부모님과 함께"],
      ["자녀", "없음"],
    ],
  },
  {
    step: 3,
    title: "학업",
    rows: [
      ["학업 상태", "재학 중"],
      ["학교", "4년제 대학 3학년"],
      ["직전 학기 성적", "80점(B0) 이상"],
    ],
  },
  {
    step: 4,
    title: "일자리",
    rows: [
      ["취업 상태", "해당 없음(학생)"],
      ["본인 근로소득", "모름 / 응답 안 함", true], // 세 번째 값 true = 모름·응답 안 함
    ],
  },
  {
    step: 5,
    title: "주거",
    rows: [
      ["주거 형태", "월세"],
      ["무주택 여부", "무주택"],
      ["부모님 주택 소유", "응답 안 함", true],
    ],
  },
  {
    step: 6,
    title: "소득·재산",
    rows: [
      ["가구 월소득", "300만~350만 원 (구간)"],
      ["재산", "응답 안 함", true],
      ["학자금 지원구간", "모름", true],
    ],
  },
];

// M06 알림 설정 (NTF-02, NTF-03)
// 화면 알림 분류 5개 — id는 API-052/053 categories 키와 같음 (알림함 항목의 category는 서버가 계산해서 줌)
export const notifyTypes = [
  { id: "applicationSchedule", title: "신청 일정", desc: "관심 정책의 시작일, 마감 7일 전, 3일 전, 1일 전", on: true }, // APPLICATION_SCHEDULE
  { id: "extraDeadline", title: "정책별 추가 마감", desc: "서류 제출·가구원 동의처럼 마감이 여러 개인 경우 각각", on: true }, // EXTRA_DEADLINE
  { id: "newMatch", title: "새 맞춤 정책", desc: "새로 신청 가능성이 높아진 정책을 하루 한 번 묶어서", on: true }, // NEW_MATCH
  { id: "policyChanged", title: "정책 내용 변경", desc: "관심 정책의 기간·조건이 바뀌었을 때", on: true }, // POLICY_CHANGED
  { id: "inquiryAnswered", title: "문의 답변", desc: "1:1 문의에 답변이 등록됐을 때", on: true }, // INQUIRY_ANSWERED
];

// M07 개인정보 관리 (ONB-02, PRF-02)
export const consents = [
  { id: "required", title: "개인정보 수집·이용", type: "필수", desc: "2026.12.04 동의 · 버전 1.0", on: true, required: true },
  { id: "sensitive", title: "민감정보(장애·질병 등) 처리", type: "선택", desc: "2026.12.04 동의", on: true },
  { id: "docfile", title: "서류 검토 파일 처리", type: "선택", desc: "동의하지 않음", on: false },
  { id: "marketing", title: "맞춤 정책·일정 알림 수신", type: "선택", desc: "2026.12.04 동의", on: true },
];

// 필드 이름은 API-022 응답과 같음
const privacyItem = (itemKey, label, purpose, options) => ({
  itemKey, label, purpose, retention: "탈퇴 시 즉시 파기", stored: true, encrypted: true, deletable: true, ...options,
});
export const privacyOverview = {
  items: [
    privacyItem("name", "이름", "회원 식별", { encrypted: false, deletable: false }),
    privacyItem("email", "이메일", "회원 식별", { encrypted: false, deletable: false }),
    privacyItem("birthYearMonth", "출생연월", "나이 조건 판정", { deletable: false }),
    privacyItem("householdMonthlyIncome", "가구 월평균 소득", "소득 조건 판정"),
    privacyItem("assetRange", "재산 범위", "재산 조건 판정"),
    privacyItem("housingType", "주거 형태", "주거 정책 판정"),
    privacyItem("childCount", "자녀 수", "자녀 수 조건 판정", { stored: false }),
  ],
  thirdPartyProvision: "없음",
  aiProcessing: { entrusted: true, detail: "정책 요약을 만들 때 AI를 쓰지만 개인 식별 정보와 정확한 금액은 보내지 않아요" },
  uploadedDocuments: 0,
};
export const suspensionRequests = [];

export const privacyLogs = [
  { at: "2026.12.18 21:04", what: "내 상황 정보 수정 (주거 형태)", who: "본인" },
  { at: "2026.12.15 10:30", what: "서류 검토 파일 자동 파기", who: "시스템" },
  { at: "2026.12.04 19:12", what: "회원가입 · 동의 저장", who: "본인" },
];

// M08 계정 설정 (PRF-03)
// 가입한 소셜 계정 (회원당 1개)
export const signupAccount = { provider: "kakao", name: "카카오", desc: "2026.12.04 가입 · jiwon***@kakao.com" };

// M09 회원 탈퇴
export const deletedItems = [
  "계정 정보(이메일, 생년월, 소셜 연결)",
  "내 상황 정보와 소득·재산 정보",
  "판정 결과·관심 정책·신청 현황·알림 설정",
  "서류 검토 파일과 결과",
];

// code = API-026 본문의 reason 값
export const leaveReasons = [
  { code: "NO_USEFUL_BENEFIT", label: "받을 수 있는 혜택이 없어요" },
  { code: "INACCURATE_RESULT", label: "판정 결과가 정확하지 않아요" },
  { code: "HARD_TO_USE", label: "사용하기 어려워요" },
  { code: "TOO_MANY_NOTIFICATIONS", label: "알림이 너무 많아요" },
  { code: "PRIVACY_CONCERN", label: "개인정보가 걱정돼요" },
  { code: "ALREADY_RECEIVED", label: "이미 혜택을 받았어요" },
  { code: "OTHER", label: "기타" },
];
