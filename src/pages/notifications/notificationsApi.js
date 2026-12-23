import { api } from '../../api/memberApi.js';

const PAGE_SIZE = 50;
const MAX_PAGES = 20;

// SiteLayout.jsx의 알림 배지가 같은 이름의 이벤트를 듣고 안 읽은 수를 다시 불러와요.
const READ_EVENT = 'hb:notifications-read';

// type: [탭, 이름, policyId가 없을 때 갈 화면]
const typeInfo = {
  APPLY_START: ['schedule', '일정', '/application-schedule'],
  DEADLINE: ['schedule', '일정', '/application-schedule'],
  EXTRA_DEADLINE: ['schedule', '일정', '/application-schedule'],
  DOCUMENT_REMINDER: ['schedule', '일정', '/mypage?tab=documents'],
  NEW_MATCH: ['new', '새 맞춤 정책', '/benefits'],
  REAPPLY: ['schedule', '일정', '/benefits'],
  POLICY_CHANGED: ['change', '정책 변경', null],
  RESULT_ANNOUNCEMENT: ['schedule', '일정', '/mypage?tab=applications'],
  INQUIRY_ANSWERED: ['inquiry', '문의 답변', '/support/inquiry'],
};

const seoulFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function seoulParts(date) {
  return Object.fromEntries(seoulFormat.formatToParts(date).map(part => [part.type, part.value]));
}

const dayKey = parts => `${parts.year}-${parts.month}-${parts.day}`;

// 오늘·어제도 보는 사람의 시간대가 아니라 한국 시간으로 판단해요.
function formatTime(createdAt, now) {
  const date = new Date(typeof createdAt === 'string' ? createdAt : NaN);
  if (Number.isNaN(date.getTime())) return '';
  const parts = seoulParts(date);
  const today = seoulParts(now);
  const clock = `${parts.hour}:${parts.minute}`;
  if (dayKey(parts) === dayKey(today)) return `오늘 ${clock}`;
  if (dayKey(parts) === dayKey(seoulParts(new Date(now.getTime() - 24 * 60 * 60 * 1000)))) return `어제 ${clock}`;
  const year = parts.year === today.year ? '' : `${parts.year}.`;
  return `${year}${parts.month}.${parts.day}(${parts.weekday}) ${clock}`;
}

function toViewItem(notification, now) {
  const { notificationId, type, title, body, policyId, createdAt, readAt } = notification;
  const known = Object.hasOwn(typeInfo, type);
  const [tab, label, fallback] = known ? typeInfo[type] : [null, '알림', null];
  const time = formatTime(createdAt, now);
  return {
    id: notificationId,
    tab,
    label,
    title,
    body,
    time,
    dateTime: time ? createdAt : undefined,
    read: readAt != null,
    to: policyId != null ? `/benefits/${encodeURIComponent(policyId)}` : fallback,
  };
}

// 탭은 화면에서 나누므로 종류 구분 없이 끝 페이지까지 받아요. 한 페이지라도 실패하면 오류예요.
export async function fetchNotifications(signal) {
  const getPage = page => api.get('/me/notifications', { query: { page, size: PAGE_SIZE }, signal });
  const first = await getPage(0);
  const totalPages = Number(first.meta?.totalPages) || 1;
  const pageCount = Math.min(totalPages, MAX_PAGES);
  const rest = await Promise.all(Array.from({ length: pageCount - 1 }, (_, index) => getPage(index + 1)));

  // 받는 사이에 새 알림이 생기면 페이지가 밀려 같은 알림이 두 번 올 수 있어요.
  const byId = new Map();
  const now = new Date();
  [first, ...rest].forEach(({ data }) => {
    (data?.items ?? []).forEach(notification => {
      const id = notification?.notificationId;
      if (id != null && !byId.has(id)) byId.set(id, toViewItem(notification, now));
    });
  });
  const items = [...byId.values()];
  const serverUnread = first.data?.unreadCount;
  return {
    items,
    unreadCount: typeof serverUnread === 'number' ? serverUnread : items.filter(item => !item.read).length,
    truncated: totalPages > MAX_PAGES,
  };
}

// body: { notificationIds: [id] } 또는 { all: true }. 페이지를 떠난 뒤에 끝나도 배지는 갱신돼요.
export async function patchRead(body) {
  const { data } = await api.patch('/me/notifications/read', body);
  window.dispatchEvent(new Event(READ_EVENT));
  return data?.unreadCount;
}
