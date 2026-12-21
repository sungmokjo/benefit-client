// 로그인·회원가입 화면에서 같이 쓰는 검사 함수와 선택지입니다.

export const signupSteps = ['계정 만들기', '이메일 인증', '약관 동의', '내 상황 입력'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isEmail(value) {
  return EMAIL_RE.test(value.trim());
}

export const passwordRules = [
  { key: 'letter', label: '영문', test: v => /[A-Za-z]/.test(v) },
  { key: 'number', label: '숫자', test: v => /\d/.test(v) },
  { key: 'symbol', label: '특수문자', test: v => /[^A-Za-z0-9\s]/.test(v) },
  { key: 'length', label: '8자 이상', test: v => v.length >= 8 },
];

export function isStrongPassword(value) {
  return passwordRules.every(rule => rule.test(value));
}

const now = new Date();
const THIS_YEAR = now.getFullYear();
const THIS_MONTH = now.getMonth() + 1;

export const yearOptions = Array.from({ length: THIS_YEAR - 1930 + 1 }, (_, i) => THIS_YEAR - i);
export const monthOptions = Array.from({ length: 12 }, (_, i) => i + 1);

// 생년월만으로 계산한 만 나이. 생일이 있는 달은 생일이 지난 것으로 봅니다.
export function ageFrom(year, month) {
  if (!year || !month) return null;
  return THIS_YEAR - Number(year) - (THIS_MONTH < Number(month) ? 1 : 0);
}

export const MIN_AGE = 14;

export function isNickname(value) {
  const length = value.trim().length;
  return length >= 2 && length <= 10;
}

// jiwon.lee@example.com -> jiwon***@example.com (화면에 보여줄 때만)
export function maskEmail(email = '') {
  const [id, domain] = email.split('@');
  if (!domain) return email;
  return `${id.slice(0, Math.min(5, Math.max(1, id.length - 3)))}***@${domain}`;
}

export const providers = {
  kakao: { label: '카카오', email: 'jiwon***@kakao.com' },
  naver: { label: '네이버', email: 'jiwon***@naver.com' },
  apple: { label: 'Apple', email: 'jiwon***@privaterelay.appleid.com' },
};
