import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { toSafeUrl } from '../policy-detail/policyDetailFormat.js';
import { COMPARE_LIMIT, STATUS_LABEL, comparePolicies } from './incomeApi.js';

const RESULT_STATUS = { PASS: 'ok', FAIL: 'no', UNKNOWN: 'check' };

export function LoginNotice() {
  const location = useLocation();
  return (
    <div className="ia-state ia-compare-state">
      <p>로그인하면 관심 정책의 소득 기준과 비교할 수 있어요.</p>
      <Link className="sl-btn sl-btn-primary" to="/login" state={{ from: location.pathname + location.search }}>로그인</Link>
    </div>
  );
}

function errorMessage(error, request) {
  if (error.code === 'ACCOUNT_CHANGED') return error.message;
  if (error.status === 400) {
    return request
      ? '입력한 값으로 비교할 수 없어요. 가구원 수와 월소득을 확인한 뒤 다시 계산해 주세요.'
      : '저장된 내 정보로 비교할 수 없어요. 위에서 값을 입력하고 계산해 주세요.';
  }
  return '정책별 조건을 비교하지 못했어요. 잠시 후 다시 시도해 주세요.';
}

function ComparisonRows({ row }) {
  const status = RESULT_STATUS[row.result] ?? 'check';
  const sourceUrl = toSafeUrl(row.sourceUrl);
  const hasNote = row.sentence || row.guide || row.sourceExcerpt || sourceUrl;
  return (
    <tbody>
      <tr className={hasNote ? 'ia-compare-values' : undefined}>
        <th scope="row">{row.name}</th>
        <td>{row.basisLabel ?? '-'}</td>
        <td>{row.criterionText ?? '-'}</td>
        <td>{row.myValue?.display ?? '-'}</td>
        <td><span className={`ia-badge ${status}`}>{STATUS_LABEL[status]}</span></td>
      </tr>
      {hasNote && (
        <tr>
          <td className="ia-compare-note" colSpan={5}>
            <div>
              {row.sentence && <p>{row.sentence}</p>}
              {row.guide && <p>{row.guide}</p>}
              {row.sourceExcerpt && (
                <details>
                  <summary>공고 문구 보기</summary>
                  <p>{row.sourceExcerpt}</p>
                </details>
              )}
              {sourceUrl && (
                <a href={sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`${row.name} 공고 원문 (새 창)`}>공고 원문</a>
              )}
            </div>
          </td>
        </tr>
      )}
    </tbody>
  );
}

// 로그인한 사람의 관심 정책 소득 조건 비교. 판정은 서버 결과만 씁니다.
// request: 계산 버튼으로 요청한 값(누르기 전에는 null), kosafBracket: 학자금 지원구간('' = 미선택)
function PolicyComparison({ request, kosafBracket }) {
  const [attempt, setAttempt] = useState(0);
  // 마지막으로 끝난 비교 { request, kosafBracket, attempt, items, isTruncated, isAllUnavailable } 또는 { ..., error }
  const [outcome, setOutcome] = useState(null);
  const areaRef = useRef(null);

  useEffect(() => {
    // api.post는 취소할 수 없어, 늦게 온 응답은 버립니다.
    let isStale = false;
    const finish = (finished) => {
      if (!isStale) setOutcome({ request, kosafBracket, attempt, ...finished });
    };
    comparePolicies(request, kosafBracket, () => isStale).then(finish, (error) => finish({ error }));
    return () => { isStale = true; };
  }, [request, kosafBracket, attempt]);

  const isLoading = outcome?.request !== request || outcome.kosafBracket !== kosafBracket || outcome.attempt !== attempt;
  const error = isLoading ? null : outcome.error;
  const items = isLoading || error ? [] : outcome.items;
  const needsLogin = error?.status === 401;

  // 누른 버튼이 사라지므로 키보드 포커스를 비교 영역으로 옮깁니다.
  const handleRetry = () => {
    setAttempt((prev) => prev + 1);
    areaRef.current?.focus();
  };

  return (
    <div ref={areaRef} tabIndex={-1}>
      {/* 스크린 리더가 바뀐 문구를 읽도록 같은 role="status" 요소를 계속 씁니다. */}
      <div role="status">
        {isLoading && <p className="ia-state">관심 정책과 비교하고 있어요.</p>}
        {items.length > 0 && <p className="sr-only">{items.length}건을 비교했어요</p>}
        {!isLoading && !error && items.length === 0 && (
          <div className="ia-state ia-compare-state">
            <p>
              {outcome.isAllUnavailable
                ? '관심 정책이 모두 제공 중단돼 비교할 수 없어요. 다른 정책을 관심 정책에 담아 주세요.'
                : '비교할 관심 정책이 없어요. 관심 정책을 담으면 소득 기준을 비교해 드려요.'}
            </p>
            <Link className="sl-btn" to="/benefits">혜택 찾아보기</Link>
          </div>
        )}
      </div>

      {needsLogin && <LoginNotice />}
      {error && !needsLogin && (
        <div className="ia-state ia-compare-state">
          <p role="alert">{errorMessage(error, request)}</p>
          {error.status !== 400 && <button type="button" className="sl-btn" onClick={handleRetry}>다시 시도</button>}
        </div>
      )}

      <div aria-busy={isLoading}>
        {items.length > 0 && (
          <>
            {!request && (
              <p className="ia-compare-basis">
                {kosafBracket
                  ? '소득은 저장된 내 정보, 지원구간은 고른 값 기준이에요.'
                  : '저장된 내 정보 기준이에요.'}
                {' '}위에서 계산하면 입력한 값으로 다시 비교해요.
              </p>
            )}
            {outcome.isTruncated && (
              <p className="ia-compare-truncated">관심 정책이 {COMPARE_LIMIT}개가 넘어 {COMPARE_LIMIT}개만 비교했어요.</p>
            )}
            <div className="ia-table-wrap">
              <table className="ia-table ia-compare-table">
                <thead>
                  <tr>
                    <th scope="col">정책</th>
                    <th scope="col">소득 기준 유형</th>
                    <th scope="col">기준</th>
                    <th scope="col">내 값</th>
                    <th scope="col">결과</th>
                  </tr>
                </thead>
                {items.map((row, index) => <ComparisonRows key={`${row.policyId}-${index}`} row={row} />)}
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default PolicyComparison;
