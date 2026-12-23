// 탭과 예시 데이터. 예시는 API 주소가 없는 배포에서만 보여 줘요.
export const tabs = [
  ['all', '전체'],
  ['schedule', '일정'],
  ['new', '새 맞춤 정책'],
  ['change', '정책 변경'],
];

export const exampleNotifications = [
  {
    id: 'n1',
    tab: 'schedule',
    label: '일정',
    title: '학자금 대출 이자 지원 마감 D-5',
    body: '12월 24일(목)에 신청이 끝나요. 서류 2개가 아직 준비되지 않았어요.',
    time: '오늘 09:00',
    read: false,
    to: '/application-schedule',
  },
  {
    id: 'n2',
    tab: 'new',
    label: '새 맞춤 정책',
    title: '새로 신청할 수 있는 정책 2개',
    body: "프로필을 바꾼 뒤 판정해 보니 '청년 주거급여 분리지급' 등 2개가 새로 맞아요.",
    time: '어제 18:30',
    read: false,
    to: '/benefits',
  },
  {
    id: 'n3',
    tab: 'change',
    label: '정책 변경',
    title: '관심 정책 내용이 바뀌었어요',
    body: '서울시 청년월세 지원의 신청 기간이 1월 14일까지로 늘었어요.',
    time: '12.17(목) 10:12',
    read: false,
    to: '/benefits/national-scholarship-1',
  },
  {
    id: 'n5',
    tab: 'schedule',
    label: '일정',
    title: '국가장학금 신청이 시작됐어요',
    body: '2027학년도 1학기 국가장학금 1차 신청이 11월 24일 09시에 시작됐어요.',
    time: '11.24(화) 09:00',
    read: true,
    to: '/benefits/national-scholarship-1',
  },
];
