// 예시 데이터: 실제 알림 API가 연결되기 전까지 화면 확인용으로만 사용해요.
export const tabs = [
  ['all', '전체'],
  ['schedule', '일정'],
  ['new', '새 맞춤 정책'],
  ['change', '정책 변경'],
  ['answer', '문의 답변'],
];

export const typeLabel = {
  schedule: '일정',
  new: '새 맞춤 정책',
  change: '정책 변경',
  answer: '문의 답변',
};

export const notifications = [
  {
    id: 'n1',
    type: 'schedule',
    title: '학자금 대출 이자 지원 마감 D-5',
    body: '12월 24일(목)에 신청이 끝나요. 서류 2개가 아직 준비되지 않았어요.',
    time: '오늘 09:00',
    read: false,
    to: '/application-schedule',
  },
  {
    id: 'n2',
    type: 'new',
    title: '새로 신청할 수 있는 정책 2개',
    body: "프로필을 바꾼 뒤 판정해 보니 '청년 주거급여 분리지급' 등 2개가 새로 맞아요.",
    time: '어제 18:30',
    read: false,
    to: '/benefits',
  },
  {
    id: 'n3',
    type: 'change',
    title: '관심 정책 내용이 바뀌었어요',
    body: '서울시 청년월세 지원의 신청 기간이 1월 14일까지로 늘었어요.',
    time: '12.17(목) 10:12',
    read: false,
    to: '/benefits/national-scholarship-1',
  },
  {
    id: 'n4',
    type: 'answer',
    title: '1:1 문의 답변이 등록됐어요',
    body: '"소득 구간을 모를 때는 어떻게 하나요?" 문의에 답변이 달렸어요.',
    time: '12.15(화) 14:05',
    read: true,
    to: '/mypage',
  },
  {
    id: 'n5',
    type: 'schedule',
    title: '국가장학금 신청이 시작됐어요',
    body: '2027학년도 1학기 국가장학금 1차 신청이 11월 24일 09시에 시작됐어요.',
    time: '11.24(화) 09:00',
    read: true,
    to: '/benefits/national-scholarship-1',
  },
];

export const channels = [
  ['email', '이메일', true],
  ['push', '앱 푸시', true],
  ['night', '야간(21~08시) 발송 제한', true],
];
