import { apiRequest } from '../../api/client.js';
import { placeholderNotices } from './noticeData.js';

const PAGE_SIZE = 10;

// 실제 장애가 가려지지 않도록, 임시 공지는 API 주소가 없는 배포에서만 씁니다.
function isApiNotConfigured(error) {
  return error.code === 'CONFIG_ERROR';
}

function placeholderPage(page) {
  return {
    notices: placeholderNotices.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    totalElements: placeholderNotices.length,
    totalPages: Math.ceil(placeholderNotices.length / PAGE_SIZE),
  };
}

// 공지 목록 한 쪽을 불러옵니다. page는 화면과 같이 1부터 셉니다(서버는 0부터).
export async function loadNotices(page, signal) {
  try {
    const { data, meta } = await apiRequest('/notices', {
      query: { page: page - 1, size: PAGE_SIZE },
      signal,
    });
    return { notices: data ?? [], totalElements: meta.totalElements, totalPages: meta.totalPages };
  } catch (error) {
    if (isApiNotConfigured(error)) return placeholderPage(page);
    throw error;
  }
}

// 공지 하나를 불러옵니다. 없는 번호면 null을 돌려줍니다.
export async function loadNotice(id, signal) {
  try {
    const { data } = await apiRequest(`/notices/${id}`, { signal });
    return data;
  } catch (error) {
    if (isApiNotConfigured(error)) return placeholderNotices.find(n => String(n.noticeId) === id) ?? null;
    // 서버가 다룰 수 없을 만큼 큰 번호는 404가 아니라 400으로 옵니다.
    if (error.status === 404 || error.status === 400) return null;
    throw error;
  }
}

// 등록일을 한국 날짜(YYYY.MM.DD)로 바꿉니다. 시간대 표시가 없으면 이미 한국 시각으로 봅니다.
export function formatNoticeDate(publishedAt) {
  if (!publishedAt) return '';
  let date = publishedAt;
  if (/(Z|[+-]\d{2}:\d{2})$/.test(publishedAt)) {
    // 브라우저 시간대와 관계없이 같은 날짜가 나오도록 9시간을 더한 UTC 날짜를 씁니다.
    const koreaTime = new Date(Date.parse(publishedAt) + 9 * 60 * 60 * 1000);
    if (!Number.isNaN(koreaTime.getTime())) date = koreaTime.toISOString();
  }
  return date.slice(0, 10).replaceAll('-', '.');
}
