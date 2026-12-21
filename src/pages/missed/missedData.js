// 디자인 확인용 예시 데이터입니다. 실제 공고 내용과 다를 수 있어요.
// type: upcoming(모집 예정) | closed(신청 기간 종료) | retro(지난 기간도 신청 가능)
// action: alert(모집 시작 알림) | next(다음 회차 보기) | apply(지금 신청)

export const tabs = [
  ['upcoming', '모집 예정'],
  ['closed', '신청 기간 종료'],
  ['retro', '과거 신청 가능'],
];

export const missedBenefits = [
  { id: 'youth-mental-health', type: 'upcoming', agency: '보건복지부', title: '청년 마음건강 지원', desc: '2027년 사업 공고에 모집 시기가 3월로 안내됐어요.', dateLabel: '일정', date: '2027년 3월 예정 (공고 기준)', action: 'alert', alerted: false },
  { id: 'seoul-youth-allowance', type: 'upcoming', agency: '서울특별시', title: '서울 청년수당', desc: '지난해에는 4월에 모집했어요. 올해 일정은 추정하지 않아요.', dateLabel: '일정', date: '일정 미정', action: 'alert', alerted: false },
  { id: 'youth-housing-split', type: 'upcoming', agency: '국토교통부', title: '청년 주거급여 분리지급', desc: '공고가 확인되면 바로 알려드려요.', dateLabel: '일정', date: '상시 신청 전환 예정', action: 'alert', alerted: true },
  { id: 'national-scholarship-2026-2', type: 'closed', agency: '한국장학재단', title: '2026년 2학기 국가장학금 2차', desc: '다음 학기(2027-1) 신청은 진행 중이에요.', dateLabel: '마감', date: '2026.8.12 종료', action: 'next', nextId: 'national-scholarship-1' },
  { id: 'youth-rent-2026', type: 'closed', agency: '서울특별시', title: '2026 서울시 청년월세 지원', desc: '2027년 모집은 공고가 나오면 알려드려요.', dateLabel: '마감', date: '2026.10.31 종료', action: 'alert', alerted: false },
  { id: 'youth-leap-account', type: 'closed', agency: '서민금융진흥원', title: '청년도약계좌 2026년 11월 가입', desc: '매월 가입 신청을 받아요. 다음 달 신청을 기다려 주세요.', dateLabel: '마감', date: '2026.11.15 종료', action: 'alert', alerted: false },
  { id: 'work-scholarship-2026-2', type: 'closed', agency: '한국장학재단', title: '2026년 2학기 국가근로장학금', desc: '학기마다 모집해요. 2027-1학기 공고를 기다리는 중이에요.', dateLabel: '마감', date: '2026.9.5 종료', action: 'alert', alerted: false },
  { id: 'culture-pass-2026', type: 'closed', agency: '문화체육관광부', title: '2026 청년 문화예술패스', desc: '올해 예산이 소진돼 조기 마감됐어요.', dateLabel: '마감', date: '2026.6.30 종료', action: 'alert', alerted: false },
  { id: 'job-seeker-allowance-2026', type: 'closed', agency: '고용노동부', title: '국민취업지원제도 2026년 하반기', desc: '연중 상시 모집으로 바뀌어 다시 신청할 수 있어요.', dateLabel: '마감', date: '2026.12.1 종료', action: 'alert', alerted: false },
  { id: 'energy-voucher', type: 'retro', agency: '산업통상자원부', title: '에너지바우처', desc: '신청 기간이 지나도 12월 말까지는 추가 신청을 받아요.', dateLabel: '추가 신청', date: '~ 2026.12.31', action: 'apply' },
  { id: 'youth-rent-special', type: 'retro', agency: '국토교통부', title: '청년월세 특별지원', desc: '신청한 달 이전 최대 3개월분까지 소급해 받을 수 있어요.', dateLabel: '소급 기간', date: '최대 3개월', action: 'apply' },
];
