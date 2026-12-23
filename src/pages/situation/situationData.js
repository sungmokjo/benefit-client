// 상황 입력 화면(Figma U09)의 질문입니다. serverStep은 서버의 단계 이름이에요.
// 서버가 질문을 주는 단계는 서버 질문으로 바뀌어요(situationApi.js).
// Figma에는 3단계(학업)만 그려져 있어서, 3단계 질문·선택지·안내 문구는 Figma 그대로이고
// 나머지 단계(기본 정보, 가구, 일자리, 주거, 소득·재산, 추가 상황)의 질문과 '왜 묻나요?' 설명은 임의로 만든 예시입니다(추측).

import { MIN_AGE, yearOptions } from '../auth/authUtils.js';
import { regions } from './regionData.js';

// 가입할 때 고를 수 있는 연도와 같아요. 만 14세가 될 수 없는 연도만 빼요.
const years = yearOptions.filter(year => year <= new Date().getFullYear() - MIN_AGE).map(String);
const months = Array.from({ length: 12 }, (_, i) => `${i + 1}`);

// 서버 질문의 '왜 묻나요?' 설명이에요. 서버가 설명(helpText)을 주면 그 설명을 먼저 써요.
export const serverWhy = {
  gender: '성별이 조건인 정책이 있어요.',
  householdSize: '기준중위소득은 가구원 수에 따라 달라져요. 본인을 포함해 세어 주세요.',
  householdType: '한부모·다자녀·조손 가구처럼 가구 형태가 조건인 정책이 있어요.',
  separateHousehold: '부모님과 세대가 분리됐는지에 따라 소득을 합쳐서 보는 범위가 달라지는 정책이 있어요.',
  educationLevel: '최종 학력이 조건인 정책이 있어요.',
  enrollmentStatus: '장학금은 학적 상태에 따라 신청 자격이 달라져요.',
  schoolType: '학교 유형마다 지원하는 장학금이 달라요.',
  grade: '학년 제한이 있는 장학금과 연수 지원이 있어요.',
  householdMonthlyIncome: '기준중위소득 대비 비율로 지원 여부를 판단해요. 가구원 전체의 세전 월평균 소득을 합쳐서 입력해 주세요.',
  recognizedIncome: '소득에, 재산을 월 소득으로 바꾼 금액을 더한 값이에요. 복지로 모의계산으로 확인할 수 있고, 모르면 ‘모름’을 골라 주세요.',
  assetRange: '일부 정책은 소득과 함께 재산 기준도 봐요.',
  kosafBracket: '한국장학재단이 소득과 재산을 보고 정해 알려 주는 구간이에요. 이 구간이 조건인 장학금이 있어요.',
  employmentStatus: '구직 활동 지원금은 미취업 상태가 조건이에요.',
  employmentStartYearMonth: '일을 시작한 지 얼마나 됐는지가 조건인 정책이 있어요.',
  housingType: '월세 지원, 전세 대출 이자 지원은 주거 형태가 조건이에요.',
  homeless: '무주택 여부가 조건인 주거 정책이 많아요.',
  monthlyRentRange: '월세 금액이 조건인 주거 정책이 있어요.',
  maritalStatus: '신혼부부 주거 지원처럼 혼인 여부가 조건인 정책이 있어요.',
  marriageYear: '신혼부부 정책은 혼인한 지 몇 년이 됐는지를 함께 봐요.',
  childCount: '자녀 수가 조건인 정책이 있어요.',
};

export const steps = [
  {
    key: 'basic', serverStep: 'BASIC', label: '기본 정보', title: '기본 정보',
    questions: [
      {
        id: 'birth', type: 'select', title: '언제 태어났나요?',
        why: '청년 정책은 대부분 만 19~34세처럼 나이 조건이 있어요. 생년월로 만 나이를 계산해요.',
        fields: [
          { name: 'birthYear', label: '년', options: years },
          { name: 'birthMonth', label: '월', options: months },
        ],
      },
      {
        id: 'region', type: 'select', title: '어디에 살고 있나요?',
        why: '지자체 정책은 주민등록상 거주 지역이 조건이에요.',
        fields: [
          { name: 'sido', label: '시·도', options: Object.keys(regions) },
          { name: 'sigungu', label: '시·군·구', dependsOn: 'sido' },
        ],
      },
      {
        id: 'marriage', title: '혼인 상태를 알려주세요',
        why: '신혼부부 주거 지원처럼 혼인 여부가 조건인 정책이 있어요.',
        options: ['미혼', '기혼', '응답 안 함'], cols: 3,
      },
    ],
  },
  {
    key: 'family', serverStep: 'HOUSEHOLD', label: '가구', title: '가구',
    questions: [
      {
        id: 'familySize', title: '함께 사는 가구원은 몇 명인가요?',
        why: '기준중위소득은 가구원 수에 따라 달라져요. 본인을 포함해 세어 주세요.',
        options: ['1인 가구', '2인 가구', '3인 가구', '4인 가구', '5인 이상'], cols: 5,
      },
      {
        id: 'livingWith', title: '누구와 함께 살고 있나요?',
        why: '부모님과 같이 살면 부모님 소득까지 합쳐서 보는 정책이 많아요.',
        options: ['부모님과 함께', '혼자', '배우자·자녀와 함께', '형제·친척과 함께', '기타', '응답 안 함'], cols: 3,
      },
    ],
  },
  {
    key: 'school', serverStep: 'EDUCATION', label: '학업', title: '학업 상태',
    questions: [
      {
        id: 'schoolStatus', title: '현재 학업 상태를 알려주세요',
        why: '장학금은 학적 상태에 따라 신청 자격이 달라져요.',
        note: '국가장학금·근로장학금은 신청 학기에 재학 중이어야 해요. 휴학 중이면 복학 예정 학기로 판단해요.',
        options: ['재학 중', '휴학 중', '졸업 예정', '졸업', '해당 없음', '모름 / 응답 안 함'], cols: 3,
      },
      {
        id: 'schoolType', title: '어떤 학교에 다니나요?',
        why: '학교 유형마다 지원하는 장학금이 달라요.',
        options: ['4년제 대학', '전문대학', '대학원', '사이버·방송통신대', '기타', '응답 안 함'], cols: 3,
        skipIf: a => ['해당 없음', '모름 / 응답 안 함'].includes(a.schoolStatus),
      },
      {
        id: 'grade', title: '몇 학년인가요?',
        why: '학년 제한이 있는 장학금과 연수 지원이 있어요.',
        options: ['1학년', '2학년', '3학년', '4학년', '5학년 이상', '응답 안 함'], cols: 6,
        skipIf: a => ['해당 없음', '모름 / 응답 안 함', '졸업'].includes(a.schoolStatus),
      },
      {
        id: 'gpa', title: '직전 학기 성적', optional: true,
        why: '성적 기준(예: 100점 만점에 80점 이상)이 있는 장학금을 걸러내요.',
        options: ['80점(B0) 이상', '70점(C0) 이상', '70점 미만', '신입생·편입생', '모름 / 응답 안 함'], cols: 5,
        skipIf: a => ['해당 없음', '모름 / 응답 안 함', '졸업'].includes(a.schoolStatus),
      },
    ],
  },
  {
    key: 'job', serverStep: 'EMPLOYMENT', label: '일자리', title: '일자리',
    questions: [
      {
        id: 'jobStatus', title: '지금 일하고 있나요?',
        why: '구직 활동 지원금은 미취업 상태가 조건이에요.',
        options: ['일하지 않음 (구직 중)', '일하지 않음 (구직 안 함)', '아르바이트', '정규직·계약직', '자영업·프리랜서', '응답 안 함'], cols: 3,
      },
      {
        id: 'insurance', title: '고용보험에 가입되어 있나요?', optional: true,
        why: '국민취업지원제도 등은 고용보험 가입 이력을 함께 봐요.',
        options: ['가입 중', '가입 이력 있음', '가입한 적 없음', '모름'], cols: 4,
      },
    ],
  },
  {
    key: 'house', serverStep: 'HOUSING', label: '주거', title: '주거',
    questions: [
      {
        id: 'houseType', title: '지금 사는 집은 어떤 형태인가요?',
        why: '월세 지원, 전세 대출 이자 지원은 주거 형태가 조건이에요.',
        options: ['월세', '전세', '자가 (본인·가족 소유)', '기숙사', '무상 거주', '응답 안 함'], cols: 3,
      },
      {
        id: 'ownHouse', title: '본인이나 가구원이 집을 가지고 있나요?',
        why: '무주택 여부가 조건인 주거 정책이 많아요.',
        options: ['무주택', '주택 보유', '모름'], cols: 3,
      },
    ],
  },
  {
    key: 'income', serverStep: 'ECONOMY', label: '소득·재산', title: '소득·재산',
    questions: [
      {
        id: 'incomeBand', title: '가구의 월 소득은 어느 정도인가요?',
        why: '기준중위소득 대비 비율로 지원 여부를 판단해요. 정확한 금액 대신 구간만 받아요.',
        note: '가구 소득·재산 구간은 암호화해서 저장해요.',
        options: ['200만 원 미만', '200~400만 원', '400~600만 원', '600~800만 원', '800만 원 이상', '모름 / 응답 안 함'], cols: 3,
      },
      {
        id: 'assetBand', title: '가구의 재산(집·예금 등)은 어느 정도인가요?', optional: true,
        why: '일부 정책은 소득과 함께 재산 기준도 봐요.',
        options: ['1억 원 미만', '1~3억 원', '3~5억 원', '5억 원 이상', '모름 / 응답 안 함'], cols: 5,
      },
    ],
  },
  {
    key: 'extra', serverStep: 'OTHER', label: '추가 상황', title: '추가 상황',
    questions: [
      {
        id: 'extra', title: '해당하는 상황을 모두 골라 주세요', optional: true, multiple: true,
        why: '특정 대상만 받을 수 있는 정책을 더 찾아볼 수 있어요. 민감정보는 동의한 경우에만 써요.',
        options: ['한부모 가정', '다문화 가정', '장애가 있음', '기초생활수급·차상위', '국가유공자 가족', '해당 없음'], cols: 3,
      },
    ],
  },
];
