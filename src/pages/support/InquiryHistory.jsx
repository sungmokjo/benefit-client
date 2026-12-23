import { useRef, useState } from 'react';
import useApi from '../../api/useApi.js';
import { formatDate, inquiryStatus, typeLabel } from './inquiryData.js';

const PAGE_SIZE = 5;

function InquiryItem({ inquiry }) {
  const status = inquiryStatus[inquiry.status] ?? inquiryStatus.RECEIVED;
  return (
    <li>
      <details>
        <summary>
          <span className="iq-item-meta">
            <span className={`sl-label sl-label-${status.tone}`}>{status.label}</span>
            <span>{inquiry.categoryLabel || typeLabel(inquiry.category)}</span>
            <span>{formatDate(inquiry.createdAt)}</span>
          </span>
          <span className="iq-item-title">{inquiry.title}</span>
        </summary>
        <div className="iq-item-body">
          <h3>문의 내용</h3>
          <p className="iq-text">{inquiry.content}</p>
          <h3>답변{inquiry.answeredAt && <small> {formatDate(inquiry.answeredAt)}</small>}</h3>
          <p className="iq-text">{inquiry.answer || '아직 답변이 없어요.'}</p>
        </div>
      </details>
    </li>
  );
}

// 로그인한 사람의 문의 내역. 문의를 등록하면 부모가 key를 바꿔 1쪽부터 다시 불러옵니다.
export default function InquiryHistory() {
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const titleRef = useRef(null);
  const { data, meta, error, loading, reload } = useApi(`/me/inquiries?page=${page - 1}&size=${PAGE_SIZE}`);
  const inquiries = data ?? [];

  // 쪽을 옮기는 동안에도 누른 버튼이 남아 있도록 마지막으로 받은 쪽수를 기억합니다.
  if (meta && meta.totalPages !== totalPages) setTotalPages(meta.totalPages);
  if (meta && meta.totalPages > 0 && page > meta.totalPages) setPage(meta.totalPages);

  // 누른 버튼이 사라지므로 키보드 포커스를 제목으로 옮깁니다.
  function handleRetry() {
    reload();
    titleRef.current?.focus();
  }

  function goTo(nextPage) {
    if (nextPage >= 1 && nextPage <= totalPages) setPage(nextPage);
  }

  return (
    <section id="iq-history" className="iq-history" aria-labelledby="iq-history-title">
      <h2 id="iq-history-title" ref={titleRef} tabIndex={-1}>내 문의 내역</h2>
      <div role="status">
        {loading && <p className="iq-empty">문의 내역을 불러오고 있어요.</p>}
        {!loading && !error && inquiries.length === 0 && <p className="iq-empty">아직 등록한 문의가 없어요.</p>}
      </div>
      {error && (
        <div className="iq-empty">
          <p role="alert">문의 내역을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
          <button type="button" className="sl-btn" onClick={handleRetry}>다시 시도</button>
        </div>
      )}
      {inquiries.length > 0 && (
        <ul className="iq-list">
          {inquiries.map(inquiry => <InquiryItem key={inquiry.inquiryId} inquiry={inquiry} />)}
        </ul>
      )}
      {/* 처음·끝 쪽에서 disabled를 쓰면 방금 누른 버튼이 포커스를 잃어서 aria-disabled를 씁니다. */}
      {totalPages > 1 && (
        <nav className="iq-pages" aria-label="문의 내역 페이지">
          <button type="button" className="sl-btn" aria-disabled={page <= 1} onClick={() => goTo(page - 1)}>이전</button>
          <span>{page} / {totalPages}</span>
          <button type="button" className="sl-btn" aria-disabled={page >= totalPages} onClick={() => goTo(page + 1)}>다음</button>
        </nav>
      )}
    </section>
  );
}
