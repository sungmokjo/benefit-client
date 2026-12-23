// 예시 데이터: 서류 검토 API가 연결되기 전까지 화면 확인용으로만 사용해요.
export const reviewPolicy = '국가장학금(I유형)';

// result: ok(형식상 이상 없음) | check(확인 필요) | missing(누락)
export const reviewResults = [
  {
    id: 'family',
    name: '가족관계증명서.pdf',
    info: '업로드 12.19 10:22 · 마스킹 완료 · 2027.1.18 자동 삭제',
    result: 'ok',
    note: '발급일 2026.12.10 · 가구원 4명이 입력 정보와 같아요',
  },
  {
    id: 'enrollment',
    name: '재학증명서.jpg',
    info: '업로드 12.19 10:24 · 마스킹 완료 · 2027.1.18 자동 삭제',
    result: 'check',
    note: '발급일이 3개월을 넘었어요(2026.8.30). 공고의 유효기간을 확인하세요.',
  },
  {
    id: 'transcript',
    name: '성적증명서',
    info: '아직 올리지 않았어요',
    result: 'missing',
    note: '직전 학기 성적 기준 확인에 필요할 수 있어요.',
  },
];

export const resultInfo = {
  ok: ['형식상 이상 없음', 'ok'],
  check: ['확인 필요', 'warn'],
  missing: ['누락', 'danger'],
};

export const privacyRules = [
  '업로드 즉시 주민등록번호 등 고유식별정보를 가려요',
  '원본 파일은 마스킹 후 바로 삭제해요',
  '마스킹본과 결과, 파일 이름은 30일 뒤 자동으로 파기해요',
];

// 서버의 결과 값별 [문구, 색]
export const resultInfoByCode = {
  MISSING: ['누락', 'danger'],
  NEEDS_CHECK: ['확인 필요', 'warn'],
  NO_ISSUE_FOUND: ['형식상 이상 없음', 'ok'],
};
