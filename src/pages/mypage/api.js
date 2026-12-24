// 마이페이지에서 쓰는 백엔드 API와, 서버 응답을 화면용 값으로 바꾸는 함수들
// VITE_API_BASE_URL이 비어 있으면(예: 아직 서버가 없는 배포 사이트) mockData.js의 예시 데이터를 그대로 보여줘요.
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../api/client.js";
import { api, pinAccount } from "../../api/memberApi.js";
import { steps as formSteps } from "../situation/situationData.js";

export const USE_API = Boolean(import.meta.env.VITE_API_BASE_URL);

// 개발용 로그인: 서버가 AUTH_DEV_HEADER_ENABLED=true일 때만 통해요. 배포 빌드에서는 보내지 않아요.
const DEV_MEMBER_ID = import.meta.env.DEV ? import.meta.env.VITE_DEV_MEMBER_ID : undefined;

// 로그인해야 볼 수 있는지. 예시 데이터나 개발용 회원 번호로 볼 때는 로그인 없이 열려요.
export const NEEDS_LOGIN = USE_API && !DEV_MEMBER_ID;

// 토큰 붙이기와 재발급은 공통 api(memberApi.js)가 해요
function request(path, { method = "GET", query, body, signal, headers } = {}) {
  if (DEV_MEMBER_ID) {
    return apiRequest(path, { method, query, body, signal, headers: { ...headers, "X-Member-Id": DEV_MEMBER_ID } });
  }
  if (method === "GET") return api.get(path, { query, signal });
  return api[method.toLowerCase()](path, body, headers);
}

// 화면을 열 때 데이터를 불러오는 훅. load는 컴포넌트 밖에 둔 함수여야 해요(바뀌면 다시 불러와요).
export function useLoad(load, mock) {
  const [state, setState] = useState(
    USE_API ? { status: "loading", data: null, error: null } : { status: "ready", data: mock, error: null },
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!USE_API) return undefined;
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setState({ status: "ready", data, error: null });
      },
      (error) => {
        if (controller.signal.aborted) return;
        // ready인데 실패했다면 refresh가 실패한 거예요. 보여주던 내용은 그대로 둬요
        setState((prev) => (prev.status === "ready" ? { ...prev, error } : { status: "error", data: null, error }));
      },
    );
    return () => controller.abort();
  }, [load, attempt]);

  const reload = useCallback(() => {
    setState({ status: "loading", data: null, error: null });
    setAttempt((n) => n + 1);
  }, []);
  // 보여주던 내용을 비우지 않고 다시 불러와요
  const refresh = useCallback(() => {
    setState((prev) => (prev.status === "ready" ? prev : { status: "loading", data: null, error: null }));
    setAttempt((n) => n + 1);
  }, []);
  const setData = useCallback((update) => setState((prev) => ({ ...prev, data: update(prev.data) })), []);

  return { ...state, reload, refresh, setData };
}

// 없어도 화면을 쓸 수 있는 부가 요청: 실패하면 null. 로그인·계정 변경 문제는 화면 전체에서 안내해야 해서 그대로 던져요
function optional(promise) {
  return promise.catch((error) => {
    if (error.status === 401 || error.code === "ACCOUNT_CHANGED") throw error;
    return null;
  });
}

// 목록이 여러 쪽이면 끝까지 이어서 불러와요
async function fetchAllPages(path, pick, signal, query) {
  const items = [];
  for (let page = 0; ; page += 1) {
    const { data, meta } = await request(path, { query: { ...query, page, size: 50 }, signal });
    items.push(...pick(data));
    if (page + 1 >= (meta?.totalPages ?? 0)) return items;
  }
}

// ---------- 날짜 ----------
const DATE_PARTS = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

// "2026-12-18T21:04:00+09:00" → "2026.12.18" (withTime이면 "2026.12.18 21:04")
export function formatDate(iso, withTime = false) {
  if (!iso) return "";
  const p = Object.fromEntries(DATE_PARTS.formatToParts(new Date(iso)).map(({ type, value }) => [type, value]));
  const date = `${p.year}.${p.month}.${p.day}`;
  return withTime ? `${date} ${p.hour}:${p.minute}` : date;
}

// ---------- 회원 탈퇴 (API-009 본인 확인, API-026) ----------
// 인가 코드는 한 번만 쓸 수 있어서, 화면이 두 번 그려져도 요청은 한 번만 보내요
let lastReauth = { code: null, promise: null };

// 돌려주는 값: 5분 동안 쓸 수 있는 본인 확인 토큰
export function reauthenticate({ authorizationCode, redirectUri, state }) {
  if (lastReauth.code !== authorizationCode) {
    const promise = request("/auth/reauthenticate", { method: "POST", body: { authorizationCode, redirectUri, state } });
    lastReauth = { code: authorizationCode, promise: promise.then(({ data }) => data.reauthToken) };
  }
  return lastReauth.promise;
}

// 탈퇴 이유는 선택이라 고르지 않았으면 본문 없이 보내요
export function withdraw(reauthToken, { reason, etc }) {
  const reasonDetail = reason === "OTHER" ? etc.trim() : "";
  return request("/me", {
    method: "DELETE",
    headers: { "X-Reauth-Token": reauthToken },
    body: reason ? { reason, ...(reasonDetail && { reasonDetail }) } : undefined,
  });
}

// 탈퇴 응답을 받지 못했을 때, 실제로 탈퇴됐는지 확인해요. 탈퇴한 회원의 계정 조회는 401이에요
export async function isWithdrawn() {
  try {
    await loadAccount();
    return false;
  } catch (error) {
    return error.status === 401 && error.code !== "ACCOUNT_CHANGED";
  }
}

// ---------- 계정 (API-112, API-027) ----------
export async function loadAccount(signal) {
  const { data } = await request("/me/account", { signal });
  return data;
}

export async function loadSegments(signal) {
  const { data } = await request("/me/segments", { signal });
  return data.segments.filter((s) => s.code !== "DEFAULT").map((s) => s.label);
}

const PROVIDER_NAME = { kakao: "카카오", naver: "네이버" };

export async function loadSignupAccount(signal) {
  const account = await loadAccount(signal);
  const provider = account.provider.toLowerCase();
  return {
    provider,
    name: PROVIDER_NAME[provider],
    desc: [`${formatDate(account.createdAt)} 가입`, account.email].filter(Boolean).join(" · "),
  };
}

// ---------- 관심 정책 (API-048, API-050) ----------
// 서버는 마감이 지난 정책도 dDay를 null로 줘서, 마감 여부는 마감일(applyPeriod.end)로 판단해요
function toDday({ dDay, applyPeriod, available }) {
  if (available === false) return "제공 중단";
  if (applyPeriod?.alwaysOpen) return "상시";
  if (applyPeriod?.end && new Date(applyPeriod.end) < new Date()) return "마감";
  if (dDay === null || dDay === undefined) return "기간 미정";
  return dDay === 0 ? "D-DAY" : `D-${dDay}`;
}

function toInterest(card) {
  return {
    id: card.policyId,
    name: card.name,
    org: card.organization,
    status: card.status,
    statusLabel: card.statusLabel,
    dday: toDday(card),
    urgent: card.deadlineSoon,
    canCompare: card.available !== false, // 제공이 중단된 정책은 비교할 수 없어요
  };
}

function loadFavorites(signal) {
  return fetchAllPages("/me/favorites", (data) => data.items.map(toInterest), signal, { sort: "DEADLINE" });
}

// 정책마다 따로 정하는 알림은 없어서, 알림 설정의 마감 알림 값을 모든 줄에 똑같이 보여줘요
function toAlarmText({ notificationConsent, categories, deadlineAlerts }) {
  const on = notificationConsent && categories.applicationSchedule && deadlineAlerts.enabled;
  if (!on || deadlineAlerts.offsets.length === 0) return "알림 없음";
  return deadlineAlerts.offsets.map((n) => (n === 0 ? "당일" : `D-${n}`)).join("·");
}

export async function loadInterests(signal) {
  const [items, settings] = await Promise.all([loadFavorites(signal), optional(loadNotificationSettings(signal))]);
  const alarm = settings ? toAlarmText(settings) : "불러오지 못했어요";
  return items.map((item) => ({ ...item, alarm }));
}

export function removeFavorite(policyId) {
  return request(`/me/favorites/${policyId}`, { method: "DELETE" });
}

// ---------- 신청 현황 (API-060, API-062) ----------
// 화면의 단계 번호 순서와 같아요 (APPLY_STEPS)
const STEP_STATUS = ["PREPARING", "APPLIED", "UNDER_REVIEW", "SELECTED", "PAID"];
const REJECTED_STEP = STEP_STATUS.indexOf("UNDER_REVIEW"); // 미선정은 심사 중에서 멈춘 것으로 보여줘요

function toApplication(item) {
  const rejected = item.status === "NOT_SELECTED";
  let group = "progress";
  if (rejected) group = "rejected";
  else if (item.status === "PAID") group = "done";
  return {
    id: item.applicationId,
    policyId: item.policyId,
    name: item.policyName, // 비어 있으면 usePolicyNames로 찾아요
    step: rejected ? REJECTED_STEP : STEP_STATUS.indexOf(item.status),
    memo: item.memo || (item.appliedAt ? `${item.appliedAt.replaceAll("-", ".")} 신청` : "메모 없음"),
    group,
  };
}

export function loadApplications(signal) {
  return fetchAllPages("/me/applications", (data) => data.map(toApplication), signal);
}

// 서버가 정책 이름을 비워서 준 신청은 정책 상세(API-035)에서 이름을 찾아요. 누구나 보는 정보라 토큰 없이 불러와요.
// 목록을 먼저 보여주려고 따로 불러요. 돌려주는 값: { 정책 번호: 이름 }, 아직이면 undefined, 찾지 못했으면 null
export function usePolicyNames(applications) {
  const [names, setNames] = useState({});
  const ids = [...new Set(applications.filter((a) => USE_API && !a.name).map((a) => a.policyId))].join(",");

  useEffect(() => {
    if (!ids) return undefined;
    const controller = new AbortController();
    ids.split(",").forEach((id) => {
      apiRequest(`/policies/${id}`, { signal: controller.signal })
        .then(({ data }) => data.card.name || null)
        .catch(() => null)
        .then((name) => {
          if (!controller.signal.aborted) setNames((prev) => ({ ...prev, [id]: name }));
        });
    });
    return () => controller.abort();
  }, [ids]);

  return names;
}

export async function updateApplication(applicationId, value) {
  const status = value === "rejected" ? "NOT_SELECTED" : STEP_STATUS[Number(value)];
  const { data } = await request(`/me/applications/${applicationId}`, { method: "PATCH", body: { status } });
  return toApplication(data);
}

// ---------- 서류 체크리스트 (API-044, API-043) ----------
const REQUIREMENT_LABEL = { REQUIRED: "필수", OPTIONAL: "선택", CONDITIONAL: "조건부" };

function toDocDesc({ myNeed, govCheck, validityText }) {
  if (govCheck) return "기관이 직접 확인해서 따로 내지 않아도 돼요";
  if (!myNeed) return "내 상황에는 필요하지 않은 서류예요";
  return validityText ?? "";
}

// 서버는 서류별로 묶어서 주고, 화면은 정책별로 보여줘요
function toDocumentGroups(items) {
  const groups = new Map();
  items.forEach((item) =>
    item.policies.forEach((policy) => {
      if (!groups.has(policy.policyId)) {
        groups.set(policy.policyId, { id: policy.policyId, tab: policy.name, name: policy.name, docs: [] });
      }
      groups.get(policy.policyId).docs.push({
        id: item.documentId,
        name: item.name,
        type: REQUIREMENT_LABEL[policy.requirement],
        desc: toDocDesc(policy),
        issuer: item.issuer,
        issueUrl: item.issueUrl,
        done: policy.checked,
        counted: policy.myNeed && !policy.govCheck, // 준비율에 넣는 서류 (서버 기준과 같음)
      });
    }),
  );
  return [...groups.values()];
}

export async function loadDocuments(signal) {
  const { data } = await request("/me/documents", { signal });
  return toDocumentGroups(data.items);
}

export function checkDocument(policyId, documentId, checked) {
  return request(`/me/policies/${policyId}/documents/${documentId}`, { method: "PUT", body: { checked } });
}

// ---------- 알림 설정 (API-052, API-053) ----------
export async function loadNotificationSettings(signal) {
  const { data } = await request("/me/notification-settings", { signal });
  return data;
}

// 통째로 저장하는 API라, 화면에 없는 값(마감 알림 날짜 등)도 받은 그대로 다시 보내요
export async function saveNotificationSettings({ deadlineAlerts, documentReminder, newPolicyDigest, categories }) {
  const { data } = await request("/me/notification-settings", {
    method: "PUT",
    body: { deadlineAlerts, documentReminder, newPolicyDigest, categories },
  });
  return data;
}

// ---------- 동의 (API-011, API-012, 현재 약관은 API-010) ----------
const CONSENT_INFO = {
  TERMS: { title: "서비스 이용약관", required: true },
  PRIVACY_REQUIRED: { title: "개인정보 수집·이용", required: true },
  SENSITIVE: { title: "민감정보(장애·질병 등) 처리" },
  DOCUMENT_UPLOAD: { title: "서류 검토 파일 처리" },
  NOTIFICATION: { title: "맞춤 정책·일정 알림 수신" },
};

// term: 지금 적용 중인 약관. 내 동의 내역의 version은 예전에 동의한 버전일 수 있어요
function toConsent(item, term) {
  const info = CONSENT_INFO[item.type];
  return {
    id: item.type,
    title: info.title,
    required: Boolean(info.required),
    type: info.required ? "필수" : "선택",
    desc: item.agreed ? `${formatDate(item.agreedAt)} 동의` : "동의하지 않음",
    on: item.agreed,
    version: term?.version ?? item.version, // 저장할 때 보내는 버전. 현재 약관과 다르면 서버가 거절해요
    outdated: Boolean(item.agreed && term && term.version !== item.version),
    term,
  };
}

export async function loadConsents(signal) {
  const [mine, terms] = await Promise.all([
    request("/me/consents", { signal }),
    optional(request("/terms", { signal })),
  ]);
  return mine.data.consents
    .filter((item) => CONSENT_INFO[item.type])
    .map((item) => toConsent(item, terms?.data.items.find((t) => t.type === item.type)));
}

export async function saveConsent({ id, version, term }, agreed) {
  const { data } = await request("/me/consents", {
    method: "PUT",
    body: { consents: [{ type: id, version, agreed }] },
  });
  return toConsent(data.consents.find((item) => item.type === id), term);
}

// ---------- 개인정보 열람·내보내기·삭제·처리 정지 (API-022~025) ----------
// 서버 항목 목록에 아직 없어서 이름 대신 영문 키로 오는 항목 (이름은 서버 FollowUpQuestionCatalog와 같음)
const PRIVACY_ITEM_LABEL = {
  disability: "장애 여부",
  veteran: "국가보훈 대상 여부",
  multicultural: "다문화가정 여부",
  northKoreanDefector: "북한이탈주민 여부",
};

function toPrivacyItem(item) {
  if (item.label !== item.itemKey) return item;
  return { ...item, label: PRIVACY_ITEM_LABEL[item.itemKey] ?? `그 밖의 입력 정보 (${item.itemKey})` };
}

export async function loadPrivacy(signal) {
  const { data } = await request("/me/privacy", { signal });
  return { ...data, items: data.items.map(toPrivacyItem) };
}

// 상황 입력 화면이 이 탭에 임시 저장한 답 (SituationInputPage.jsx의 DRAFT_KEY). 서버 질문의 답은 itemKey와 같은 이름으로 들어 있어요
const SITUATION_DRAFT_KEY = "hyetaek-situation-draft-v2";

// 지운 항목이 임시 저장분에 남아 있으면 다음에 상황을 저장할 때 다시 올라가서, 같이 지워요
function removeSituationDraftAnswer(itemKey) {
  try {
    const draft = JSON.parse(window.sessionStorage.getItem(SITUATION_DRAFT_KEY));
    if (!draft?.answers || !(itemKey in draft.answers)) return;
    delete draft.answers[itemKey];
    window.sessionStorage.setItem(SITUATION_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // 읽을 수 없는 임시 저장분은 상황 입력 화면도 쓰지 않아요
  }
}

// 돌려주는 값: 맞춤 정책을 다시 판정하는지
export async function deletePrivacyItem(itemKey) {
  const { data } = await request(`/me/profile/items/${encodeURIComponent(itemKey)}`, { method: "DELETE" });
  removeSituationDraftAnswer(itemKey);
  return Boolean(data?.reJudgment);
}

const toExport = (data) => ({ ...data, expiresAt: formatDate(data.expiresAt, true) });

export async function requestExport(format) {
  const { data } = await request("/me/privacy/exports", { method: "POST", body: { format } });
  return toExport(data);
}

export async function getExport(exportId, signal) {
  const { data } = await request(`/me/privacy/exports/${exportId}`, { signal });
  return toExport(data);
}

// 서버가 준 주소에는 프록시 뒤의 내부 주소가 들어올 수 있어서, 경로만 쓰고 앞부분은 API 주소로 맞춰요
function startDownload(exportId, downloadUrl) {
  const { pathname, search } = new URL(downloadUrl, window.location.href);
  // 주소에 1회용 토큰이 있어서, 정해진 내려받기 경로가 아니면 보내지 않아요
  if (pathname !== `/api/v1/privacy/exports/${exportId}/download`) {
    throw new Error("내려받기 주소를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.");
  }
  const link = document.createElement("a");
  link.href = new URL(pathname + search, new URL(import.meta.env.VITE_API_BASE_URL, window.location.href)).href;
  link.download = "";
  link.click();
}

// 내려받기 주소는 한 번만 쓸 수 있어서, 누를 때마다 새로 받아요
export async function downloadExport(exportId) {
  const ensureSameAccount = pinAccount();
  const { downloadUrl } = await getExport(exportId);
  ensureSameAccount(); // 주소를 받는 사이 로그아웃하거나 계정이 바뀌었으면 내려받지 않아요
  startDownload(exportId, downloadUrl);
}

function toSuspension(item) {
  return {
    id: item.requestId,
    content: item.content,
    status: item.status,
    result: item.resultMessage,
    createdAt: formatDate(item.createdAt),
    dueAt: formatDate(item.dueAt),
    // 처리 완료인데 다시 켠 시각이 null이면 지금 정지 중이에요. 이 값을 안 주는 서버라면 정지 중으로 보지 않아요
    suspended: item.status === "COMPLETED" && item.resumedAt === null,
    resumedAt: item.resumedAt ? formatDate(item.resumedAt) : null,
  };
}

export async function loadSuspensions(signal) {
  const { data } = await request("/me/privacy/suspension-requests", { signal });
  return data.map(toSuspension);
}

export async function requestSuspension(content) {
  const { data } = await request("/me/privacy/suspension-requests", { method: "POST", body: { content } });
  return toSuspension(data);
}

// 정지를 바로 풀어요. 운영자 확인을 기다리지 않고, 바뀐 요청 내역 전체를 돌려줘요
export async function resumeProcessing() {
  const { data } = await request("/me/privacy/suspension-requests/resume", { method: "POST" });
  return data.map(toSuspension);
}

// 상황 입력 화면의 단계 번호(?step=). 서버와 단계 순서가 달라서 단계 이름으로 찾아요
const formStepOf = ({ step, order }) => formSteps.findIndex((s) => s.serverStep === step) + 1 || order;

// ---------- 내 상황 정보 (API-018, 질문 이름은 API-013, 지역 이름은 지역 코드 API) ----------
const NO_ANSWER = { UNKNOWN: "모름", DECLINED: "응답 안 함" };

function regionName(regions, code) {
  if (!regions) return "지역 이름을 불러오지 못했어요";
  for (const sido of regions) {
    if (sido.code === code) return sido.name;
    const child = sido.children?.find((c) => c.code === code);
    if (child) return `${sido.name} ${child.name}`;
  }
  return code;
}

function birthText(yearMonth) {
  const [year, month] = yearMonth.split("-").map(Number);
  const [nowYear, nowMonth] = formatDate(new Date().toISOString()).split(".").map(Number);
  const age = nowYear - year - (nowMonth < month ? 1 : 0);
  return `${year}년 ${month}월 (만 ${age}세)`;
}

// "2024-03" → "2024년 3월"
function yearMonthText(value) {
  const [, year, month] = /^(\d{4})-(\d{2})/.exec(value) ?? [];
  return year ? `${year}년 ${Number(month)}월` : String(value);
}

// 금액 답: { mode: AMOUNT|RANGE|UNKNOWN|DECLINED, ... }
function amountText({ amount, min, max }) {
  const won = (n) => `${n.toLocaleString("ko-KR")}원`;
  if (typeof amount === "number") return won(amount);
  const range = [typeof min === "number" ? won(min) : "", typeof max === "number" ? won(max) : ""];
  return range.some(Boolean) ? range.join("~") : "입력함";
}

// [질문 이름, 답, 모름·응답 안 함 여부]
function toSituationRow(question, value, regions) {
  if (value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) {
    return [question.label, "입력 안 함", true];
  }
  const noAnswer = NO_ANSWER[value?.mode ?? value];
  if (noAnswer) return [question.label, noAnswer, true];
  if (question.key === "regionCode") return [question.label, regionName(regions, value)];
  if (question.inputType === "YEAR_MONTH" && question.key === "birthYearMonth") return [question.label, birthText(value)];
  if (question.inputType === "YEAR_MONTH") return [question.label, yearMonthText(value)];
  if (value?.mode) return [question.label, amountText(value)];
  // 상황 입력 화면은 금액을 숫자 그대로 저장해요
  if (question.inputType === "AMOUNT" && Number.isFinite(Number(value))) return [question.label, amountText({ amount: Number(value) })];
  const optionLabel = (v) => question.options?.find((o) => o.value === v)?.label ?? String(v);
  return [question.label, Array.isArray(value) ? value.map(optionLabel).join(", ") : optionLabel(value)];
}

export async function loadSituation(signal) {
  const [profile, questions, regions, summary] = await Promise.all([
    request("/me/profile", { signal }),
    request("/onboarding/questions", { signal }),
    optional(request("/codes/regions", { signal })),
    optional(request("/me/eligibility/summary", { signal })),
  ]);
  const steps = questions.data.steps
    .filter((step) => step.questions.length > 0)
    .map((step) => ({
      step: formStepOf(step),
      title: step.label,
      rows: step.questions.map((q) => toSituationRow(q, profile.data.answers[step.step]?.[q.key], regions?.data)),
    }))
    .sort((a, b) => a.step - b.step);
  return { steps, judgedAt: formatDate(summary?.data.judgedAt, true) };
}

// ---------- 마이페이지 홈 (API-059, API-048, API-044, API-028) ----------
// 불러오지 못한 값은 null이고, 그 값으로 만드는 할 일만 빠져요
function toTodos({ dashboard, groups, summary }) {
  const docsLeft = new Set((groups ?? []).flatMap((g) => g.docs.filter((d) => d.counted && !d.done).map((d) => d.id))).size;
  const todos = [];
  if (dashboard && dashboard.onboardingStatus !== "COMPLETED") {
    todos.push({
      id: "onboarding",
      title: "내 상황 정보 입력 마치기",
      desc: "입력을 마치면 받을 수 있는 혜택을 판정해 드려요",
      action: "내 상황 보기",
      to: "situation",
    });
  }
  if (docsLeft > 0) {
    todos.push({
      id: "documents",
      title: `서류 ${docsLeft}개 준비하기`,
      desc: "서류 체크리스트에서 발급처를 확인해요",
      action: "서류 준비하기",
      to: "documents",
    });
  }
  if (summary?.followUpQuestions > 0) {
    todos.push({
      id: "followUp",
      title: `보완 질문 ${summary.followUpQuestions}개에 답하기`,
      desc: "‘추가 정보 확인 필요’ 정책을 다시 판정해요",
      action: "질문 답하기",
      href: "/benefits", // 보완 질문 창은 맞춤 혜택 화면에 있어요
    });
  }
  if (dashboard?.applications.preparing > 0) {
    todos.push({
      id: "applications",
      title: `준비 중인 신청 ${dashboard.applications.preparing}건 확인하기`,
      desc: "신청했다면 상태를 ‘신청 완료’로 바꿔요",
      action: "상태 바꾸기",
      to: "applications",
    });
  }
  return todos.map((todo, i) => ({ ...todo, primary: i === 0 }));
}

// 최근 30일 동안 판정이 바뀐 정책. 새로 맞거나 더 이상 맞지 않는 것만, 정책마다 가장 최근 것 하나씩 3개까지 보여줘요
const CHANGE_TEXT = {
  NEWLY_MATCHED: { type: "match", ending: "새로 맞아요" },
  NO_LONGER_MATCHED: { type: "unmatch", ending: "더 이상 맞지 않아요" },
};
const MAX_CHANGES = 3;

// "[미충족] 나이: 만 30세 — 기준 …"에서 앞의 [미충족]은 제목과 겹쳐서 빼요
const changeReason = (reason) => reason?.replace(/^\[[^\]]*\]\s*/, "");

function toJudgeChanges(items) {
  const seen = new Set();
  return items
    .filter(({ policyId }) => !seen.has(policyId) && seen.add(policyId)) // 최근 순이라 먼저 나온 것이 가장 최근이에요
    .filter(({ direction }) => CHANGE_TEXT[direction])
    .slice(0, MAX_CHANGES)
    .map(({ policyId, policyName, direction, fromStatusLabel, toStatusLabel, reason, changedAt }) => ({
      id: policyId,
      policyId,
      type: CHANGE_TEXT[direction].type,
      title: `${policyName} — ${CHANGE_TEXT[direction].ending}`,
      desc: `${formatDate(changedAt)} · ${changeReason(reason) || `${fromStatusLabel} → ${toStatusLabel}`}`,
    }));
}

// 대시보드의 favoriteCount·documentTodoCount는 서버에서 아직 0으로 고정이라, 목록에서 직접 세요.
// 하나가 실패해도 나머지는 보여주고, 모두 실패했을 때만 화면 전체를 오류로 바꿔요.
export async function loadHome(signal) {
  const requests = [
    request("/me/dashboard", { signal }),
    loadFavorites(signal),
    loadDocuments(signal),
    request("/me/eligibility/summary", { signal }),
    request("/me/eligibility/changes", { signal }),
  ];
  const results = await Promise.all(requests.map(optional));
  if (results.every((r) => r === null)) await requests[0]; // 첫 요청의 오류를 그대로 던져요
  const [dashboard, favorites, groups, summary, changes] = results;
  return {
    todos: toTodos({ dashboard: dashboard?.data, groups, summary: summary?.data }),
    todosFailed: !dashboard || !groups || !summary,
    favorites, // null이면 불러오지 못한 것
    changes: changes && toJudgeChanges(changes.data.items), // null이면 불러오지 못한 것
  };
}
