import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { noticeCategories, notices } from './noticeData.js';
import './NoticeDetailPage.css';

// Figma U21 공지사항 상세
export default function NoticeDetailPage() {
  const { id } = useParams();
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // 이전·다음 글은 배열 순서가 아니라 글 번호(id) 순서로 정해요. 고정 공지 등으로 목록 정렬이 바뀌어도 어긋나지 않아요.
  const byId = [...notices].sort((x, y) => y.id - x.id);
  const index = byId.findIndex(n => String(n.id) === id);
  const notice = byId[index];
  const prev = index >= 0 ? byId[index + 1] : undefined; // 더 오래된 글
  const next = index > 0 ? byId[index - 1] : undefined; // 더 최근 글
  const [categoryLabel, categoryTone] = (notice && noticeCategories[notice.category]) ?? noticeCategories.info;

  return (
    <SiteLayout>
      <div className="sl-wrap nd">
        <Breadcrumb items={[['고객지원', '/support'], ['공지사항', '/notices']]} />
        <div className="nd-title-row">
          <h1>공지사항</h1>
          <PageTools onShare={setToast} />
        </div>

        {!notice ? (
          <div className="nd-article nd-missing">
            <p>찾는 공지가 없어요. 삭제되었거나 주소가 바뀌었을 수 있어요.</p>
            <Link className="sl-btn" to="/notices">목록으로</Link>
          </div>
        ) : (
          <>
            <article className="nd-article">
              <header className="nd-head">
                <div className="nd-meta">
                  <span className={`sl-label sl-label-${categoryTone}`}>{categoryLabel}</span>
                  <span>{notice.date}</span>
                  <span>조회 {notice.views.toLocaleString()}</span>
                </div>
                <h2>{notice.title}</h2>
              </header>
              <div className="nd-body">
                {notice.body.map((block, i) => (block.type === 'ul'
                  ? <ul key={i}>{block.items.map(item => <li key={item}>{item}</li>)}</ul>
                  : <p key={i}>{block.text}</p>))}
                {notice.link && (notice.link.to
                  ? <p><Link className="nd-link" to={notice.link.to}>{notice.link.label}</Link></p>
                  : <p><a className="nd-link" href={notice.link.href} target="_blank" rel="noreferrer">{notice.link.label} <span aria-hidden="true">↗</span><span className="nd-hidden">(새 창)</span></a></p>)}
              </div>
              <div className="nd-list-btn">
                <Link className="sl-btn" to="/notices">≡ 목록으로</Link>
              </div>
            </article>

            <dl className="nd-nav">
              <div>
                <dt>이전 글</dt>
                <dd>{prev ? <><Link to={`/notices/${prev.id}`}>{prev.title}</Link><span>{prev.date}</span></> : <span className="nd-none">이전 글이 없어요</span>}</dd>
              </div>
              <div>
                <dt>다음 글</dt>
                <dd>{next ? <><Link to={`/notices/${next.id}`}>{next.title}</Link><span>{next.date}</span></> : <span className="nd-none">다음 글이 없어요</span>}</dd>
              </div>
            </dl>
          </>
        )}

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
