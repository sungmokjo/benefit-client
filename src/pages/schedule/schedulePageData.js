// 디자인 확인용 예시 데이터입니다. 실제 정책 일정이 아니며, API가 연결되면 교체합니다.
// 목업 단계에서는 '오늘'을 실제 날짜가 아니라 이 기준일로 고정합니다. 실제 데이터가 연결되면 new Date()로 바꿉니다.
export const BASE_DATE = '2026-12-19';

// type: deadline(마감) · start(시작) · alert(알림)
export const scheduleEvents = [
  { id: 1, date: '2026-12-01', type: 'start', short: '청년월세 시작', title: '서울시 청년월세 신청 시작', agency: '서울시', notify: true },
  { id: 2, date: '2026-12-24', type: 'deadline', short: '학자금 이자 마감', title: '학자금 대출 이자 지원 마감', agency: '한국장학재단', notify: true },
  { id: 3, date: '2026-12-31', type: 'alert', short: '국가장학금 D-7', title: '국가장학금 D-7 알림', agency: '한국장학재단', notify: true },
  { id: 4, date: '2027-01-07', time: '18:00', type: 'deadline', short: '국가장학금 마감', title: '국가장학금 학생 신청 마감', agency: '한국장학재단', notify: true },
  { id: 5, date: '2027-01-07', time: '18:00', type: 'deadline', short: '근로장학금 마감', title: '근로장학금 신청 마감', agency: '한국장학재단', notify: false },
  { id: 6, date: '2027-01-14', time: '18:00', type: 'deadline', short: '서류·동의 마감', title: '국가장학금 서류·가구원 동의 마감', agency: '한국장학재단', notify: true },
  { id: 7, date: '2027-01-14', type: 'deadline', short: '청년월세 마감', title: '서울시 청년월세 신청 마감', agency: '서울시', notify: true },
];

export const eventTypes = {
  deadline: '마감',
  start: '시작',
  alert: '알림',
};
