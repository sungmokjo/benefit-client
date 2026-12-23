import { api } from '../../api/memberApi.js';

// src/api/client.js가 주소를 읽는 방식과 같아야 합니다.
export const hasApi = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '') !== '';

export const MAX_FILES = 5;
export const MAX_SIZE = 10 * 1024 * 1024;
export const ACCEPT_EXTENSIONS = '.pdf,.jpg,.jpeg,.png';
export const RETENTION_DAYS = 30;
const ACCEPT_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

// 보내기 전에 걸러낼 수 있는 문제를 문구로 돌려줘요. 문제가 없으면 null이에요.
export function fileProblem(file) {
  if (file.size === 0) return '빈 파일은 올릴 수 없어요.';
  if (file.size > MAX_SIZE) return '파일이 10MB를 넘어요.';
  const isAccepted = file.type ? ACCEPT_TYPES.includes(file.type) : /\.(pdf|jpe?g|png)$/i.test(file.name);
  return isAccepted ? null : 'PDF, JPG, PNG 파일만 올릴 수 있어요.';
}

// 413은 프록시가 보내면 code가 없어서 상태 코드로 판단해요.
// 검토 번호가 정말 없을 때만 true예요. 프록시 등이 보낸 다른 404로 번호를 지우지 않아요.
export const isReviewGone = error => error.status === 404 && error.code === 'NOT_FOUND';

export const isPolicyId = value => /^\d+$/.test(String(value ?? ''));

export function uploadErrorMessage(error) {
  if (error.status === 413) return '파일이 너무 커요. 10MB 이하 파일을 올려 주세요.';
  if (error.status === 415) return '지원하지 않는 파일 형식이에요. PDF, JPG, PNG만 올릴 수 있어요.';
  return error.message;
}

export async function createReview({ file, policyId, documentIdHint }) {
  const form = new FormData();
  form.append('file', file);
  form.append('policyId', policyId);
  if (documentIdHint) form.append('documentIdHint', documentIdHint);
  form.append('retentionDays', RETENTION_DAYS);
  const { data } = await api.post('/me/document-reviews', form);
  return data;
}

const reviewPath = reviewId => `/me/document-reviews/${encodeURIComponent(reviewId)}`;

export async function fetchReview(reviewId, signal) {
  const { data } = await api.get(reviewPath(reviewId), { signal });
  return data;
}

// 이미 지워진 검토(404 NOT_FOUND)도 삭제된 것으로 봐요.
export async function deleteReview(reviewId) {
  try {
    await api.delete(reviewPath(reviewId));
  } catch (error) {
    if (!isReviewGone(error)) throw error;
  }
}

export async function fetchFavoritePolicies(signal) {
  const policies = [];
  for (let page = 0; ; page += 1) {
    const { data, meta } = await api.get('/me/favorites', { query: { page, size: 50 }, signal });
    policies.push(...data.items.filter(item => item.available !== false));
    if (page + 1 >= (meta?.totalPages ?? 0)) return policies;
  }
}

// 목록 조회 API가 없어 번호만 계정별로 이 탭에 남겨요. 파일 이름과 검토 결과는 저장하지 않아요.
const storageKey = userId => `hb-document-reviews:${userId}`;

export function readReviews(userId) {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(storageKey(userId)));
    return Array.isArray(saved)
      ? saved.filter(entry => entry?.reviewId && isPolicyId(entry.policyId)).map(({ reviewId, policyId }) => ({ reviewId, policyId }))
      : [];
  } catch {
    return [];
  }
}

function writeReviews(userId, entries) {
  try {
    window.sessionStorage.setItem(storageKey(userId), JSON.stringify(entries));
  } catch {
    // 저장소를 쓸 수 없으면 새로고침 뒤 복원만 되지 않아요.
  }
}

export function rememberReview(userId, { reviewId, policyId }) {
  const others = readReviews(userId).filter(entry => entry.reviewId !== reviewId);
  writeReviews(userId, [{ reviewId, policyId }, ...others]);
}

export function forgetReview(userId, reviewId) {
  writeReviews(userId, readReviews(userId).filter(entry => entry.reviewId !== reviewId));
}
