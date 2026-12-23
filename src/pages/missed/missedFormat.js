// 보는 사람의 시간대와 관계없이 한국 시간으로 표시합니다.
const koreaFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

function koreaDateParts(time) {
  const { year, month, day, hour, minute } = Object.fromEntries(koreaFormat.formatToParts(time).map(p => [p.type, p.value]));
  return { date: `${year}.${month}.${day}`, clock: `${hour}:${minute}` };
}

// 날짜가 없거나 읽을 수 없으면 null
function toTime(iso) {
  const time = new Date(iso ?? '').getTime();
  return Number.isNaN(time) ? null : time;
}

// 카드의 실제 상태: upcoming(모집 예정) | open(모집 중) | closed(신청 기간 종료)
// 목록을 받은 뒤에 모집이 시작되거나 끝날 수 있어 모집 예정 목록은 날짜로 다시 확인합니다.
export function getPeriodState({ applyPeriod }, tab) {
  if (tab === 'closed') return 'closed';
  const start = toTime(applyPeriod?.start);
  // 상시 신청은 종료 시각을 보지 않고, 시작일이 남아 있을 때만 모집 예정입니다.
  if (applyPeriod?.alwaysOpen) return start !== null && start > Date.now() ? 'upcoming' : 'open';
  const end = toTime(applyPeriod?.end);
  if (end !== null && end < Date.now()) return 'closed';
  return start !== null && start <= Date.now() ? 'open' : 'upcoming';
}

// 종료된 정책의 종료 시각. 아직 오지 않은 날짜는 '종료'라고 쓸 수 없어 모르는 것으로 봅니다.
function toPastEnd(applyPeriod) {
  const end = toTime(applyPeriod?.end);
  return end !== null && end <= Date.now() ? end : null;
}

// '2027.3.2 시작'. 오늘 남은 일정이면 '오늘 09:00 시작'
function dateText(time, action) {
  const { date, clock } = koreaDateParts(time);
  const isLaterToday = time > Date.now() && date === koreaDateParts(Date.now()).date;
  return `${isLaterToday ? `오늘 ${clock}` : date} ${action}`;
}

export function formatSchedule({ applyPeriod }, state) {
  const { start, end, text, alwaysOpen } = applyPeriod ?? {};
  if (state === 'closed') {
    const pastEnd = toPastEnd(applyPeriod);
    return pastEnd === null ? text || '종료일 확인 필요' : dateText(pastEnd, '종료');
  }
  if (state === 'open' && alwaysOpen) return '상시 신청';
  if (state === 'open' && toTime(end) !== null) return dateText(toTime(end), '마감');
  return toTime(start) === null ? text || '일정 미정' : dateText(toTime(start), '시작');
}

// 모집 예정은 시작이 가까운 순, 종료는 최근에 끝난 순. 날짜를 모르거나 그사이 끝난 정책은 뒤로 보냅니다.
// 시작일 없이 모집 중인 상시 정책은 지금 시작한 것으로 보아 모집 중끼리 모이게 합니다.
export function sortPolicies(policies, tab) {
  const orderOf = policy => {
    if (tab === 'closed') return -(toPastEnd(policy.applyPeriod) ?? -Infinity);
    const state = getPeriodState(policy, tab);
    if (state === 'closed') return Infinity;
    return toTime(policy.applyPeriod?.start) ?? (state === 'open' ? Date.now() : Infinity);
  };
  return policies
    .map(policy => ({ policy, order: orderOf(policy) }))
    .sort((a, b) => (a.order === b.order ? 0 : a.order - b.order))
    .map(({ policy }) => policy);
}

// 실제로 예약된 알림만 약속합니다. 다음 모집이 별도 정책으로 등록되면 알림이 가지 않아 '이 정책에'라고 씁니다.
export function savedMessage({ scheduledAlerts, alertsSkippedReason }, state) {
  if (alertsSkippedReason === 'NOTIFICATION_CONSENT_OFF') {
    return '관심 정책에 담았어요. 알림을 받으려면 마이페이지에서 알림 수신에 동의해 주세요';
  }
  const hasAlert = type => scheduledAlerts?.some(alert => alert.type === type);
  if (hasAlert('APPLY_START')) {
    return `관심 정책에 담았어요. ${hasAlert('DEADLINE') ? '모집이 시작될 때와 마감 전에' : '모집이 시작되면'} 알려드릴게요`;
  }
  if (state === 'closed') return '관심 정책에 담았어요. 알림 설정이 켜져 있으면 이 정책에 다음 모집 일정이 올라올 때 알려드려요';
  if (hasAlert('DEADLINE')) return '관심 정책에 담았어요. 마감 전에 알려드릴게요';
  if (alertsSkippedReason === 'NO_SCHEDULE') return '관심 정책에 담았어요. 일정이 확인되지 않아 알림은 예약되지 않았어요';
  return '관심 정책에 담았어요';
}
