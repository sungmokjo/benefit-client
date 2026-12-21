import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey, SiteIcon } from '../../components/layout/SiteLayout.jsx';
import { noticeCategories, notices } from './noticeData.js';
import './NoticeListPage.css';

// Figma U20 공지사항 목록
const PAGE_SIZE = 10;

function bodyText(notice) {
  return notice.body.map(block => (block.type === 'ul' ? block.items.join(' ') : block.text)).join(' ');
}

export default function NoticeListPage() {
  const [params, setParams] = useSearchParams();
  const field = params.get('field') === 'body' ? 'body' : 'title';
  const query = params.get('q') ?? '';
  const [draft, setDraft] = useState(query);
  const [draftField, setDraftField] = useState(field);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const keyword = query.trim();
  const list = keyword
    ? notices.filter(n => (field === 'body' ? bodyText(n) : n.title).includes(keyword))
    : notices;
  const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const page = Math.min(pageCount, Math.max(1, Number(params.get('page')) || 1));
  const rows = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function update(next) {
    const merged = { field, q: query, page: String(page), ...next };
    const clean = {};
    if (merged.q) clean.q = merged.q;
    if (merged.q && merged.field === 'body') clean.field = 'body';
    if (merged.page !== '1') clean.page = merged.page;
    setParams(clean);
  }

  function search(event) {
    event.preventDefault();
    update({ q: draft.trim(), field: draftField, page: '1' });
  }

  return (
    <SiteLayout>
      <div className="sl-wrap nl">
        <Breadcrumb items={[['고객지원', '/support'], ['공지사항']]} />
        <div className="nl-title-row">
          <div>
            <h1>공지사항</h1>
            <p className="nl-sub">서비스 소식과 주요 정책 일정을 알려드려요</p>
          </div>
          <PageTools onShare={setToast} />
        </div>

        <div className="nl-toolbar">
          <p className="nl-count">전체 <b>{list.length}</b>건</p>
          <form className="nl-search" onSubmit={search} role="search">
            <select value={draftField} onChange={e => setDraftField(e.target.value)} aria-label="검색 범위">
              <option value="title">제목</option>
              <option value="body">내용</option>
            </select>
            <div className="nl-search-box">
              <input value={draft} onChange={e => setDraft(e.target.value)} placeholder="검색어를 입력하세요" aria-label="검색어" />
              <button type="submit" aria-label="검색"><SiteIcon name="search" size={17} /></button>
            </div>
          </form>
        </div>

        <table className="nl-table">
          <caption className="nl-hidden">공지사항 목록</caption>
          <colgroup>
            <col style={{ width: 110 }} />
            <col />
            <col style={{ width: 140 }} />
            <col style={{ width: 100 }} />
          </colgroup>
          <thead>
            <tr><th scope="col">구분</th><th scope="col">제목</th><th scope="col">등록일</th><th scope="col">조회</th></tr>
          </thead>
          <tbody>
            {rows.map(n => {
              const [label, tone] = noticeCategories[n.category] ?? noticeCategories.info;
              return (
                <tr key={n.id} className={n.category === 'important' ? 'is-important' : ''}>
                  <td className="nl-center"><span className={`sl-label sl-label-${tone}`}>{label}</span></td>
                  <td className="nl-subject"><Link to={`/notices/${n.id}`}>{n.title}</Link></td>
                  <td className="nl-center nl-mute">{n.date}</td>
                  <td className="nl-center nl-mute">{n.views.toLocaleString()}</td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr><td colSpan={4} className="nl-empty">‘{keyword}’에 맞는 공지가 없어요. 다른 검색어로 찾아보세요.</td></tr>
            )}
          </tbody>
        </table>

        {pageCount > 1 && (
          <nav className="nl-pages" aria-label="페이지 이동">
            <button type="button" aria-label="이전 페이지" disabled={page === 1} onClick={() => update({ page: String(page - 1) })}>‹</button>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map(n => (
              <button key={n} type="button" className={n === page ? 'is-active' : ''} aria-current={n === page ? 'page' : undefined}
                onClick={() => update({ page: String(n) })}>{n}</button>
            ))}
            <button type="button" aria-label="다음 페이지" disabled={page === pageCount} onClick={() => update({ page: String(page + 1) })}>›</button>
          </nav>
        )}

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
