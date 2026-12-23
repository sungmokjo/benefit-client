// 고객센터 목업 데이터 (Figma U22)
import { typeLabel } from './inquiryData.js';

// 임시 FAQ: API 주소가 설정되지 않은 배포에서만 보여 줍니다. 배포에서도 백엔드에 연결되면 지우세요.
// 모양은 GET /faqs 응답과 같습니다. 첫 번째 답변만 Figma 문구이고, 나머지는 임시로 쓴 문구예요.
export const placeholderFaqs = [
  {
    faqId: 1,
    category: 'result',
    categoryLabel: '판정 결과',
    question: '‘추가 정보 확인 필요’는 무슨 뜻인가요?',
    answer: '입력한 정보만으로는 조건을 판단할 수 없다는 뜻이에요. 정보가 없으면 추정하지 않고 확인 필요로 표시해요. 보완 질문에 답하면 다시 판정해요.',
  },
  {
    faqId: 2,
    category: 'result',
    categoryLabel: '판정 결과',
    question: '신청 가능성이 높으면 꼭 받을 수 있나요?',
    answer: '아니에요. 신청 가능성은 입력한 정보로 계산한 참고 결과예요. 최종 지원 여부는 담당 기관 심사로 결정돼요.',
  },
  {
    faqId: 3,
    category: 'result',
    categoryLabel: '판정 결과',
    question: '학자금 지원구간을 모르면 어떻게 하나요?',
    answer: '‘모름’을 고르면 소득 조건이 있는 정책은 확인 필요로 표시해요. 한국장학재단 누리집에서 지원구간을 확인한 뒤 내 정보에 입력하면 다시 판정해요.',
  },
  {
    faqId: 4,
    category: 'privacy',
    categoryLabel: '개인정보',
    question: '입력한 소득 정보는 안전하게 보관되나요?',
    answer: '정확한 금액이 아니라 구간으로만 저장하고, 판정에만 써요. 탈퇴하거나 동의를 철회하면 바로 파기해요. 자세한 내용은 개인정보 처리방침을 확인해 주세요.',
  },
  {
    faqId: 5,
    category: 'policy',
    categoryLabel: '정책 정보',
    question: '정책 정보가 틀린 것 같아요.',
    answer: `1:1 문의에서 ‘${typeLabel('BENEFIT')}’를 골라 알려 주세요. 담당자가 공고 원문과 비교해 고쳐요.`,
  },
  {
    faqId: 6,
    category: 'account',
    categoryLabel: '회원·계정',
    question: '로그인 방식을 바꿀 수 있나요?',
    answer: '아니요, 바꿀 수 없어요. 가입할 때 쓴 소셜 계정(카카오 또는 네이버) 하나로만 로그인할 수 있어요.',
  },
  {
    faqId: 7,
    category: 'alert',
    categoryLabel: '알림',
    question: '알림을 받는 시간을 바꾸고 싶어요.',
    answer: '알림 받는 시간은 바꿀 수 없어요. 마이페이지 > 알림 설정에서 알림 종류별로 켜고 끌 수 있어요.',
  },
];

// 임시 '내 문의': 임시 FAQ와 같은 배포에서만 보여 줍니다. 모양은 GET /me/inquiries 응답과 같습니다.
export const placeholderInquiries = {
  data: [
    { inquiryId: 2, status: 'ANSWERED', createdAt: '2026-12-14T09:00:00+09:00', title: '소득 구간을 모를 때는 어떻게 하나요?' },
    { inquiryId: 1, status: 'RECEIVED', createdAt: '2026-12-18T09:00:00+09:00', title: '알림 시간을 바꾸고 싶어요' },
  ],
};
