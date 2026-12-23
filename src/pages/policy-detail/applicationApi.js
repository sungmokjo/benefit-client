// 정책 상세의 신청 기록 API 호출
import { api, pinAccount } from '../../api/memberApi.js';

const PAGE_SIZE = 50;

const koreaDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
});

const createdTime = application => new Date(application.createdAt ?? '').getTime() || 0;

const applicationPath = applicationId => `/me/applications/${encodeURIComponent(applicationId)}`;

// 정책으로 거르는 조회가 없어 끝 페이지까지 받아서 고릅니다. 한 페이지라도 실패하면 오류예요.
// 같은 정책의 기록이 여러 건이면 가장 최근에 만든 것, 없으면 null
export async function fetchApplication(policyId, signal) {
  let latest = null;
  for (let page = 0; ; page += 1) {
    signal.throwIfAborted();
    const { data, meta } = await api.get('/me/applications', { query: { page, size: PAGE_SIZE }, signal });
    // 못 읽은 응답을 '기록 없음'으로 보면 같은 기록을 또 만들 수 있습니다.
    if (!Array.isArray(data)) throw new Error('INVALID_APPLICATIONS');
    data.forEach(application => {
      if (String(application.policyId) !== String(policyId)) return;
      if (!latest || createdTime(application) > createdTime(latest)) latest = application;
    });
    if (page + 1 >= (meta?.totalPages ?? 0)) return latest;
  }
}

// 기록이 없거나, 준비 중이거나, 미선정(다음 모집에 다시 신청)일 때만 신청했다고 남길 수 있습니다.
export const canRecordApplied = record => !record || ['PREPARING', 'NOT_SELECTED'].includes(record.status);

// 준비 중인 기록은 고치고, 기록이 없거나 미선정이면 새로 만듭니다(미선정 이력은 남깁니다). 신청일은 한국 날짜입니다.
// 화면을 연 뒤 다른 곳에서 바뀌었을 수 있어 저장 직전에 다시 조회합니다.
// 그 밖의 상태인 기록이 있으면 쓰지 않고 false를 돌려줍니다.
export async function saveAsApplied(policyId) {
  const assertSameAccount = pinAccount();
  const application = await fetchApplication(policyId, new AbortController().signal);
  assertSameAccount();
  if (!canRecordApplied(application)) return false;
  const body = { status: 'APPLIED', appliedAt: koreaDate.format(new Date()) };
  if (application?.status === 'PREPARING') await api.patch(applicationPath(application.applicationId), body);
  else await api.post('/me/applications', { policyId, ...body });
  return true;
}

export function deleteApplication(applicationId) {
  return api.delete(applicationPath(applicationId));
}
