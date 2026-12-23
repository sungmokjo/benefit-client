import { ddayText } from '../main/homeData.js';

// 서버가 준 주소라도 javascript: 같은 주소가 링크가 되지 않게 http·https만 통과시킵니다.
// 'https://gov.kr@evil.example'처럼 @ 앞에 다른 주소를 적어 속이는 링크도 막습니다.
export function toSafeUrl(value) {
  try {
    const url = new URL(value);
    if (url.username || url.password) return null;
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

// 보는 사람의 시간대와 관계없이 한국 시간으로 표시합니다.
const koreaFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

// '2027-01-07T18:00:00+09:00' → { date: '2027.1.7', time: '18:00' }. 읽을 수 없으면 null
function koreaDateParts(iso) {
  const date = new Date(iso ?? '');
  if (Number.isNaN(date.getTime())) return null;
  const { year, month, day, hour, minute } = Object.fromEntries(koreaFormat.formatToParts(date).map(p => [p.type, p.value]));
  return { date: `${year}.${month}.${day}`, time: `${hour}:${minute}` };
}

export function formatDate(iso) {
  return koreaDateParts(iso)?.date ?? '';
}

// 신청 기간·일정 문구. 시작이나 끝이 없으면 서버가 준 원문(text)을 먼저 씁니다.
export function formatPeriod(period) {
  const { start, end, text, alwaysOpen } = period ?? {};
  const from = koreaDateParts(start);
  const to = koreaDateParts(end);
  if (from && to) return `${from.date} ${from.time} ~ ${to.date} ${to.time}`;
  if (text) return text;
  if (alwaysOpen) return '상시 신청';
  if (from) return `${from.date} ${from.time}부터`;
  if (to) return `${to.date} ${to.time}까지`;
  return '';
}

// 서버는 문의처를 '이름/전화번호||이름/전화번호'로 줘요. → ['이름 전화번호', ...]
export function contactLines(contact) {
  const lines = (contact ?? '').split('||').map(item => {
    const parts = item.split('/').map(part => part.trim()).filter(Boolean);
    const phone = parts.at(-1);
    // 이름과 번호에 같은 글이 들어 있으면 한 번만 보여 줘요.
    if (parts.length === 2 && parts[0] === phone) return phone;
    if (parts.length > 1 && /^[\d\s()~,-]+$/.test(phone)) return `${parts.slice(0, -1).join('/')} ${phone}`;
    return item.trim();
  });
  return [...new Set(lines.filter(Boolean))];
}

export function isBeforeStart({ applyPeriod }) {
  return new Date(applyPeriod?.start ?? '').getTime() > Date.now();
}

// 마감이 지나면 서버가 dDay를 비워 보내서 종료 시각으로도 확인합니다. 상시 신청은 종료 시각을 보지 않습니다.
export function isAfterEnd({ applyPeriod }) {
  if (applyPeriod?.alwaysOpen) return false;
  return new Date(applyPeriod?.end ?? '').getTime() < Date.now();
}

export function deadlineOf(card, { isClosed, isUpcoming }) {
  if (isClosed) return { text: '마감', tone: 'plain' };
  if (isUpcoming) return { text: '모집 예정', tone: 'plain' };
  const text = ddayText(card);
  if (!text.startsWith('D-')) return { text, tone: 'plain' };
  return { text, tone: card.dDay <= 7 ? 'urgent' : 'dday' };
}

// 신청 링크. 막힌 주소일 때 officialSite가 빠져서 올 수도 있어, 상세 응답의 applyUrl로 대신하지 않습니다. (백엔드 확인 중)
export function getApplyUrl(officialSite) {
  if (officialSite?.allowed !== true) return null;
  return toSafeUrl(officialSite.healthy === false ? officialSite.fallbackUrl : officialSite.url);
}

function alertLabel({ type, offsetDays }) {
  if (type === 'APPLY_START') return '신청 시작일';
  if (type === 'DEADLINE' && offsetDays > 0) return `마감 ${offsetDays}일 전`;
  if (type === 'DEADLINE') return '마감일';
  return null;
}

// 관심 정책으로 저장했을 때 실제로 예약된 알림만 안내합니다.
export function alertMessage({ scheduledAlerts, alertsSkippedReason } = {}) {
  if (scheduledAlerts?.length > 0) {
    const labels = [...new Set(scheduledAlerts.map(alertLabel).filter(Boolean))];
    return labels.length > 0 ? `${labels.join(', ')}에 알려드려요.` : '일정에 맞춰 알려드려요.';
  }
  if (alertsSkippedReason === 'NOTIFICATION_CONSENT_OFF') return '알림 수신에 동의하지 않아 일정 알림은 보내지 않아요.';
  if (alertsSkippedReason === 'NO_SCHEDULE') return '정해진 일정이 없어 알림은 보내지 않아요. 공식 일정을 확인해 주세요.';
  return '';
}
