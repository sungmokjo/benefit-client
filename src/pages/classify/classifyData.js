// 분류 결과 요약 화면(Figma U10)용 임시 데이터입니다.
// 숫자와 문구는 Figma 그대로이고, 실제로는 상황 입력 결과로 계산해야 합니다.
// 각 버튼이 가는 주소(목록 보기 → /benefits 등)는 추측이에요.

export const classifyResult = {
  userName: '지원',
  checkedCount: 1284,
  tags: ['대학생', '청년', '4인 가구', '월세 거주'],
  groups: [
    {
      key: 'ready', tone: 'ok', title: '바로 신청할 수 있어요', count: 12,
      desc: '나이·지역·학업 등 조건을 모두 충족한 정책이에요.',
      action: '목록 보기', to: '/benefits', primary: true,
    },
    {
      key: 'more', tone: 'warn', title: '정보를 조금 더 알려주세요', count: 7,
      desc: '입력하지 않은 조건이 있어서 아직 판단하지 못했어요. 질문 3개면 다시 판정해요.',
      action: '질문 답하기', to: '/situation?step=6',
    },
    {
      key: 'soon', tone: 'info', title: '곧 모집해요', count: 4,
      desc: '모집이 시작되면 알림으로 알려드려요.',
      action: '일정 보기', to: '/application-schedule',
    },
  ],
};
