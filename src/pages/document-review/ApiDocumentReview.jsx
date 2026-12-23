import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useApi from '../../api/useApi.js';
import { pinAccount } from '../../api/memberApi.js';
import RequireAuth from '../../auth/RequireAuth.jsx';
import { useUser } from '../../auth/session.js';
import SiteLayout, { Breadcrumb, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import ConsentStep from './ConsentStep.jsx';
import ErrorNotice from './ErrorNotice.jsx';
import ReviewItem from './ReviewItem.jsx';
import { privacyRules } from './documentReviewData.js';
import {
  ACCEPT_EXTENSIONS, MAX_FILES, RETENTION_DAYS, createReview, deleteReview, fetchFavoritePolicies, fileProblem,
  forgetReview, isPolicyId, readReviews, rememberReview, uploadErrorMessage,
} from './documentReviewApi.js';

// 주소에 정책이 없을 때 관심 정책에서 고릅니다.
function FavoritePolicySelect({ value, isLocked, onChange }) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ tick: null });

  useEffect(() => {
    const controller = new AbortController();
    fetchFavoritePolicies(controller.signal).then(
      policies => { if (!controller.signal.aborted) setResult({ tick, policies }); },
      error => { if (!controller.signal.aborted) setResult({ tick, error }); },
    );
    return () => controller.abort();
  }, [tick]);

  if (result.tick !== tick) return <p role="status">관심 정책을 불러오고 있어요.</p>;
  if (result.error) {
    return (
      <ErrorNotice errors={[result.error]}>
        <button type="button" className="sl-btn" onClick={() => setTick(n => n + 1)}>다시 시도</button>
      </ErrorNotice>
    );
  }
  if (result.policies.length === 0) {
    return (
      <div className="dr-box">
        <p>검토 기준이 될 관심 정책이 없어요. 정책을 먼저 골라 관심 정책으로 저장해 주세요.</p>
        <Link className="sl-btn" to="/policies">정책 찾아보기</Link>
      </div>
    );
  }
  return (
    <label className="dr-field">
      검토 기준 정책
      <select value={value} disabled={isLocked} onChange={e => onChange(e.target.value)}>
        <option value="">선택해 주세요</option>
        {result.policies.map(policy => <option key={policy.policyId} value={policy.policyId}>{policy.name}</option>)}
      </select>
    </label>
  );
}

function UrlPolicy({ policyId }) {
  const policy = useApi(`/policies/${encodeURIComponent(policyId)}`);
  return <p className="dr-field">검토 기준 정책: {policy.data?.card?.name ?? `정책 번호 ${policyId}`}</p>;
}

function ReviewScreen({ userId }) {
  const [params] = useSearchParams();
  const rawPolicyId = params.get('policyId');
  const urlPolicyId = isPolicyId(rawPolicyId) ? rawPolicyId : '';
  const [pickedPolicyId, setPickedPolicyId] = useState('');
  const policyId = urlPolicyId || pickedPolicyId;

  const consents = useApi('/me/consents');
  // 이 화면에서 동의했거나, 서버가 동의가 없다고 알려 준 값이 조회 결과보다 앞서요.
  const [consentOverrides, setConsentOverrides] = useState({});
  const hasConsent = type => consentOverrides[type]
    ?? !!consents.data?.consents?.some(consent => consent.type === type && consent.agreed);
  const canUpload = !consents.loading && hasConsent('DOCUMENT_UPLOAD');
  // 0이면 민감정보 동의 카드를 숨겨요. 열어 달라고 할 때마다 올라가서 카드로 포커스가 가요.
  const [sensitiveRequest, setSensitiveRequest] = useState(0);
  const [savedNotice, setSavedNotice] = useState('');

  const [entries, setEntries] = useState(() => readReviews(userId));
  const [progress, setProgress] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [failures, setFailures] = useState({ source: 'main', list: [] });
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);
  const headingRef = useRef(null);
  const dropRef = useRef(null);
  const uploadingRef = useRef(false);
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const canPick = canUpload && !!policyId && !isUploading;

  function removeEntry(reviewId) {
    forgetReview(userId, reviewId);
    setEntries(previous => previous.filter(entry => entry.reviewId !== reviewId));
    headingRef.current?.focus();
  }

  function askSensitive() {
    setConsentOverrides(previous => ({ ...previous, SENSITIVE: false }));
    setSensitiveRequest(n => n + 1);
  }

  // 파일을 하나씩 순서대로 올려요. 실패해도 자동으로 다시 보내지 않아요.
  async function upload(files, { policyId: targetPolicyId, documentIdHint, replaces }) {
    if (uploadingRef.current || !targetPolicyId || !canUpload) return;
    const source = replaces ?? 'main';
    const list = [];
    const report = (message, code) => {
      list.push({ message, code });
      setFailures({ source, list: [...list] });
    };
    setFailures({ source, list: [] });
    setSavedNotice('');

    if (files.length > MAX_FILES) {
      report(`한 번에 ${MAX_FILES}개까지 올릴 수 있어요.`);
      return;
    }
    const valid = files.filter(file => {
      const problem = fileProblem(file);
      if (problem) report(`${file.name}: ${problem}`);
      return !problem;
    });
    if (valid.length === 0) return;

    uploadingRef.current = true;
    setIsUploading(true);
    const ensureSameAccount = pinAccount();
    for (const [index, file] of valid.entries()) {
      if (!mountedRef.current) return;
      setProgress(`${valid.length}개 중 ${index + 1}번째 파일을 올리고 있어요.`);
      try {
        ensureSameAccount();
        const { reviewId } = await createReview({ file, policyId: targetPolicyId, documentIdHint });
        rememberReview(userId, { reviewId, policyId: targetPolicyId });
        if (!mountedRef.current) return;
        setEntries(previous => [
          { reviewId, policyId: targetPolicyId, fileName: file.name },
          ...previous.filter(entry => entry.reviewId !== reviewId),
        ]);
        if (replaces && replaces !== reviewId) {
          try {
            ensureSameAccount();
            await deleteReview(replaces);
            removeEntry(replaces);
          } catch {
            setFailures({ source: 'main', list: [{ message: '새 검토는 시작했지만 이전 검토를 삭제하지 못했어요. 목록에서 삭제해 주세요.' }] });
          }
        }
      } catch (error) {
        if (!mountedRef.current) return;
        if (error.code === 'UPLOAD_CONSENT_REQUIRED') {
          setConsentOverrides(previous => ({ ...previous, DOCUMENT_UPLOAD: false }));
        }
        if (error.code === 'SENSITIVE_CONSENT_REQUIRED') askSensitive();
        report(`${file.name}: ${uploadErrorMessage(error)}`, error.code);
        if (replaces && error.status === 409 && error.code !== 'ACCOUNT_CHANGED') {
          report('이전 검토를 삭제한 뒤 파일을 다시 올려 주세요.');
        }
        // 파일 자체의 문제가 아니면 남은 파일도 보내지 않아요.
        if (error.status !== 413 && error.status !== 415) {
          const unsent = valid.length - index - 1;
          if (unsent) report(`남은 파일 ${unsent}개는 보내지 않았어요.`);
          break;
        }
      }
    }
    uploadingRef.current = false;
    setIsUploading(false);
    setProgress('');
  }

  function agreed(type) {
    setConsentOverrides(previous => ({ ...previous, [type]: true }));
    if (type === 'SENSITIVE') setSensitiveRequest(0);
    setFailures(previous => ({ ...previous, list: previous.list.filter(failure => failure.code !== `${type === 'SENSITIVE' ? 'SENSITIVE' : 'UPLOAD'}_CONSENT_REQUIRED`) }));
    setSavedNotice('동의를 저장했어요. 파일을 다시 선택해 주세요.');
    dropRef.current?.focus();
  }

  return (
    <div className="dr-body">
      <section className="dr-main">
        {urlPolicyId
          ? <UrlPolicy policyId={urlPolicyId} />
          : <FavoritePolicySelect value={pickedPolicyId} isLocked={isUploading} onChange={setPickedPolicyId} />}

        {consents.loading && <p role="status">동의 내역을 확인하고 있어요.</p>}
        {consents.error && (
          <ErrorNotice errors={[consents.error]}>
            <button type="button" className="sl-btn" onClick={consents.reload}>동의 내역 다시 확인</button>
          </ErrorNotice>
        )}
        {!consents.loading && !canUpload && (
          <ConsentStep type="DOCUMENT_UPLOAD" lead="파일을 선택하기 전에 서류 업로드 처리에 동의해 주세요."
            focusRequest={consentOverrides.DOCUMENT_UPLOAD === false ? 1 : 0} onAgreed={agreed} />
        )}
        {sensitiveRequest > 0 && (
          <ConsentStep type="SENSITIVE" lead="건강 관련 서류를 검토하려면 민감정보 처리 동의가 더 필요해요."
            focusRequest={sensitiveRequest} onAgreed={agreed} />
        )}

        {!policyId && <p>검토 기준 정책을 선택해야 파일을 올릴 수 있어요.</p>}
        <p className="dr-info">이 탭을 닫으면 검토를 다시 열 수 없어요(보관 기간 뒤 파기).</p>
        <div
          ref={dropRef}
          tabIndex={-1}
          className={isDragging ? 'dr-drop is-dragging' : 'dr-drop'}
          onDragOver={e => { e.preventDefault(); setIsDragging(canPick); }}
          onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setIsDragging(false); }}
          onDrop={e => {
            e.preventDefault();
            setIsDragging(false);
            if (canPick) upload(Array.from(e.dataTransfer.files), { policyId });
          }}
        >
          <p className="dr-drop-title">서류 파일을 끌어다 놓거나 선택하세요</p>
          <p className="dr-drop-help">
            PDF, JPG, PNG · 파일당 10MB 이하 · 한 번에 {MAX_FILES}개까지 · {RETENTION_DAYS}일 보관<br />
            건강 관련 서류는 민감정보 동의도 필요해요.
          </p>
          <button type="button" className="sl-btn sl-btn-dark" disabled={!canPick} onClick={() => inputRef.current?.click()}>파일 선택</button>
          <input ref={inputRef} type="file" multiple accept={ACCEPT_EXTENSIONS} hidden aria-label="검토할 서류 파일" disabled={!canPick}
            onChange={e => {
              const files = Array.from(e.target.files);
              e.target.value = '';
              upload(files, { policyId });
            }} />
        </div>
        <p className="dr-status" role="status">{progress || savedNotice}</p>
        <ErrorNotice errors={failures.source === 'main' || !entries.some(entry => entry.reviewId === failures.source) ? failures.list : []} />

        <h2 className="dr-h2" ref={headingRef} tabIndex={-1}>검토 결과</h2>
        {entries.length === 0 ? (
          <p className="dr-empty">이 탭에서 올린 서류가 없어요.</p>
        ) : (
          <ul className="dr-list">
            {entries.map(entry => (
              <ReviewItem key={entry.reviewId} userId={userId} entry={entry} isUploading={isUploading} canUpload={canUpload}
                hasSensitiveConsent={hasConsent('SENSITIVE')} onAskSensitive={askSensitive}
                errors={failures.source === entry.reviewId ? failures.list : []} onReupload={upload} onRemove={removeEntry} />
            ))}
          </ul>
        )}
      </section>

      <aside className="dr-side">
        <div className="dr-warning">
          <b>자격이나 접수 결과를 판정하지 않아요</b>
          <p>서류 누락·발급일·입력 정보 불일치만 미리 점검해요. 제출은 기관 사이트에서 직접 해요.</p>
        </div>
        <div className="dr-privacy">
          <h2>개인정보 처리</h2>
          <ul>
            {privacyRules.map(rule => <li key={rule}>{rule}</li>)}
          </ul>
        </div>
      </aside>
    </div>
  );
}

function ReviewPage({ userId }) {
  return (
    <SiteLayout>
      <div className="sl-wrap dr">
        <Breadcrumb items={[['마이페이지', '/mypage'], ['서류 사전 검토']]} />
        <div className="dr-title-row">
          <div>
            <h1>서류 사전 검토 <span className="sl-label sl-label-info">AI 보조 기능</span></h1>
            <p className="dr-sub">제출 전에 빠진 서류와 확인할 점을 미리 알려드려요</p>
          </div>
        </div>
        <ReviewScreen userId={userId} />
        <SatisfactionSurvey />
      </div>
    </SiteLayout>
  );
}

// 계정이 바뀌면 앞사람의 검토가 남지 않도록 화면 전체를 새로 만들어요.
export default function ApiDocumentReview() {
  const user = useUser();
  return (
    <RequireAuth>
      <ReviewPage key={user?.userId} userId={user?.userId} />
    </RequireAuth>
  );
}
