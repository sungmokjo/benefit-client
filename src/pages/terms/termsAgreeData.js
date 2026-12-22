// 약관 동의 화면(Figma U08)에서 쓰는 고정 문구와, 서버 약관을 화면 모양으로 바꾸는 함수입니다.
// 약관 항목·필수 여부·버전은 서버(API-010)가 주는 대로 보여 줘요.

import { termsDocs } from './policyDocsData.js';

export const requiredTypes = ['TERMS', 'PRIVACY_REQUIRED'];

export const signupSteps = ['계정 만들기', '이메일 인증', '약관 동의', '내 상황 입력'];

// 서버에는 없는 항목. 화면에서 확인만 하고 서버로 보내지 않아요.
const ageItem = {
  id: 'AGE', localOnly: true, required: true, title: '만 14세 이상입니다',
  doc: {
    title: '만 14세 이상 확인',
    lead: '만 14세 미만은 법정대리인 동의 없이 가입할 수 없어요.',
    sections: [['확인 내용', '본인이 만 14세 이상임을 확인합니다. 가입할 때 입력한 생년월로 만 나이를 다시 확인해요.']],
  },
};

// 항목별로 덧붙이는 안내 (Figma 문구)
const hints = {
  SENSITIVE: "동의하지 않으면 관련 조건은 '확인 필요'로 표시돼요.",
  DOCUMENT_UPLOAD: '업로드할 때 다시 물어봐요.',
};

function toItem(term) {
  const rows = term.items ?? [];
  return {
    id: term.type,
    version: term.version,
    required: term.required,
    title: term.title,
    desc: hints[term.type] ?? (term.required ? null : term.summary),
    doc: {
      title: term.title,
      lead: term.summary,
      table: rows.length > 0 && {
        head: ['수집 항목', '목적', '보유 기간'],
        rows: [[rows.join(', '), term.purpose ?? '-', term.retention ?? '-']],
      },
      notice: !term.required && {
        title: '동의하지 않아도 가입할 수 있어요',
        body: '동의한 뒤에도 마이페이지 > 개인정보 관리에서 언제든 철회할 수 있어요.',
      },
    },
  };
}

// 전에 동의한 항목을 체크해 둡니다. 필수 약관은 버전이 바뀌었으면 다시 확인하도록 비워 둬요.
export function initialChecked(items, consents) {
  return Object.fromEntries(items.map(t => {
    const saved = consents.find(c => c.type === t.id);
    return [t.id, !!saved?.agreed && (!t.required || saved.version === t.version)];
  }));
}

// 서버로 보낼 동의. 선택 항목은 바꾼 것만 보내서, 건드리지 않은 동의가 철회되거나 새로 저장되지 않게 해요.
export function consentsToSend(items, consents, checked) {
  return items
    .filter(t => !t.localOnly)
    .filter(t => t.required || !!checked[t.id] !== !!consents.find(c => c.type === t.id)?.agreed)
    .map(t => ({ type: t.id, version: t.version, agreed: !!checked[t.id] }));
}

// 필수 약관이 빠진 응답으로 화면을 그리면 동의 없이 다음 단계로 넘어갈 수 있어서 미리 확인해요.
export function hasRequiredTerms(terms) {
  return requiredTypes.every(type => terms?.some(t => t.type === type && t.required));
}

// 필수 항목 → 만 14세 확인 → 선택 항목 순서
export function buildTermItems(terms) {
  const items = terms.map(toItem);
  return [...items.filter(t => t.required), ageItem, ...items.filter(t => !t.required)];
}

// API 주소가 없는 배포에서만 보여 주는 예시 약관입니다(서버 응답과 같은 모양).
export const placeholderTerms = {
  data: {
    items: [
      { type: 'TERMS', required: true, title: '서비스 이용약관', summary: '서비스 이용 조건' },
      {
        type: 'PRIVACY_REQUIRED', required: true, title: '개인정보 수집·이용', summary: '맞춤 혜택 판정에 필요한 정보 수집',
        items: ['출생연월', '거주 지역', '가구·학력·경제·취업·주거 정보'], purpose: '맞춤 혜택 판정', retention: '탈퇴 시 즉시 파기',
      },
      {
        type: 'SENSITIVE', required: false, title: '민감정보 처리', summary: '장애·보훈 등 민감정보를 혜택 판정에만 사용',
        items: ['장애 여부', '국가보훈대상 여부', '다문화가족 여부', '북한이탈주민 여부'],
        purpose: '민감정보가 필요한 혜택 조건 판정', retention: '동의 철회 또는 탈퇴 시 즉시 파기',
      },
      {
        type: 'NOTIFICATION', required: false, title: '맞춤 알림 수신', summary: '마감 임박·새 혜택 알림 수신',
        items: ['알림 수신 설정', '관심 정책 목록'], purpose: '마감 임박·새 혜택 알림 발송', retention: '동의 철회 또는 탈퇴 시 즉시 파기',
      },
      {
        type: 'DOCUMENT_UPLOAD', required: false, title: '서류 업로드 처리', summary: '올린 서류를 신청 전에 미리 점검',
        items: ['올린 서류 파일(검토 직후 원본 삭제)', '고유식별정보를 가린 서류 텍스트', '검토 결과'],
        purpose: '서류 누락·발급일·입력 정보 불일치 사전 점검', retention: '직접 정한 기간(기본 30일)이 지나면 자동 파기',
      },
    ],
  },
};

export const placeholderTermsDoc = {
  data: {
    content: termsDocs.find(doc => doc.key === 'terms').sections
      .map(([head, paras], i) => `제${i + 1}조 (${head})\n${paras.join(' ')}`)
      .join('\n\n'),
  },
};
