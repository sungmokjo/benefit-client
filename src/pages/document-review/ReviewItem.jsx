import { useEffect, useRef, useState } from 'react';
import useApi from '../../api/useApi.js';
import ErrorNotice from './ErrorNotice.jsx';
import { ACCEPT_EXTENSIONS, deleteReview, fetchReview, forgetReview, isReviewGone } from './documentReviewApi.js';

const FIRST_DELAY = 2000;
const MAX_DELAY = 5000;
const POLL_LIMIT = 2 * 60 * 1000;
const MAX_FAILURES = 3;

const resultLabels = {
  MISSING: ['누락', 'danger'],
  NEEDS_CHECK: ['확인 필요', 'warn'],
  NO_ISSUE_FOUND: ['형식상 이상 없음', 'ok'],
};

const toResult = result => resultLabels[result] ?? resultLabels.NEEDS_CHECK;

const expiryFormat = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'long', timeStyle: 'short' });

function expiryText(iso) {
  const date = new Date(iso ?? '');
  return Number.isNaN(date.getTime()) ? null : `${expiryFormat.format(date)}(한국 시간)에 자동 삭제`;
}

function Findings({ review }) {
  const [label, tone] = toResult(review.result);
  const findings = review.findings ?? [];
  return (
    <>
      <p className={`dr-result dr-result-${tone}`}>{label}</p>
      {findings.length === 0 ? (
        <p>{review.result === 'NO_ISSUE_FOUND'
          ? '점검할 수 있는 항목에서 이상을 찾지 못했어요'
          : '자세한 항목이 없어요. 서류를 직접 확인해 주세요.'}</p>
      ) : (
        <ul className="dr-findings">
          {findings.map((finding, i) => {
            const [findingLabel, findingTone] = toResult(finding.result);
            return (
              <li key={i}>
                <span className={`dr-result dr-result-${findingTone}`}>{findingLabel}</span> {finding.message || finding.check}
                {finding.check === 'MISSING_FROM_CHECKLIST' && finding.result === 'MISSING' && ' (올린 시점 기준)'}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

// 서버가 문서 종류를 모를 때, 종류를 고르고 파일을 다시 올려요.
function TypeSelection({ policyId, isLocked, onReupload }) {
  const documents = useApi(`/policies/${encodeURIComponent(policyId)}/documents`);
  const [documentId, setDocumentId] = useState('');
  const items = documents.data?.items ?? [];

  if (documents.loading) return <p role="status">서류 종류를 불러오고 있어요.</p>;
  if (documents.error) {
    return (
      <ErrorNotice errors={[documents.error]}>
        <button type="button" className="sl-btn" onClick={documents.reload}>다시 시도</button>
      </ErrorNotice>
    );
  }
  if (items.length === 0) return <p>이 정책에 등록된 서류 종류가 없어요.</p>;
  return (
    <div className="dr-retype">
      <label className="dr-field">
        서류 종류
        <select value={documentId} disabled={isLocked} onChange={e => setDocumentId(e.target.value)}>
          <option value="">선택해 주세요</option>
          {items.map(item => <option key={item.documentId} value={item.documentId}>{item.name}</option>)}
        </select>
      </label>
      <label className="dr-field">
        같은 파일 다시 선택
        <input type="file" accept={ACCEPT_EXTENSIONS} disabled={isLocked || !documentId}
          onChange={e => {
            const files = Array.from(e.target.files);
            e.target.value = '';
            if (files.length) onReupload(files, documentId);
          }} />
      </label>
    </div>
  );
}

export default function ReviewItem({
  userId, entry, isUploading, canUpload, hasSensitiveConsent, errors, onReupload, onRemove, onAskSensitive,
}) {
  const { reviewId, policyId, fileName } = entry;
  const policy = useApi(`/policies/${encodeURIComponent(policyId)}`);
  const [state, setState] = useState({ review: null, halted: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const stopRef = useRef(() => {});

  useEffect(() => {
    const controller = new AbortController();
    let timer;
    let delay = FIRST_DELAY;
    let failures = 0;
    const stop = () => {
      controller.abort();
      window.clearTimeout(timer);
      window.clearTimeout(deadline);
    };
    const halt = (halted, error = null) => {
      stop();
      setState(previous => ({ ...previous, halted, error }));
    };
    const deadline = window.setTimeout(() => halt('timeout'), POLL_LIMIT);

    async function check() {
      try {
        const review = await fetchReview(reviewId, controller.signal);
        if (controller.signal.aborted) return;
        failures = 0;
        setState({ review, halted: null, error: null });
        if (review?.status !== 'PROCESSING') {
          window.clearTimeout(deadline);
          return;
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        if (isReviewGone(error)) {
          forgetReview(userId, reviewId);
          halt('gone');
          return;
        }
        failures += 1;
        const isTemporary = error.code === 'NETWORK_ERROR' || error.status >= 500;
        if (!isTemporary || failures >= MAX_FAILURES) {
          halt('error', error);
          return;
        }
      }
      timer = window.setTimeout(check, delay);
      delay = Math.min(delay + 1000, MAX_DELAY);
    }

    stopRef.current = stop;
    check();
    return stop;
  }, [userId, reviewId, attempt]);

  function recheck() {
    setState(previous => ({ ...previous, halted: null, error: null }));
    setAttempt(n => n + 1);
  }

  async function remove() {
    if (!window.confirm('이 검토와 가려진 사본을 삭제할까요? 되돌릴 수 없어요.')) return;
    // 늦게 온 조회 응답이 지운 항목을 되살리지 않게 먼저 멈춰요.
    stopRef.current();
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteReview(reviewId);
      onRemove(reviewId);
    } catch (error) {
      setDeleteError(error);
      setIsDeleting(false);
      if (!state.review || state.review.status === 'PROCESSING') recheck();
    }
  }

  const { review, halted, error } = state;
  const status = review?.status;
  const policyName = policy.data?.card?.name ?? `정책 번호 ${policyId}`;
  const documentName = review?.documentType?.name;
  const title = fileName ?? documentName ?? '올린 서류';
  // 검토가 끝난 것을 보지 못한 채 사라졌고 민감정보 동의가 없으면, 건강 서류라서 파기됐을 수 있어요.
  const mayNeedSensitive = halted === 'gone' && !hasSensitiveConsent && (!review || status === 'PROCESSING');

  function renderStatus() {
    if (mayNeedSensitive) {
      // 새로고침 뒤 처음 조회부터 없으면, 직접 지웠거나 기간이 끝난 것일 수도 있어요.
      return (
        <p>
          검토를 찾을 수 없어요. {!review && '삭제됐거나 보관 기간이 끝났을 수 있어요. '}
          건강 관련 서류였다면 동의가 없어 파기됐을 수 있어요. 동의한 뒤 다시 올려 주세요.
        </p>
      );
    }
    if (halted === 'gone') return <p>검토를 찾을 수 없어요. 삭제됐거나 보관 기간이 끝났어요.</p>;
    if (halted === 'error') return <ErrorNotice errors={[error]} />;
    if (halted === 'timeout') return <p>검토가 아직 끝나지 않았어요.</p>;
    if (!review) return <p>검토 상태를 확인하고 있어요.</p>;
    if (status === 'PROCESSING') return <p>검토하고 있어요.</p>;
    if (status === 'DONE') return <Findings review={review} />;
    if (status === 'RETAKE_REQUIRED') {
      return <p><b>다시 올려 주세요.</b> 사진·스캔본은 현재 글자를 인식할 수 없어요. 글자가 선택되는 PDF를 권장해요.</p>;
    }
    if (status === 'TYPE_SELECTION_REQUIRED') return <p>어떤 서류인지 골라 다시 올려 주세요.</p>;
    return <p>상태를 확인하지 못했어요.</p>;
  }

  const canRecheck = halted === 'error' || halted === 'timeout'
    || (!halted && review && !['PROCESSING', 'DONE', 'RETAKE_REQUIRED', 'TYPE_SELECTION_REQUIRED'].includes(status));

  return (
    <li className="dr-item">
      <div className="dr-item-head">
        <h3>{title}</h3>
        {halted === 'gone' ? (
          <button type="button" className="sl-btn" onClick={() => onRemove(reviewId)} aria-label={`${title} 목록에서 지우기`}>목록에서 지우기</button>
        ) : (
          <button type="button" className="sl-btn" disabled={isDeleting} onClick={remove} aria-label={`${title} 삭제`}>
            {isDeleting ? '삭제 중…' : '삭제'}
          </button>
        )}
      </div>
      <span className="dr-info">
        {[
          `${policyName} 기준`,
          documentName,
          review?.masked === true && '개인정보 마스킹 완료',
          expiryText(review?.expiresAt),
        ].filter(Boolean).join(' · ')}
      </span>
      <div aria-live="polite">{renderStatus()}</div>
      {mayNeedSensitive && <p><button type="button" className="sl-btn" onClick={onAskSensitive}>민감정보 동의 열기</button></p>}
      {canRecheck && <p><button type="button" className="sl-btn" onClick={recheck}>다시 확인</button></p>}
      {status === 'TYPE_SELECTION_REQUIRED' && halted !== 'gone' && (
        <TypeSelection policyId={policyId} isLocked={isUploading || isDeleting || !canUpload}
          onReupload={(files, documentId) => onReupload(files, { policyId, documentIdHint: documentId, replaces: reviewId })} />
      )}
      <ErrorNotice errors={[...errors, ...(deleteError ? [deleteError] : [])]} />
    </li>
  );
}
