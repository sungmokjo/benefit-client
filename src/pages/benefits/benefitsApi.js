// 맞춤 혜택 화면이 쓰는 API 호출과, 서버 응답을 화면 값으로 바꾸는 함수입니다.
import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../../api/client.js';
import { api } from '../../api/memberApi.js';
import { categories } from '../main/homeData.js';
import { statusLabel } from './ui/statusLabel.js';

export const isApiConfigured = !!(import.meta.env.VITE_API_BASE_URL ?? '').trim();

// ---------- 불러오기 ----------
// reloadKey가 바뀌면 다시 부르고, 새 응답이 올 때까지 이전 data를 남겨 둡니다. load는 컴포넌트 밖의 함수여야 하고, null이면 부르지 않습니다.
export function useLoader(load, reloadKey = 0) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ key: null, data: null, error: null });
  const key = `${reloadKey}#${attempt}`;

  useEffect(() => {
    if (!load) return undefined;
    const controller = new AbortController();
    load(controller.signal).then(
      data => { if (!controller.signal.aborted) setState({ key, data, error: null }); },
      error => { if (!controller.signal.aborted) setState(previous => ({ key, data: previous.data, error })); },
    );
    return () => controller.abort();
  }, [load, key]);

  const reload = useCallback(() => setAttempt(n => n + 1), []);
  const isLoading = !!load && state.key !== key;
  return { data: state.data, error: isLoading ? null : state.error, isLoading, reload };
}

function requireList(list) {
  if (!Array.isArray(list)) throw new ApiError('서버 응답을 읽지 못했어요.', { code: 'INVALID_RESPONSE' });
  return list;
}

const PAGE_SIZE = 50;
const MAX_PAGES = 20;
export const MAX_POLICIES = PAGE_SIZE * MAX_PAGES;

// 목록 API에 탭·분야·정렬이 없어서 전부 받아 화면에서 나눕니다. 한 쪽이라도 실패하면 전체를 실패로 봅니다.
export async function loadPolicies(signal) {
  const byId = new Map();
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const { data, meta } = await api.get('/me/benefits', { query: { page, size: PAGE_SIZE }, signal });
    // 받는 동안 순서가 바뀌면 같은 정책이 두 쪽에 걸쳐 올 수 있습니다.
    requireList(data).forEach(policy => { if (!byId.has(policy.policyId)) byId.set(policy.policyId, policy); });
    if (page + 1 >= (meta?.totalPages ?? 0)) return { policies: [...byId.values()], isTruncated: false };
  }
  return { policies: [...byId.values()], isTruncated: true };
}

export async function loadDashboard(signal) {
  const { data } = await api.get('/me/dashboard', { signal });
  return data;
}

// 남은 서류 수. 여러 정책에 필요한 서류는 한 번만 셉니다. (마이페이지의 할 일과 같은 기준)
export async function loadMissingDocumentCount(signal) {
  const { data } = await api.get('/me/documents', { signal });
  return requireList(data?.items)
    .filter(({ policies }) => policies.some(({ myNeed, govCheck, checked }) => myNeed && !govCheck && !checked))
    .length;
}

export async function loadIncomeRatio(signal) {
  const { data } = await api.get('/me/income/ratio', { signal });
  return data?.results?.find(({ current }) => current) ?? null;
}

export async function loadFollowUpQuestions(signal) {
  const { data } = await api.get('/me/follow-up-questions', { signal });
  return requireList(data?.questions);
}

// 같은 질문이 여러 정책에 붙어 올 수 있어, 정책으로 먼저 거른 뒤 중복을 없앱니다. policy가 없으면 전체 질문입니다.
export function selectQuestions(questions, policy) {
  const byId = new Map();
  questions
    .filter(({ policyId }) => !policy || String(policyId) === String(policy.policyId))
    .forEach(question => {
      const id = String(question.questionId);
      if (!byId.has(id)) byId.set(id, question);
    });
  return [...byId.values()];
}

export async function sendFollowUpAnswer(questionId, value) {
  const { data } = await api.post(`/me/follow-up-questions/${encodeURIComponent(questionId)}/answers`, { value });
  return data?.jobId ?? null;
}

export async function saveFavorite(policyId) {
  const { data } = await api.put(`/me/favorites/${encodeURIComponent(policyId)}`);
  return data;
}

export function removeFavorite(policyId) {
  return api.delete(`/me/favorites/${encodeURIComponent(policyId)}`);
}

// ---------- 판정 상태 ----------
const POLL_MS = 2000;
const POLL_LIMIT_MS = 60 * 1000;

function isPending({ job, judgedAt }, awaited) {
  // 답을 보낸 직후에는 이전 판정의 DONE이 올 수 있어, 내가 요청한 판정인지 먼저 확인합니다.
  if (awaited && !(awaited.jobId && job?.jobId === awaited.jobId)) {
    // 답마다 판정이 하나씩 생기므로, 앞 답의 판정이 먼저 끝나도 마지막 판정을 기다립니다.
    if (awaited.jobIds.includes(job?.jobId) || judgedAt === awaited.judgedAt) return true;
  }
  return ['QUEUED', 'RUNNING'].includes(job?.status);
}

// 판정 요약을 불러오고, 판정 중이면 끝날 때까지 2초마다 다시 묻습니다.
// phase: loading | waiting(판정 중) | timeout(60초 지남) | settled | error, version: 새 판정이 나올 때마다 커지는 번호
export function useJudgement() {
  const [summary, setSummary] = useState(null);
  const [phase, setPhase] = useState('loading');
  const [version, setVersion] = useState(0);
  const [awaited, setAwaited] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function watch() {
      const stopAt = Date.now() + POLL_LIMIT_MS;
      let isWaiting = awaited !== null;
      while (!signal.aborted) {
        try {
          const { data } = await api.get('/me/eligibility/summary', { signal });
          if (signal.aborted) return;
          if (!data) throw new ApiError('서버 응답을 읽지 못했어요.', { code: 'INVALID_RESPONSE' });
          setSummary(data);
          if (!isPending(data, awaited)) {
            setPhase('settled');
            if (isWaiting || attempt > 0) setVersion(n => n + 1);
            return;
          }
          isWaiting = true;
          setPhase('waiting');
        } catch {
          if (signal.aborted) return;
          // 판정 중인 것을 확인했거나 답을 보낸 뒤의 일시적인 실패만 넘기고 다음 차례에 다시 묻습니다.
          if (!isWaiting) {
            setPhase('error');
            return;
          }
        }
        if (Date.now() >= stopAt) {
          setPhase('timeout');
          return;
        }
        await new Promise(resolve => { window.setTimeout(resolve, POLL_MS); });
      }
    }

    watch();
    return () => controller.abort();
  }, [awaited, attempt]);

  function reload() {
    setPhase(summary ? 'waiting' : 'loading');
    setAttempt(n => n + 1);
  }

  // jobId: 마지막 답의 판정, jobIds: 지금까지 받은 판정 전체. 창을 다시 열어 보낸 답까지 이어서 모읍니다.
  function waitFor(jobId, jobIds) {
    setPhase('waiting');
    setAwaited(previous => ({ jobId, jobIds: [...(previous?.jobIds ?? []), ...jobIds], judgedAt: summary?.judgedAt }));
  }

  return { summary, phase, version, reload, waitFor };
}

// ---------- 화면 값 ----------
const koreaTime = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

function koreaParts(iso) {
  const date = new Date(iso ?? '');
  if (Number.isNaN(date.getTime())) return null;
  return Object.fromEntries(koreaTime.formatToParts(date).map(({ type, value }) => [type, value]));
}

// '2026.12.19'
export function formatDate(iso) {
  const parts = koreaParts(iso);
  return parts ? `${parts.year}.${parts.month}.${parts.day}` : '';
}

// '2026년 12월 19일 09:30'
export function formatDateTime(iso) {
  const parts = koreaParts(iso);
  return parts ? `${parts.year}년 ${Number(parts.month)}월 ${Number(parts.day)}일 ${parts.hour}:${parts.minute}` : '';
}

export function incomeRatioText(incomeRatio) {
  const { ratio, ratioMin, ratioMax } = incomeRatio ?? {};
  if (ratio != null) return `기준중위소득의 ${ratio}%`;
  if (ratioMin != null && ratioMax != null) return `기준중위소득의 ${ratioMin}~${ratioMax}%`;
  if (ratioMin != null) return `기준중위소득의 ${ratioMin}% 이상`;
  if (ratioMax != null) return `기준중위소득의 ${ratioMax}% 이하`;
  return '';
}

export function categoryLabel(code) {
  return categories.find(category => category.code === code)?.label ?? '기타';
}

export function policyStatusLabel(policy) {
  return policy.statusLabel || statusLabel[policy.status] || '';
}

// '마감 가까운 순'의 묶음 순서
const DEADLINE_GROUPS = ['dated', 'unknown', 'always', 'closed'];

// 서버는 마감이 지난 정책의 dDay를 null로 줘서, 마감일도 함께 봅니다.
export function getDeadline({ status, dDay, applyPeriod }) {
  const now = Date.now();
  const hasDays = dDay != null;
  if (status === 'CLOSED') return { group: 'closed', text: '마감' };
  if (applyPeriod?.alwaysOpen) return { group: 'always', text: '상시' };
  if ((hasDays && dDay < 0) || (applyPeriod?.end && new Date(applyPeriod.end).getTime() < now)) return { group: 'closed', text: '마감' };
  if (status === 'UPCOMING' || (applyPeriod?.start && new Date(applyPeriod.start).getTime() > now)) {
    return { group: hasDays ? 'dated' : 'unknown', text: '모집 예정', isUpcoming: true };
  }
  if (!hasDays) return { group: 'unknown', text: '기간 확인' };
  return { group: 'dated', text: dDay === 0 ? 'D-day' : `D-${dDay}`, isUrgent: dDay <= 7 };
}

// 정책이 들어갈 탭. 탭 개수·목록·요약 문장·버튼이 함께 씁니다. '전체'에만 나오는 정책은 null입니다.
export function getPolicyTab(policy) {
  const deadline = getDeadline(policy);
  if (deadline.group === 'closed') return null;
  if (policy.status === 'UPCOMING' || (policy.status === 'LIKELY' && deadline.isUpcoming)) return 'UPCOMING';
  if (['NOTICE_CHECK', 'DUPLICATE_CHECK'].includes(policy.status)) return 'NOTICE_CHECK';
  return ['LIKELY', 'NEEDS_INFO'].includes(policy.status) ? policy.status : null;
}

// 판정 요약으로 센, 조건이 맞지 않는 정책을 뺀 총개수입니다. 목록 응답의 totalElements에는 맞지 않는 정책이 섞여 있어 쓰지 않습니다. counts가 없으면 0입니다.
export function countMatchedPolicies(counts) {
  return ['LIKELY', 'DUPLICATE_CHECK', 'UPCOMING', 'NEEDS_INFO', 'NOTICE_CHECK'].reduce((total, status) => total + (counts?.[status] ?? 0), 0);
}

// 상태 배지가 이미 모집 예정·종료를 말하면 같은 뜻의 태그를 붙이지 않습니다.
export function getDeadlineTag(policy) {
  const deadline = getDeadline(policy);
  if (policy.status === 'CLOSED') return null;
  if (policy.status === 'UPCOMING' && deadline.group !== 'closed') return null;
  return deadline.text === policyStatusLabel(policy) ? null : deadline;
}

export function sortByDeadline(policies) {
  const rank = policy => DEADLINE_GROUPS.indexOf(getDeadline(policy).group);
  return [...policies].sort((a, b) => rank(a) - rank(b) || (a.dDay ?? 0) - (b.dDay ?? 0));
}

export function applyPeriodText(applyPeriod) {
  const { text, alwaysOpen, start, end } = applyPeriod ?? {};
  if (text) return text;
  if (alwaysOpen) return '상시 신청';
  if (start || end) return `${formatDate(start)} ~ ${formatDate(end)}`.trim();
  return '모집 공고 확인 필요';
}

export function favoriteSavedText({ scheduledAlerts, alertsSkippedReason } = {}) {
  const saved = '관심 정책에 담았어요';
  if (alertsSkippedReason === 'NOTIFICATION_CONSENT_OFF') return `${saved}. 알림을 받으려면 마이페이지에서 알림 수신에 동의해 주세요`;
  if (alertsSkippedReason === 'NO_SCHEDULE') return `${saved}. 일정이 확인되지 않아 알림은 예약되지 않았어요`;
  const types = (scheduledAlerts ?? []).map(({ type }) => type);
  if (types.length === 0) return saved;
  const isStart = types.includes('APPLY_START');
  const isDeadline = types.includes('DEADLINE');
  if (isStart && isDeadline) return `${saved}. 모집이 시작될 때와 마감 전에 알려드릴게요`;
  if (isStart) return `${saved}. 모집이 시작되면 알려드릴게요`;
  if (isDeadline) return `${saved}. 마감 전에 알려드릴게요`;
  return `${saved}. 일정에 맞춰 알려드릴게요`;
}
