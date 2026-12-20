// 마이페이지 화면용 임시 데이터 (서버 연결 전까지 사용)
// 실제 API가 준비되면 이 파일 대신 서버 응답으로 바꾸면 됩니다.

// TODO(API) 프로필 카드: API-112 GET /api/v1/me/account + API-027 GET /api/v1/me/segments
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
};

// M01 마이페이지 홈
export const summary = [
  { key: "interest", label: "관심 정책", value: 6, unit: "개", icon: "heart", tone: "blue" },
  { key: "apply", label: "신청 진행", value: 2, unit: "건", icon: "clipboard", tone: "green" },
  { key: "docs", label: "서류 준비", value: 60, unit: "%", icon: "fileCheck", tone: "orange" },
  { key: "receive", label: "수령 중인 혜택", value: 1, unit: "건", icon: "wallet", tone: "gray" },
];

export const todos = [
  {
    id: 1,
    icon: "alertSquare",
    tone: "red",
    title: "학자금 대출 이자 지원 서류 2개 준비",
    desc: "마감 12.24(목) · D-5",
    action: "서류 보기",
    to: "documents",
  },
  {
    id: 2,
    icon: "helpCircle",
    tone: "orange",
    title: "보완 질문 3개에 답하기",
    desc: "확인 필요 정책 7개를 다시 판정해요",
    action: "답하기",
    to: "situation",
  },
  {
    id: 3,
    icon: "send",
    tone: "blue",
    title: "국가장학금 신청 후 상태 바꾸기",
    desc: "신청했다면 ‘신청 완료’로 기록하세요",
    action: "상태 변경",
    to: "applications",
  },
];

export const judgeChanges = [
  {
    id: 1,
    tone: "green",
    icon: "checkCircle",
    title: "새로 신청 가능성 높음 2개",
    desc: "12.18 내 상황 정보를 바꾼 뒤 다시 판정했어요.",
  },
  {
    id: 2,
    tone: "blue",
    icon: "info",
    title: "더 이상 해당하지 않음 1개",
    desc: "청년 전세보증금 반환보증 보증료 지원 (주거 형태 변경)",
  },
];

// M03 관심 정책
export const interestPolicies = [
  { id: 1, name: "대학생 학자금 대출 이자 지원", org: "서울특별시", status: "high", dday: "D-5", urgent: true, alarm: "시작일·D-7·D-1" },
  { id: 2, name: "2027학년도 1학기 국가장학금(I유형)", org: "한국장학재단", status: "check", dday: "D-19", alarm: "시작일·D-7·D-1" },
  { id: 3, name: "2027년 1학기 근로장학금", org: "한국장학재단", status: "high", dday: "D-19", alarm: "D-1" },
  { id: 4, name: "서울시 청년월세 지원", org: "서울특별시", status: "high", dday: "D-26", alarm: "시작일·D-7·D-1" },
  { id: 5, name: "K-패스 청년 대중교통비 환급", org: "국토교통부", status: "high", dday: "상시", alarm: "알림 없음" },
  { id: 6, name: "청년 마음건강 지원", org: "보건복지부", status: "upcoming", dday: "상시", alarm: "모집 시작" },
];

// M04 신청 현황 (MY-01 진행 상태)
export const APPLY_STEPS = ["준비 중", "신청 완료", "심사 중", "선정", "지급 완료"];

export const applications = [
  {
    id: 1,
    org: "한국장학재단",
    name: "2027학년도 1학기 국가장학금(I유형)",
    step: 1, // 0부터 시작: 1 = 신청 완료
    memo: "12.16 신청 완료 · 신청번호 메모함",
    next: "1.14(목)까지 가구원 정보제공 동의",
    group: "progress",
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
    dday: "D-19",
    docs: [
      { id: "n1", name: "가족관계증명서", type: "필수", desc: "정부24 · 온라인 발급", issuer: "정부24", done: true },
      { id: "n2", name: "재학증명서", type: "필수", desc: "대학 포털 · 온라인 발급", issuer: "대학 포털", done: true },
      { id: "n3", name: "가구원 정보제공 동의", type: "필수", desc: "부모님이 각각 공동인증서로 동의해야 해요 · 1.14(목) 18:00까지", issuer: "한국장학재단 누리집", done: false },
      { id: "n4", name: "성적증명서", type: "조건부", desc: "신입생·편입생은 제출하지 않아요", issuer: "대학 포털", done: false },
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
export const notifyChannels = [
  { id: "email", title: "이메일", desc: user.email, on: true },
  { id: "push", title: "앱 푸시", desc: "혜택나침반 앱 설치 기기 1대", on: true },
  { id: "kakao", title: "카카오 알림톡", desc: "준비 중이에요", on: false, disabled: true },
];

export const notifyTypes = [
  { id: "schedule", title: "신청 일정", desc: "관심 정책의 시작일, 마감 7일 전, 1일 전", on: true },
  { id: "extra", title: "정책별 추가 마감", desc: "서류 제출·가구원 동의처럼 마감이 여러 개인 경우 각각", on: true },
  { id: "new", title: "새 맞춤 정책", desc: "새로 신청 가능성이 높아진 정책을 하루 한 번 묶어서", on: true },
  { id: "change", title: "정책 내용 변경", desc: "관심 정책의 기간·조건이 바뀌었을 때", on: true },
  { id: "answer", title: "문의 답변", desc: "1:1 문의에 답변이 등록됐을 때", on: true },
];

// M07 개인정보 관리 (ONB-02, PRF-02)
export const consents = [
  { id: "required", title: "개인정보 수집·이용", type: "필수", desc: "2026.12.04 동의 · 버전 1.0", on: true, required: true },
  { id: "sensitive", title: "민감정보(장애·질병 등) 처리", type: "선택", desc: "2026.12.04 동의", on: true },
  { id: "docfile", title: "서류 검토 파일 처리", type: "선택", desc: "동의하지 않음", on: false },
  { id: "marketing", title: "맞춤 정책·일정 알림 수신", type: "선택", desc: "2026.12.04 동의", on: true },
];

export const privacyLogs = [
  { at: "2026.12.18 21:04", what: "내 상황 정보 수정 (주거 형태)", who: "본인" },
  { at: "2026.12.15 10:30", what: "서류 검토 파일 자동 파기", who: "시스템" },
  { at: "2026.12.04 19:12", what: "회원가입 · 동의 저장", who: "본인" },
];

// M08 계정 설정 (PRF-03)
export const socialAccounts = [
  { id: "kakao", name: "카카오", connected: true, desc: "2026.12.04 연결 · jiwon***@kakao.com" },
  { id: "naver", name: "네이버", connected: false, desc: "연결되지 않음" },
  { id: "apple", name: "Apple", connected: false, desc: "연결되지 않음" },
];

export const devices = [
  { id: 1, kind: "desktop", name: "Windows · Chrome", desc: "서울 · 지금 사용 중", current: true },
  { id: 2, kind: "phone", name: "iPhone · 혜택나침반 앱", desc: "서울 · 12.18 22:10", current: false },
];

// M09 회원 탈퇴
export const deletedItems = [
  "계정 정보(이메일, 생년월, 소셜 연결)",
  "내 상황 정보와 소득·재산 정보",
  "판정 결과·관심 정책·신청 현황·알림 설정",
  "서류 검토 파일과 결과",
];

export const leaveReasons = [
  "원하는 정책이 없어요",
  "판정 결과가 정확하지 않아요",
  "알림이 너무 많아요",
  "개인정보가 걱정돼요",
  "기타",
];
