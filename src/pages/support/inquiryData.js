// 1:1 문의 화면과 고객센터의 '내 문의'가 같이 쓰는 값과 함수입니다.

// API 주소가 없는 배포에서는 로그인도 문의도 할 수 없어서, 로그인 확인보다 먼저 봅니다.
export const isApiConfigured = !!(import.meta.env.VITE_API_BASE_URL ?? '').trim();

// 문의 유형. 이름은 내역의 categoryLabel과 같게 서버 이름을 따릅니다.
export const inquiryTypes = [
  { code: 'JUDGMENT', label: '자격 판정' },
  { code: 'BENEFIT', label: '혜택·정책 정보' },
  { code: 'APPLICATION', label: '신청·서류' },
  { code: 'ACCOUNT', label: '회원·계정' },
  { code: 'BUG', label: '오류·불편' },
  { code: 'ETC', label: '기타' },
];

export function typeLabel(code) {
  return inquiryTypes.find(type => type.code === code)?.label ?? '기타';
}

// 다른 화면이 쓰는 주소의 ?type= 값을 백엔드 유형으로 바꿉니다.
const typeParams = new Map([
  ['result', 'JUDGMENT'],
  ['policy', 'BENEFIT'],
  ['account', 'ACCOUNT'],
  ['privacy', 'ETC'],
  ['etc', 'ETC'],
]);

export function typeFromParam(param) {
  return typeParams.get(param) ?? inquiryTypes[0].code;
}

export const inquiryStatus = {
  ANSWERED: { label: '답변 완료', tone: 'ok' },
  RECEIVED: { label: '접수', tone: 'mute' },
};

// 보는 사람의 시간대와 관계없이 한국 날짜로 표시합니다. 예) '2026.12.14'
const koreaDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });

export function formatDate(iso) {
  const date = new Date(iso ?? '');
  if (Number.isNaN(date.getTime())) return '';
  const { year, month, day } = Object.fromEntries(koreaDate.formatToParts(date).map(part => [part.type, part.value]));
  return `${year}.${month}.${day}`;
}
