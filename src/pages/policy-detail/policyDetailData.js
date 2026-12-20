// 디자인 확인용 예시 데이터입니다. 실제 공고 내용과 다를 수 있어요.
// 나중에 정책 상세 API가 생기면 이 파일을 API 호출로 바꾸면 됩니다.

export const policies = {
  'national-scholarship-1': {
    id: 'national-scholarship-1',
    title: '2027학년도 1학기 국가장학금(I유형)',
    agency: '한국장학재단 · 교육부',
    category: '장학금',
    path: [['맞춤 혜택', '/benefits'], ['장학금', '/benefits'], ['정책 상세']],
    status: 'check', // eligible | check | ineligible
    dday: 19,
    tags: ['장학금', '온라인 신청'],
    summary: [
      { icon: 'wallet', label: '지원 내용', value: '등록금 범위 내 차등 지원', note: '학자금 지원구간에 따라 금액이 달라져요' },
      { icon: 'calendar', label: '학생 신청', value: '2026.11.24 09:00 ~ 2027.1.7 18:00' },
      { icon: 'doc', label: '서류·가구원 동의 마감', value: '2027.1.14(목) 18:00', note: '학생 신청과 마감이 달라요' },
      { icon: 'building', label: '신청처', value: '한국장학재단 누리집', note: '온라인 신청' },
    ],
    nextAction: {
      title: '학자금 지원구간만 확인되면 신청할 수 있어요',
      steps: [
        { title: '1월 7일(목) 18시까지 신청', desc: '한국장학재단 누리집' },
        { title: '1월 14일(목) 18시까지 서류·가구원 동의', desc: '부모님 동의 필요' },
        { title: '재단이 지원구간 통지', desc: '문자로 안내해요' },
      ],
    },
    aiSummary: [
      '대학 등록금 부담을 덜어 주는 장학금으로, 가구 소득·재산으로 정해지는 학자금 지원구간에 따라 금액이 달라져요.',
      '이번 학기 신청은 2027년 1월 7일 18시까지이고, 서류 제출과 가구원 정보제공 동의는 1월 14일 18시까지예요.',
      '신청 뒤 재단이 소득을 조사해 지원구간을 알려주고, 성적 등 기준을 충족하면 등록금에서 차감돼요.',
    ],
    criteria: [
      { result: 'pass', title: '대한민국 국적의 국내 대학 재학생', input: '입력: 4년제 대학 3학년 재학' },
      { result: 'pass', title: '직전 학기 12학점 이상 이수, 80점 이상', input: '입력: 80점(B0) 이상' },
      { result: 'check', title: '학자금 지원구간 9구간 이하', input: '재단이 소득인정액으로 산정해요. 통지받은 구간이 없어요.' },
    ],
    criteriaSource: '원문: "학자금 지원구간 1~9구간 해당자 … 직전학기 성적 기준 충족자" — 2027-1 국가장학금 공고',
    steps: [
      { title: '누리집 로그인', desc: '한국장학재단 회원가입·로그인' },
      { title: '장학금 신청', desc: '1.7(목) 18:00까지' },
      { title: '서류 제출·가구원 동의', desc: '1.14(목) 18:00까지' },
      { title: '소득 조사·결과 확인', desc: '재단이 문자로 안내' },
    ],
    documents: [
      { name: '가족관계증명서', done: true },
      { name: '재학증명서', done: true },
      { name: '가구원 정보제공 동의', done: false },
      { name: '성적증명서(해당 시)', done: false },
    ],
    schedule: [
      { dday: 19, title: '학생 신청 마감', date: '2027.1.7(목) 18:00' },
      { dday: 26, title: '서류 제출·가구원 동의 마감', date: '2027.1.14(목) 18:00' },
    ],
    applyLabel: '한국장학재단에서 신청하기',
    source: { name: '정부24 공공서비스(혜택) 정보', updated: '2026.11.20', collected: '12.19', reviewed: '12.18' },
  },
};

export const defaultPolicyId = 'national-scholarship-1';
