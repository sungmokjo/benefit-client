// 분류 결과 요약(Figma U10)의 묶음입니다. statuses는 서버 판정 상태(API-028 counts의 이름)예요.
// PARTIAL은 어느 묶음에도 넣지 않고 총개수에만 포함돼요.
// '곧 모집해요'는 모집 예정 정책이 모두 나오는 /missed로 가요. /application-schedule에는 관심 정책의 일정만 나와요.

const groups = [
  {
    key: 'ready', tone: 'ok', title: '바로 신청할 수 있어요', statuses: ['LIKELY'],
    desc: '나이·지역·학업 등 입력한 조건으로 봤을 때 신청 가능성이 높은 정책이에요.',
    action: '목록 보기', to: '/benefits', primary: true,
  },
  {
    key: 'more', tone: 'warn', title: '정보를 조금 더 알려주세요', statuses: ['NEEDS_INFO'],
    desc: '입력하지 않았거나 더 확인해야 하는 조건이 있어서 아직 판단하지 못했어요.',
    action: '내 상황 보완하기', to: '/situation',
  },
  {
    key: 'notice', tone: 'warn', title: '공고 확인 필요', statuses: ['NOTICE_CHECK', 'DUPLICATE_CHECK'],
    desc: '공고 내용이나 중복 수혜 제한을 직접 확인해야 하는 정책이에요.',
    action: '목록 보기', to: '/benefits',
  },
  {
    key: 'soon', tone: 'info', title: '곧 모집해요', statuses: ['UPCOMING'],
    desc: '관심 정책에 담아 두면 모집이 시작될 때 알림으로 알려드려요.',
    action: '일정 보기', to: '/missed',
  },
];

export function groupCounts(counts = {}) {
  return groups.map(g => ({ ...g, count: g.statuses.reduce((sum, s) => sum + (counts[s] ?? 0), 0) }));
}

// 받침이 없거나 ㄹ 받침이면 '로', 아니면 '으로'. 예) 신혼부부로, 대학생으로
export function directionParticle(word) {
  const finalConsonant = (word.charCodeAt(word.length - 1) - 0xac00) % 28;
  return finalConsonant === 0 || finalConsonant === 8 ? '로' : '으로';
}

export function totalCount(counts = {}) {
  return Object.values(counts).reduce((sum, n) => sum + n, 0);
}
