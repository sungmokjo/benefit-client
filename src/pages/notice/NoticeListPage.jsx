import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { formatNoticeDate, loadNotices } from './noticeApi.js';
import './NoticeListPage.css';

// Figma U20 공지사항 목록
function parsePage(value) {
  return /^[1-9]\d{0,5}$/.test(value ?? '') ? Number(value) : 1;
}

export default function NoticeListPage() {
  const [params, setParams] = useSearchParams();
  const page = parsePage(params.get('page'));
  const [attempt, setAttempt] = useState(0);
  // 마지막으로 끝난 요청 { page, attempt, status: 'ready' | 'error', notices, totalElements, totalPages }
  const [outcome, setOutcome] = useState(null);
  const [toast, setToast] = useState('');
  const titleRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const loaded = await loadNotices(page, signal);
        if (!signal.aborted) setOutcome({ page, attempt, status: 'ready', ...loaded });
      } catch {
        if (signal.aborted) return;
        // 실패한 쪽에서 다른 쪽으로 옮길 수 있게 앞서 받은 쪽수는 남깁니다.
        setOutcome(prev => ({
          page, attempt, status: 'error', notices: [], totalElements: 0, totalPages: prev?.totalPages ?? 0,
        }));
      }
    }

    load();
    return () => controller.abort();
  }, [page, attempt]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // 주소의 쪽 번호와 다른 결과는 이전 쪽 것이므로 보여 주지 않습니다. 쪽 이동 버튼만 남겨 포커스를 지킵니다.
  const isCurrent = outcome?.page === page && outcome.attempt === attempt;
  const pageCount = outcome?.totalPages ?? 0;
  const isPastEnd = isCurrent && outcome.status === 'ready' && pageCount > 0 && page > pageCount;
  const status = isCurrent && !isPastEnd ? outcome.status : 'loading';

  function goTo(nextPage) {
    if (nextPage < 1 || nextPage > pageCount) return;
    setParams(nextPage === 1 ? {} : { page: String(nextPage) });
  }

  function handleRetry() {
    setAttempt(prev => prev + 1);
    // 누른 버튼이 사라지므로 키보드 포커스를 제목으로 옮깁니다.
    titleRef.current?.focus();
  }

  return (
    <SiteLayout>
      <div className="sl-wrap nl">
        <Breadcrumb items={[['고객지원', '/support'], ['공지사항']]} />
        <div className="nl-title-row">
          <div>
            <h1 ref={titleRef} tabIndex={-1}>공지사항</h1>
            <p className="nl-sub">서비스 소식과 주요 정책 일정을 알려드려요</p>
          </div>
          <PageTools onShare={setToast} />
        </div>

        {isPastEnd && <Navigate to={pageCount === 1 ? '/notices' : `/notices?page=${pageCount}`} replace />}

        <p className="nl-count" role="status">
          {status === 'loading' && '공지를 불러오고 있어요.'}
          {status === 'ready' && (
            <>
              전체 <b>{outcome.totalElements}</b>건{' '}
              {pageCount > 0 && <span className="nl-hidden">{pageCount}쪽 중 {page}쪽</span>}
            </>
          )}
        </p>

        {status === 'error' ? (
          <div className="nl-error">
            <p role="alert">공지를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
            <button type="button" className="sl-btn" onClick={handleRetry}>다시 시도</button>
          </div>
        ) : (
          <table className="nl-table">
            <caption className="nl-hidden">공지사항 목록</caption>
            <thead>
              <tr><th scope="col">구분</th><th scope="col">제목</th><th scope="col">등록일</th></tr>
            </thead>
            <tbody>
              {status === 'loading' && (
                <tr><td colSpan={3} className={pageCount > 1 ? 'nl-moving' : 'nl-empty'} /></tr>
              )}
              {status === 'ready' && outcome.notices.map(n => (
                <tr key={n.noticeId} className={n.pinned ? 'is-important' : ''}>
                  <td className="nl-center">
                    <span className={`sl-label sl-label-${n.pinned ? 'danger' : 'mute'}`}>{n.pinned ? '중요' : '안내'}</span>
                  </td>
                  <td className="nl-subject"><Link to={`/notices/${n.noticeId}`} state={{ page }}>{n.title}</Link></td>
                  <td className="nl-center nl-mute">{formatNoticeDate(n.publishedAt)}</td>
                </tr>
              ))}
              {status === 'ready' && outcome.notices.length === 0 && (
                <tr><td colSpan={3} className="nl-empty">등록된 공지가 없어요.</td></tr>
              )}
            </tbody>
          </table>
        )}

        {/* 처음·끝 쪽에서 disabled를 쓰면 방금 누른 버튼이 포커스를 잃어서 aria-disabled를 씁니다. */}
        {pageCount > 1 && (
          <nav className="nl-pages" aria-label="페이지 이동">
            <button type="button" aria-label="이전 페이지" aria-disabled={page <= 1} onClick={() => goTo(page - 1)}>‹</button>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map(n => (
              <button key={n} type="button" className={n === page ? 'is-active' : ''} aria-current={n === page ? 'page' : undefined}
                onClick={() => goTo(n)}>{n}</button>
            ))}
            <button type="button" aria-label="다음 페이지" aria-disabled={page >= pageCount} onClick={() => goTo(page + 1)}>›</button>
          </nav>
        )}

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
