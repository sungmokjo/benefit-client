// 판정 상태 키는 API 명세의 MatchStatus(LIKELY, NEEDS_INFO, UPCOMING …)와 같아요.
export const statusLabel = {
  LIKELY: '신청 가능성 높음',
  NEEDS_INFO: '추가 정보 확인 필요',
  UPCOMING: '모집 예정',
  PARTIAL: '일부 조건 미충족',
  INELIGIBLE: '해당하지 않음',
  CLOSED: '신청 기간 종료',
};
