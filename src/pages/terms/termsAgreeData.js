// 약관 동의 화면(Figma U08)에서 쓰는 고정 문구와, 서버 약관을 화면 모양으로 바꾸는 함수입니다.
// 약관 항목·필수 여부·버전은 서버(API-010)가 주는 대로 보여 줘요.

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

// 필수 항목 → 만 14세 확인 → 선택 항목 순서
export function buildTermItems(terms) {
  const items = terms.map(toItem);
  return [...items.filter(t => t.required), ageItem, ...items.filter(t => !t.required)];
}
