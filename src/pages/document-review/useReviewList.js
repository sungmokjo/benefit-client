import { useEffect, useState } from 'react';
import { fetchReviewList } from './documentReviewApi.js';

const EMPTY = { rows: [], missing: [], policyName: null, error: null, key: null };

const isPending = row => row.gone || row.status === 'PROCESSING';

// 서버 목록이 원본이에요. 다만 아직 결과를 보지 못한 행(처리 중·사라짐)은 목록에 없어도 남겨서,
// 처리 중에 파기된 서류를 조용히 지우지 않고 안내해요.
function mergeRows(previous, items) {
  const byId = new Map(previous.map(row => [row.reviewId, row]));
  const listed = new Set(items.map(item => item.reviewId));
  return [
    ...previous.filter(row => !listed.has(row.reviewId) && isPending(row)),
    // 먼저 보낸 목록 응답이 늦게 와도 끝난 검토를 처리 중으로 되돌리지 않아요.
    ...items.map(item => {
      const known = byId.get(item.reviewId);
      return known && !isPending(known) && item.status === 'PROCESSING' ? known : item;
    }),
  ];
}

export default function useReviewList(policyId) {
  const [tick, setTick] = useState(0);
  const [lists, setLists] = useState({});
  const key = `${policyId}#${tick}`;

  useEffect(() => {
    if (!policyId) return undefined;
    const controller = new AbortController();
    const apply = change => {
      if (controller.signal.aborted) return;
      setLists(previous => {
        const list = previous[policyId] ?? EMPTY;
        return { ...previous, [policyId]: { ...list, ...change(list), key } };
      });
    };
    fetchReviewList(policyId, controller.signal).then(
      data => apply(list => ({
        rows: mergeRows(list.rows, data?.items ?? []),
        missing: data?.missingDocuments ?? [],
        policyName: data?.policyName,
        error: null,
      })),
      error => apply(() => ({ error })),
    );
    return () => controller.abort();
  }, [policyId, key]);

  const changeRows = (targetPolicyId, change) => setLists(previous => {
    const list = previous[targetPolicyId] ?? EMPTY;
    return { ...previous, [targetPolicyId]: { ...list, rows: change(list.rows) } };
  });
  const list = lists[policyId] ?? EMPTY;

  return {
    ...list,
    isLoading: !!policyId && list.key !== key,
    reload: () => setTick(n => n + 1),
    addRow: (targetPolicyId, row) => changeRows(targetPolicyId,
      // 업로드 응답보다 목록이 먼저 도착했으면 목록 값을 그대로 둬요.
      rows => (rows.some(other => other.reviewId === row.reviewId) ? rows : [row, ...rows])),
    updateRow: (targetPolicyId, reviewId, patch) => changeRows(targetPolicyId,
      rows => rows.map(row => (row.reviewId === reviewId ? { ...row, ...patch } : row))),
    removeRow: (targetPolicyId, reviewId) => changeRows(targetPolicyId,
      rows => rows.filter(row => row.reviewId !== reviewId)),
  };
}
