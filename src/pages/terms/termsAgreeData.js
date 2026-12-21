// 약관 동의 화면(Figma U08)용 임시 데이터입니다.
// 항목 이름·설명·개인정보 표는 Figma 그대로이고,
// 만 14세·민감정보·알림 문서 본문은 Figma에 없어 임의로 채운 예시입니다(추측).
// 서비스 이용약관 본문과 시행일·버전은 약관 및 정책 화면과 같은 파일(policyDocsData.js)에서 가져와요.

import { termsDocs } from './policyDocsData.js';

const serviceTerms = termsDocs.find(doc => doc.key === 'terms');

export const signupSteps = ['계정 만들기', '이메일 인증', '약관 동의', '내 상황 입력'];

export const termItems = [
  { id: 'service', required: true, title: '서비스 이용약관', doc: 'service' },
  { id: 'privacy', required: true, title: '개인정보 수집·이용 동의', doc: 'privacy' },
  { id: 'age', required: true, title: '만 14세 이상입니다', doc: 'age' },
  {
    id: 'sensitive', required: false, title: '민감정보(장애·질병 등) 처리 동의', doc: 'sensitive',
    desc: "동의하지 않으면 관련 조건은 '확인 필요'로 표시돼요.",
  },
  { id: 'file', required: false, title: '서류 사전 검토를 위한 파일 처리 동의', desc: '업로드할 때 다시 물어봐요.' },
  {
    id: 'alarm', required: false, title: '맞춤 정책·신청 일정 알림 수신',
    desc: '이메일 · 앱 푸시 (밤 9시~아침 8시에는 보내지 않아요)',
  },
];

export const termDocs = {
  privacy: {
    title: '개인정보 수집·이용 동의',
    required: true,
    lead: '판정에 필요한 항목만 수집해요. 주민등록번호는 받지 않아요.',
    table: {
      head: ['수집 항목', '목적', '보유 기간'],
      rows: [
        ['이메일, 생년월', '회원 식별, 만 나이 계산', '탈퇴 시까지'],
        ['거주 지역, 가구원 수, 학업·취업·주거 상태', '맞춤 정책 판정', '탈퇴 시까지'],
        ['가구 소득·재산 구간 (암호화 저장)', '소득 기준 비교', '탈퇴 시까지'],
        ['서비스 이용 기록', '부정 이용 방지', '3개월'],
      ],
    },
    notice: {
      title: '동의를 철회할 수 있어요',
      body: '마이페이지 > 개인정보 관리에서 언제든 철회할 수 있고, 철회하면 해당 정보는 지체 없이 파기해요.',
    },
  },
  service: {
    title: '서비스 이용약관',
    required: true,
    lead: '혜택바로를 이용할 때 지켜야 할 기본 약속이에요.',
    sections: serviceTerms.sections.map(([head, paras], i) => [`제${i + 1}조 (${head})`, paras.join(' ')]),
  },
  age: {
    title: '만 14세 이상 확인',
    required: true,
    lead: '만 14세 미만은 법정대리인 동의 없이 가입할 수 없어요.',
    sections: [
      ['확인 내용', '본인이 만 14세 이상임을 확인합니다. 가입 후 입력한 생년월로 만 나이를 다시 확인해요.'],
    ],
  },
  sensitive: {
    title: '민감정보 처리 동의',
    required: false,
    lead: '장애·질병처럼 일부 정책 판정에 필요한 정보예요.',
    table: {
      head: ['수집 항목', '목적', '보유 기간'],
      rows: [
        ['장애 여부·등급, 만성질환 여부', '관련 정책 조건 판정', '탈퇴 또는 철회 시까지'],
      ],
    },
    notice: {
      title: '동의하지 않아도 가입할 수 있어요',
      body: "동의하지 않으면 관련 조건은 결과 화면에서 '확인 필요'로 표시돼요.",
    },
  },
};

export const termsMeta = `시행일 ${serviceTerms.effective} · 버전 ${serviceTerms.version}`;
