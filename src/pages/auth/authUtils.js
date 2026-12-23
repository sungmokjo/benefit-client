// 소셜 가입(U05) 화면에서 쓰는 검사 함수와 선택지입니다.

const now = new Date();
const THIS_YEAR = now.getFullYear();
const THIS_MONTH = now.getMonth() + 1;

export const yearOptions = Array.from({ length: THIS_YEAR - 1930 + 1 }, (_, i) => THIS_YEAR - i);
export const monthOptions = Array.from({ length: 12 }, (_, i) => i + 1);

// 생년월만으로 계산한 만 나이. 생일이 있는 달은 서버와 같이 생일이 아직 지나지 않은 것으로 봅니다.
export function ageFrom(year, month) {
  if (!year || !month) return null;
  return THIS_YEAR - Number(year) - (THIS_MONTH <= Number(month) ? 1 : 0);
}

export const MIN_AGE = 14;

export function isNickname(value) {
  const length = value.trim().length;
  return length >= 2 && length <= 10;
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export const providers = {
  kakao: { label: '카카오' },
  naver: { label: '네이버' },
};
