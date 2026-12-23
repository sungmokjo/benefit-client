// 홈 화면(Figma U01)의 고정 문구와, 서버 응답을 화면에 맞게 바꾸는 함수입니다.
// 정책·공지사항은 서버에서 받아 와요. 맨 아래 placeholder는 API 주소가 없는 배포에서만 쓰는 예시예요.

export const popularKeywords = ['국가장학금', '청년 월세', '기준중위소득', '근로장학금', 'K-패스'];

export const startSteps = [
  { title: '내 상황 입력', desc: "7단계 · 약 3분, 모르는 건 '모름'으로" },
  { title: '조건별 판정 확인', desc: '충족 · 확인 필요 · 미충족과 공고 원문' },
  { title: '관심 저장 · 마감 알림', desc: '시작일, 7일 전, 3일 전, 1일 전에 알려드려요' },
];

export const quickServices = [
  { label: '내 상황 입력', icon: 'userEdit', to: '/situation' },
  { label: '소득 구간 계산', icon: 'calculator', to: '/income-analysis' },
  { label: '신청 일정', icon: 'calendar', to: '/application-schedule' },
  { label: '서류 체크리스트', icon: 'clipboardCheck', to: '/mypage?tab=documents' },
  { label: '혜택 비교', icon: 'columns', to: '/compare' },
  { label: '놓친 혜택', icon: 'calendarClock', to: '/missed' },
  { label: '고객센터', icon: 'headset', to: '/support' },
];

// '나와 비슷한 사람들이 찾는 정책' 탭 (key는 서버의 segment 코드)
export const peerGroups = [
  { key: 'UNIVERSITY_STUDENT', label: '대학생' },
  { key: 'JOB_SEEKER', label: '취업준비생' },
  { key: 'EARLY_CAREER', label: '사회초년생' },
  { key: 'NEWLYWED', label: '신혼부부' },
];

// 서버의 정책 분류(category) 코드. 이름은 카드에 들어가게 짧게 적었어요.
export const categories = [
  { code: 'SCHOLARSHIP_EDU', label: '장학금', icon: 'cap' },
  { code: 'HOUSING', label: '주거', icon: 'house' },
  { code: 'EMPLOYMENT', label: '일자리', icon: 'briefcase' },
  { code: 'ASSET', label: '자산 형성', icon: 'piggy' },
  { code: 'LIVING', label: '생활 지원', icon: 'handHeart' },
  { code: 'FAMILY', label: '결혼·육아', icon: 'heart' },
  { code: 'HEALTH', label: '건강', icon: 'pulse' },
];

export const howWeJudge = [
  { tone: 'ok', mark: 'check', title: '조건마다 근거를 붙여 판정해요', desc: '담당 공고 원문을 보고 검토한 규칙만 판정에 써요' },
  { tone: 'warn', mark: 'questionMark', title: "모르는 조건은 '확인 필요'로 남겨요", desc: '입력하지 않은 정보로 결과를 추정하지 않아요' },
  { tone: 'mute', mark: 'source', title: '출처와 확인한 날짜를 보여줘요', desc: '정부24·복지로 등 원천과 수정일을 함께 표시해요' },
];

// 홈 큐레이션(/home)에 담긴 정책 중 7일 안에 마감되는 것만, 마감이 가까운 순서로
export function closingSoon(sections = []) {
  const byId = new Map(sections.flatMap(s => s.policies ?? []).map(p => [p.policyId, p]));
  return [...byId.values()]
    .filter(p => p.dDay !== null && p.dDay !== undefined && p.dDay >= 0 && p.dDay <= 7)
    .sort((a, b) => a.dDay - b.dDay)
    .slice(0, 4);
}

export function ddayText({ dDay, applyPeriod }) {
  if (applyPeriod?.alwaysOpen) return '상시';
  if (dDay === null || dDay === undefined) return '기간 확인';
  if (dDay < 0) return '마감';
  return dDay === 0 ? 'D-day' : `D-${dDay}`;
}

// '2026-12-18T09:00:00+09:00' → '12.18'
export function monthDay(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

// 아래는 서버 응답과 같은 모양의 예시입니다. dDay가 없으면 상시 모집이에요.
// policyId가 없는 정책은 상세 화면이 없어서, 전체 정책에서 이름으로 찾는 링크가 돼요.
function example(name, organization, amountText, dDay, category, policyId) {
  return { policyId, name, organization, amountText, dDay, category, applyPeriod: { alwaysOpen: dDay === null } };
}

const kPass = example('K-패스 청년 대중교통비 환급', '국토교통부', '대중교통비 30% 환급', null, null, 'k-pass');
const youthRent = example('서울시 청년월세 지원', '서울특별시', '월 최대 20만 원', 26, 'HOUSING', 'seoul-youth-rent');

export const placeholderHome = {
  data: {
    closing: [
      example('대학생 학자금 대출 이자 지원', '서울특별시', '학자금 대출 이자 전액', 5, 'SCHOLARSHIP_EDU'),
      example('2027학년도 1학기 국가장학금(I유형)', '한국장학재단', '지원구간별 차등', 19, 'SCHOLARSHIP_EDU', 'national-scholarship-1'),
      example('2027년 1학기 근로장학금', '한국장학재단', '교내·교외 근로 장학금', 19, 'SCHOLARSHIP_EDU', 'work-scholarship-1'),
      youthRent,
    ],
  },
};

export const placeholderPeers = {
  UNIVERSITY_STUDENT: [
    example('2027학년도 1학기 국가장학금(II유형)', '한국장학재단', '대학 · 대학별 기준', 19, 'SCHOLARSHIP_EDU'),
    example('주거안정 장학금', '한국장학재단', '월 최대 20만 원', 19, 'HOUSING'),
    kPass,
  ],
  JOB_SEEKER: [
    example('국민취업지원제도', '고용노동부', '구직촉진수당 월 50만 원', null, 'EMPLOYMENT'),
    example('서울시 청년수당', '서울특별시', '월 50만 원 · 최대 6개월', 12, 'EMPLOYMENT'),
    kPass,
  ],
  EARLY_CAREER: [
    example('청년도약계좌', '서민금융진흥원', '정부기여금 월 최대 3.3만 원', 33, 'ASSET'),
    example('청년 전용 버팀목 전세자금', '주택도시기금', '연 1%대 전세자금 대출', null, 'HOUSING'),
    youthRent,
  ],
  NEWLYWED: [
    example('신혼부부 전용 전세자금', '주택도시기금', '연 1~2%대 전세자금 대출', null, 'HOUSING'),
    example('첫만남이용권', '보건복지부', '출생아 1명당 200만 원 이상', null, 'LIVING'),
    example('신혼희망타운 입주자 모집', '한국토지주택공사', '수도권 공공분양', 41, 'HOUSING'),
  ],
};

export const placeholderCounts = {
  SCHOLARSHIP_EDU: 128, HOUSING: 64, EMPLOYMENT: 92, ASSET: 27, LIVING: 143, HEALTH: 51,
};

export const placeholderNotices = {
  data: [
    { noticeId: 24, publishedAt: '2026-12-18T09:00:00+09:00', title: '2027학년도 1학기 국가장학금 1차 신청 안내 (~1.7 18시)' },
    { noticeId: 23, publishedAt: '2026-12-10T09:00:00+09:00', title: '2027년 기준중위소득 반영 및 판정 결과 업데이트 안내' },
    { noticeId: 20, publishedAt: '2026-12-04T09:00:00+09:00', title: '혜택바로 서비스 오픈 안내' },
  ],
};
