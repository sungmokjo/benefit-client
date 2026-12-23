import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { formatNoticeDate, loadNotice } from './noticeApi.js';
import './NoticeDetailPage.css';

// Figma U21 공지사항 상세
export default function NoticeDetailPage() {
  const { id } = useParams();
  // 목록에서 넘긴 보던 쪽. 주소로 바로 들어오면 없으므로 1쪽으로 갑니다.
  const listPage = useLocation().state?.page;
  const listPath = Number.isInteger(listPage) && listPage > 1 ? `/notices?page=${listPage}` : '/notices';
  // 숫자가 아닌 값을 그대로 붙이면 다른 API 경로를 부를 수 있어 요청하지 않습니다.
  const isValidId = /^\d+$/.test(id);
  const [attempt, setAttempt] = useState(0);
  // 마지막으로 끝난 요청 { id, attempt, status: 'ready' | 'error', notice }
  const [outcome, setOutcome] = useState(null);
  const [toast, setToast] = useState('');
  const titleRef = useRef(null);

  useEffect(() => {
    if (!isValidId) return undefined;
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      let nextOutcome;
      try {
        nextOutcome = { id, attempt, status: 'ready', notice: await loadNotice(id, signal) };
      } catch {
        nextOutcome = { id, attempt, status: 'error', notice: null };
      }
      if (!signal.aborted) setOutcome(nextOutcome);
    }

    load();
    return () => controller.abort();
  }, [id, isValidId, attempt]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // 주소의 번호와 다른 결과는 이전 글이므로 보여 주지 않습니다.
  const isCurrent = outcome?.id === id && outcome.attempt === attempt;
  const status = isCurrent ? outcome.status : 'loading';
  const notice = isCurrent ? outcome.notice : null;
  const isMissing = !isValidId || (status === 'ready' && !notice);
  const publishedDate = formatNoticeDate(notice?.publishedAt);

  function handleRetry() {
    setAttempt(prev => prev + 1);
    // 누른 버튼이 사라지므로 키보드 포커스를 제목으로 옮깁니다.
    titleRef.current?.focus();
  }

  return (
    <SiteLayout>
      <div className="sl-wrap nd">
        <Breadcrumb items={[['고객지원', '/support'], ['공지사항', '/notices']]} />
        <div className="nd-title-row">
          <h1 ref={titleRef} tabIndex={-1}>공지사항</h1>
          <PageTools onShare={setToast} />
        </div>

        <div role="status">
          {isValidId && status === 'loading' && <p className="nd-article nd-missing">공지를 불러오고 있어요.</p>}
        </div>
        {isMissing && (
          <div className="nd-article nd-missing">
            <p>찾는 공지가 없어요. 삭제되었거나 주소가 바뀌었을 수 있어요.</p>
            <Link className="sl-btn" to={listPath}>목록으로</Link>
          </div>
        )}
        {isValidId && status === 'error' && (
          <div className="nd-article nd-missing">
            <p role="alert">공지를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
            <button type="button" className="sl-btn" onClick={handleRetry}>다시 시도</button>
          </div>
        )}
        {notice && (
          <article className="nd-article">
            <header className="nd-head">
              <div className="nd-meta">
                <span className={`sl-label sl-label-${notice.pinned ? 'danger' : 'mute'}`}>{notice.pinned ? '중요' : '안내'}</span>
                {publishedDate && <span>{publishedDate}</span>}
              </div>
              <h2>{notice.title}</h2>
            </header>
            <div className="nd-body">{notice.content}</div>
            <div className="nd-list-btn">
              <Link className="sl-btn" to={listPath}>≡ 목록으로</Link>
            </div>
          </article>
        )}

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
