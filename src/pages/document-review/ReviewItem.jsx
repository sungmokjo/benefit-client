import { useEffect, useEffectEvent, useRef, useState } from 'react';
import useApi from '../../api/useApi.js';
import ErrorNotice from './ErrorNotice.jsx';
import { ACCEPT_EXTENSIONS, deleteReview, fetchReview, isReviewGone } from './documentReviewApi.js';
import { resultInfoByCode } from './documentReviewData.js';

const FIRST_DELAY = 2000;
const MAX_DELAY = 5000;
const POLL_LIMIT = 2 * 60 * 1000;
const MAX_FAILURES = 3;

const toResult = result => resultInfoByCode[result] ?? resultInfoByCode.NEEDS_CHECK;

const dateFormat = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'long', timeStyle: 'short' });

function dateText(iso, suffix) {
  const date = new Date(iso ?? '');
  return Number.isNaN(date.getTime()) ? null : `${dateFormat.format(date)}${suffix}`;
}

function Findings({ review }) {
  const [label, tone] = toResult(review.result);
  const findings = review.findings ?? [];
  return (
    <>
      <p className={`dr-result dr-result-${tone}`}>{label}</p>
      {findings.length === 0 ? (
        <p>{review.note || (review.result === 'NO_ISSUE_FOUND'
          ? '점검할 수 있는 항목에서 이상을 찾지 못했어요'
          : '자세한 항목이 없어요. 서류를 직접 확인해 주세요.')}</p>
      ) : (
        <ul className="dr-findings">
          {findings.map((finding, i) => {
            const [findingLabel, findingTone] = toResult(finding.result);
            return (
              <li key={i}>
                <span className={`dr-result dr-result-${findingTone}`}>{findingLabel}</span> {finding.message || finding.check}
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
  review, policyName, isUploading, canUpload, hasSensitiveConsent, errors,
  onReupload, onUpdate, onReload, onRemove, onAskSensitive,
}) {
  const { reviewId, policyId, fileName, status, gone } = review;
  const isProcessing = !gone && status === 'PROCESSING';
  const [halt, setHalt] = useState({ reason: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const stopRef = useRef(() => {});
  const report = useEffectEvent(onUpdate);

  useEffect(() => {
    if (!isProcessing) return undefined;
    const controller = new AbortController();
    let timer;
    let delay = FIRST_DELAY;
    let failures = 0;
    const stop = () => {
      controller.abort();
      window.clearTimeout(timer);
      window.clearTimeout(deadline);
    };
    const halting = (reason, error = null) => {
      stop();
      setHalt({ reason, error });
    };
    const deadline = window.setTimeout(() => halting('timeout'), POLL_LIMIT);

    async function check() {
      try {
        const latest = await fetchReview(reviewId, controller.signal);
        if (controller.signal.aborted) return;
        failures = 0;
        report(latest ?? { status: null });
        if (latest?.status !== 'PROCESSING') {
          stop();
          return;
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        if (isReviewGone(error)) {
          stop();
          report({ gone: true });
          return;
        }
        failures += 1;
        const isTemporary = error.code === 'NETWORK_ERROR' || error.status >= 500;
        if (!isTemporary || failures >= MAX_FAILURES) {
          halting('error', error);
          return;
        }
      }
      timer = window.setTimeout(check, delay);
      delay = Math.min(delay + 1000, MAX_DELAY);
    }

    stopRef.current = stop;
    check();
    return stop;
  }, [isProcessing, reviewId, attempt]);

  function recheck() {
    setHalt({ reason: null, error: null });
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
      onRemove();
    } catch (error) {
      setDeleteError(error);
      setIsDeleting(false);
      if (isProcessing) recheck();
    }
  }

  const documentName = review.documentType?.name;
  const title = fileName ?? documentName ?? '올린 서류';
  // 처리 중에 사라졌고 민감정보 동의가 없으면, 건강 서류라서 파기됐을 수 있어요.
  const mayNeedSensitive = gone && !hasSensitiveConsent;
  const haltReason = isProcessing ? halt.reason : null;
  const isUnknown = !gone && !['PROCESSING', 'DONE', 'RETAKE_REQUIRED', 'TYPE_SELECTION_REQUIRED'].includes(status);

  function renderStatus() {
    if (mayNeedSensitive) {
      return <p>검토를 찾을 수 없어요. 건강 관련 서류였다면 동의가 없어 파기됐을 수 있어요. 동의한 뒤 다시 올려 주세요.</p>;
    }
    if (gone) return <p>검토를 찾을 수 없어요. 삭제됐거나 보관 기간이 끝났어요.</p>;
    if (haltReason === 'error') return <ErrorNotice errors={[halt.error]} />;
    if (haltReason === 'timeout') return <p>검토가 아직 끝나지 않았어요.</p>;
    if (status === 'PROCESSING') return <p>{review.note || '검토하고 있어요.'}</p>;
    if (status === 'DONE') return <Findings review={review} />;
    if (status === 'RETAKE_REQUIRED') {
      return <p>다시 올려 주세요. 글자가 선택되는 PDF를 권장해요. 사진·스캔본은 지금 인식할 수 없어요.</p>;
    }
    if (status === 'TYPE_SELECTION_REQUIRED') return <p>{review.note || '어떤 서류인지 골라 다시 올려 주세요.'}</p>;
    return <p>상태를 확인하지 못했어요.</p>;
  }

  return (
    <li className="dr-item">
      <div className="dr-item-head">
        <h3>{title}</h3>
        {gone ? (
          <button type="button" className="sl-btn" onClick={onRemove} aria-label={`${title} 목록에서 지우기`}>목록에서 지우기</button>
        ) : (
          <button type="button" className="sl-btn" disabled={isDeleting} onClick={remove} aria-label={`${title} 삭제`}>
            {isDeleting ? '삭제 중…' : '삭제'}
          </button>
        )}
      </div>
      <span className="dr-info">
        {[
          dateText(review.uploadedAt, ' 업로드'),
          policyName && `${policyName} 기준`,
          documentName,
          review.masked === true && '개인정보 마스킹 완료',
          dateText(review.expiresAt, '(한국 시간)에 자동 삭제'),
        ].filter(Boolean).join(' · ')}
      </span>
      <div aria-live="polite">{renderStatus()}</div>
      {mayNeedSensitive && <p><button type="button" className="sl-btn" onClick={onAskSensitive}>민감정보 동의 열기</button></p>}
      {(haltReason || isUnknown) && (
        <p><button type="button" className="sl-btn" onClick={haltReason ? recheck : onReload}>다시 확인</button></p>
      )}
      {!gone && status === 'TYPE_SELECTION_REQUIRED' && (
        <TypeSelection policyId={policyId} isLocked={isUploading || isDeleting || !canUpload} onReupload={onReupload} />
      )}
      <ErrorNotice errors={[...errors, ...(deleteError ? [deleteError] : [])]} />
    </li>
  );
}
