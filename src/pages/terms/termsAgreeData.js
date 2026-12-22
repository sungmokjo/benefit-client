// 약관 동의 화면(Figma U08)용 데이터입니다.
// 동의 항목의 이름·수집 항목·목적·보유 기간은 GET /terms 응답을 씁니다.
// 이용약관 본문은 서버에 아직 초안만 있어, 약관 및 정책 화면과 같은 파일(policyDocsData.js)에서 가져와요.
// 만 14세 확인은 서버 항목에 없어 화면에서 더하고, 문구는 Figma에 없어 임의로 채운 예시입니다(추측).

import { termsDocs } from './policyDocsData.js';

const serviceTerms = termsDocs.find(doc => doc.key === 'terms');

export const signupSteps = ['계정 만들기', '이메일 인증', '약관 동의', '내 상황 입력'];

// 임시 동의 항목: API 주소가 설정되지 않은 배포에서만 보여 줍니다. 배포에서도 백엔드에 연결되면 지우세요.
// 내용과 모양은 GET /terms 응답(2026-12-22 확인)과 같습니다.
export const placeholderTerms = [
  {
    type: 'TERMS',
    title: '서비스 이용약관',
    required: true,
    version: '2026-12-01',
    summary: '서비스 이용 조건',
    purpose: null,
    items: [],
    retention: null,
    detailUrl: '/terms/TERMS/2026-12-01',
  },
  {
    type: 'PRIVACY_REQUIRED',
    title: '개인정보 수집·이용',
    required: true,
    version: '2026-12-01',
    summary: '맞춤 혜택 판정에 필요한 정보 수집',
    purpose: '맞춤 혜택 판정',
    items: ['출생연월', '거주 지역', '가구·학력·경제·취업·주거 정보'],
    retention: '탈퇴 시 즉시 파기',
    detailUrl: '/terms/PRIVACY_REQUIRED/2026-12-01',
  },
  {
    type: 'SENSITIVE',
    title: '민감정보 처리',
    required: false,
    version: '2026-12-01',
    summary: '장애·보훈 등 민감정보를 혜택 판정에만 사용',
    purpose: '민감정보가 필요한 혜택 조건 판정',
    items: ['장애 여부', '국가보훈대상 여부', '다문화가족 여부', '북한이탈주민 여부'],
    retention: '동의 철회 또는 탈퇴 시 즉시 파기',
    detailUrl: '/terms/SENSITIVE/2026-12-01',
  },
  {
    type: 'NOTIFICATION',
    title: '맞춤 알림 수신',
    required: false,
    version: '2026-12-01',
    summary: '마감 임박·새 혜택 알림 수신',
    purpose: '마감 임박·새 혜택 알림 발송',
    items: ['알림 수신 설정', '관심 정책 목록'],
    retention: '동의 철회 또는 탈퇴 시 즉시 파기',
    detailUrl: '/terms/NOTIFICATION/2026-12-01',
  },
  {
    type: 'DOCUMENT_UPLOAD',
    title: '서류 업로드 처리',
    required: false,
    version: '2026-12-01',
    summary: '올린 서류를 신청 전에 미리 점검',
    purpose: '서류 누락·발급일·입력 정보 불일치 사전 점검',
    items: ['올린 서류 파일(검토 직후 원본 삭제)', '고유식별정보를 가린 서류 텍스트', '검토 결과'],
    retention: '직접 정한 기간(기본 30일)이 지나면 자동 파기',
    detailUrl: '/terms/DOCUMENT_UPLOAD/2026-12-01',
  },
];

const ageItem = {
  key: 'AGE',
  required: true,
  title: '만 14세 이상입니다',
  doc: {
    title: '만 14세 이상 확인',
    lead: '만 14세 미만은 법정대리인 동의 없이 가입할 수 없어요.',
    sections: [
      ['확인 내용', '본인이 만 14세 이상임을 확인합니다. 가입 후 입력한 생년월로 만 나이를 다시 확인해요.'],
    ],
  },
};

function toDoc(term) {
  if (term.type === 'TERMS') {
    return {
      title: term.title,
      lead: '혜택바로를 이용할 때 지켜야 할 기본 약속이에요.',
      sections: serviceTerms.sections.map(([head, paras], i) => [`제${i + 1}조 (${head})`, paras.join(' ')]),
      meta: `시행일 ${serviceTerms.effective} · 버전 ${serviceTerms.version}`,
    };
  }
  return {
    title: term.title,
    lead: term.summary,
    table: [
      ['수집 항목', term.items?.join(', ') || '-'],
      ['목적', term.purpose || '-'],
      ['보유 기간', term.retention || '-'],
    ],
    notice: term.required ? null : {
      title: '동의하지 않아도 가입할 수 있어요',
      body: term.type === 'SENSITIVE' ? "동의하지 않으면 관련 조건은 결과 화면에서 '확인 필요'로 표시돼요." : null,
    },
    meta: `버전 ${term.version}`,
  };
}

// GET /terms의 항목을 화면에 보여 줄 동의 항목으로 바꿉니다.
export function toAgreeItems(terms) {
  const items = terms.map(term => ({
    key: term.type,
    required: term.required,
    title: term.title,
    desc: term.type === 'SENSITIVE' ? "동의하지 않으면 관련 조건은 '확인 필요'로 표시돼요." : null,
    doc: toDoc(term),
  }));
  return [...items.filter(item => item.required), ageItem, ...items.filter(item => !item.required)];
}
