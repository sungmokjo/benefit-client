// 디자인 확인용 예시 데이터입니다. 실제 공고 내용과 다를 수 있어요.
// 셀 값: [표시 문구, 판정]  판정: 'ok'(충족) | 'check'(정보 부족으로 판단 못 함) | undefined(판정 없음)

export const rows = [
  ['support', '지원 내용'],
  ['period', '신청 기간'],
  ['age', '나이'],
  ['income', '소득 기준'],
  ['documents', '필요 서류'],
  ['method', '신청 방법'],
  ['duplicate', '중복 수혜'],
];

export const savedPolicies = [
  {
    id: 'seoul-youth-rent',
    title: '서울시 청년월세 지원',
    agency: '서울특별시',
    status: 'LIKELY',
    support: ['월 최대 20만 원 · 12개월'],
    period: ['~ 2027.1.14(목)'],
    age: ['만 19~39세', 'ok'],
    income: ['중위 150% 이하', 'ok'],
    documents: ['5종 (임대차계약서 등)'],
    method: ['서울주거포털 온라인'],
    duplicate: ['등록된 제한 정보 없음'],
  },
  {
    id: 'national-scholarship-1',
    title: '국가장학금(I유형)',
    agency: '한국장학재단',
    status: 'NEEDS_INFO',
    support: ['학자금 지원구간별 차등'],
    period: ['~ 2027.1.7(목) 18:00'],
    age: ['나이 제한 없음', 'ok'],
    income: ['지원구간 9구간 이하', 'check'],
    documents: ['2~4종'],
    method: ['한국장학재단 온라인'],
    duplicate: ['등록된 제한 정보 없음'],
  },
  {
    id: 'youth-tomorrow-account',
    title: '청년내일저축계좌',
    agency: '보건복지부',
    status: 'NEEDS_INFO',
    support: ['월 10만 원 저축 시 1:1~3:1 매칭'],
    period: ['모집 공고 확인 필요'],
    age: ['만 15~39세', 'ok'],
    income: ['중위 100% 이하 + 근로소득', 'check'],
    documents: ['4종'],
    method: ['복지로 온라인·주민센터'],
    duplicate: ['등록된 제한 정보 없음'],
  },
  {
    id: 'youth-mind-health',
    title: '청년 마음건강 지원',
    agency: '보건복지부',
    status: 'UPCOMING',
    support: ['상담 바우처 최대 10회'],
    period: ['2027년 3월 예정'],
    age: ['만 19~34세', 'ok'],
    income: ['소득 기준 없음', 'ok'],
    documents: ['2종'],
    method: ['복지로 온라인'],
    duplicate: ['등록된 제한 정보 없음'],
  },
  {
    id: 'k-pass',
    title: 'K-패스 청년 교통비 환급',
    agency: '국토교통부',
    status: 'LIKELY',
    support: ['대중교통비 30% 환급'],
    period: ['상시'],
    age: ['만 19~34세', 'ok'],
    income: ['소득 기준 없음', 'ok'],
    documents: ['없음 (카드 등록)'],
    method: ['K-패스 누리집'],
    duplicate: ['지자체 교통비 지원과 중복 확인 필요', 'check'],
  },
  {
    id: 'work-scholarship-1',
    title: '국가근로장학금',
    agency: '한국장학재단',
    status: 'LIKELY',
    support: ['교내·교외 근로 시간당 장학금'],
    period: ['~ 2027.1.7(목) 18:00'],
    age: ['나이 제한 없음', 'ok'],
    income: ['지원구간 9구간 이하 우선', 'check'],
    documents: ['1~2종'],
    method: ['한국장학재단 온라인'],
    duplicate: ['국가장학금과 함께 받을 수 있음'],
  },
];

// id는 정책 상세(/benefits/:id)와 같은 값이에요.
// /compare?ids=a,b 처럼 주소에 ids가 없을 때만 이 기본 목록을 보여 줘요.
export const initialCompareIds = ['seoul-youth-rent', 'national-scholarship-1', 'youth-tomorrow-account'];
export const MAX_COMPARE = 4;
