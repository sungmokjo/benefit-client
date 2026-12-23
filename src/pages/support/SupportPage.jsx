import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../../api/client.js';
import useApi from '../../api/useApi.js';
import { useUser } from '../../auth/session.js';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey, SiteIcon } from '../../components/layout/SiteLayout.jsx';
import { formatDate, inquiryStatus, isApiConfigured, typeLabel } from './inquiryData.js';
import { placeholderFaqs, placeholderInquiries } from './supportData.js';
import './SupportPage.css';

// 최근 문의 3건. 제목을 누르면 1:1 문의 화면의 내역으로 갑니다.
function MyInquiries() {
  const location = useLocation();
  const user = useUser();
  const titleRef = useRef(null);
  const canLoad = !isApiConfigured || !!user;
  const { data, error, loading, reload } = useApi(canLoad ? '/me/inquiries?page=0&size=3' : null, placeholderInquiries);
  const inquiries = data ?? [];

  function handleRetry() {
    reload();
    // 누른 버튼이 사라지므로 키보드 포커스를 이 영역에 남겨 둡니다.
    titleRef.current?.focus();
  }

  return (
    <section className="cs-box">
      <div className="cs-box-head">
        <h2 ref={titleRef} tabIndex={-1}>내 문의</h2>
        <Link className="sl-btn sl-btn-primary cs-ask" to="/support/inquiry">1:1 문의하기</Link>
      </div>
      {!canLoad && (
        <p className="cs-mine-note">
          <Link to="/login" state={{ from: location.pathname + location.search }}>로그인</Link>하면 내 문의와 답변을 볼 수 있어요.
        </p>
      )}
      <div role="status">
        {loading && <p className="cs-mine-note">내 문의를 불러오고 있어요.</p>}
        {canLoad && !loading && !error && inquiries.length === 0 && <p className="cs-mine-note">아직 등록한 문의가 없어요.</p>}
      </div>
      {error && (
        <div className="cs-mine-note">
          <p role="alert">내 문의를 불러오지 못했어요.</p>
          <button type="button" className="sl-btn cs-retry" onClick={handleRetry}>다시 시도</button>
        </div>
      )}
      {inquiries.length > 0 && (
        <ul className="cs-mine">
          {inquiries.map(inquiry => {
            const { label, tone } = inquiryStatus[inquiry.status] ?? inquiryStatus.RECEIVED;
            return (
              <li key={inquiry.inquiryId}>
                <div className="cs-mine-meta">
                  <span className={`sl-label sl-label-${tone}`}>{label}</span>
                  <span>{formatDate(inquiry.createdAt).slice(5)}</span>
                </div>
                <p>{isApiConfigured ? <Link to="/support/inquiry#iq-history">{inquiry.title}</Link> : inquiry.title}</p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

// Figma U22 고객센터 (FAQ·내 문의)
export default function SupportPage() {
  const user = useUser();
  const [params, setParams] = useSearchParams();
  const [faqState, setFaqState] = useState({ status: 'loading', faqs: [] });
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(() => new Set());
  const [toast, setToast] = useState('');
  const faqTitleRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadFaqs() {
      let nextState;
      try {
        const { data } = await apiRequest('/faqs', { signal });
        nextState = { status: 'ready', faqs: data ?? [] };
      } catch (error) {
        // 실제 장애가 가려지지 않도록, 임시 FAQ는 API 주소가 없는 배포에서만 씁니다.
        nextState = error.code === 'CONFIG_ERROR'
          ? { status: 'ready', faqs: placeholderFaqs }
          : { status: 'error', faqs: [] };
      }
      if (signal.aborted) return;
      setFaqState(nextState);
      setOpen(new Set(nextState.faqs.slice(0, 1).map(f => f.faqId)));
    }

    loadFaqs();
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const { status, faqs } = faqState;
  const faqTabs = [...new Map([['all', '전체'], ...faqs.map(f => [f.category, f.categoryLabel])])];
  const tab = faqTabs.some(([key]) => key === params.get('tab')) ? params.get('tab') : 'all';
  const keyword = query.trim();
  const list = faqs.filter(f => (tab === 'all' || f.category === tab)
    && (!keyword || f.question.includes(keyword) || f.answer.includes(keyword)));

  function handleRetry() {
    setFaqState({ status: 'loading', faqs: [] });
    setAttempt(prev => prev + 1);
    // 누른 버튼이 사라지므로 키보드 포커스를 이 영역에 남겨 둡니다.
    faqTitleRef.current?.focus();
  }

  function toggle(id) {
    setOpen(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  return (
    <SiteLayout>
      <div className="sl-wrap cs">
        <Breadcrumb items={[['고객지원', '/support'], ['고객센터']]} />
        <div className="cs-title-row">
          <div>
            <h1>고객센터</h1>
            <p className="cs-sub">자주 묻는 질문에서 먼저 찾아보고, 없으면 1:1로 물어보세요</p>
          </div>
          <PageTools onShare={setToast} />
        </div>

        <form className="cs-search" role="search" onSubmit={e => e.preventDefault()}>
          <SiteIcon name="search" size={18} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="궁금한 내용을 검색하세요" aria-label="자주 묻는 질문 검색" />
        </form>

        <div className="cs-layout">
          <section aria-labelledby="cs-faq-title">
            <h2 id="cs-faq-title" ref={faqTitleRef} tabIndex={-1} className="cs-hidden">자주 묻는 질문</h2>
            {status === 'ready' && (
              <>
                <div className="cs-tabs" role="tablist" aria-label="질문 분류">
                  {faqTabs.map(([key, label]) => (
                    <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? 'is-active' : ''}
                      onClick={() => setParams(key === 'all' ? {} : { tab: key }, { replace: true })}>
                      {label}
                    </button>
                  ))}
                </div>

                <ul className="cs-faq">
                  {list.map(f => {
                    const isOpen = open.has(f.faqId);
                    return (
                      <li key={f.faqId} className={isOpen ? 'is-open' : ''}>
                        <button type="button" aria-expanded={isOpen} aria-controls={`cs-a-${f.faqId}`} onClick={() => toggle(f.faqId)}>
                          <span className="cs-q" aria-hidden="true">Q</span>
                          <span className="cs-q-text">{f.question}</span>
                          <span className="cs-arrow" aria-hidden="true"><SiteIcon name="chevron" size={16} /></span>
                        </button>
                        <div id={`cs-a-${f.faqId}`} className="cs-answer" hidden={!isOpen}>
                          <span className="cs-a" aria-hidden="true">A</span>
                          <p>{f.answer}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            {/* 내용이 바뀔 때 스크린 리더가 읽도록 상태 영역은 항상 남겨 둡니다. */}
            <div role="status">
              {status === 'loading' && <p className="cs-empty">자주 묻는 질문을 불러오고 있어요.</p>}
              {status === 'ready' && list.length === 0 && (
                <p className="cs-empty">
                  {faqs.length === 0 ? '아직 등록된 질문이 없어요.' : '찾는 질문이 없어요.'}{' '}
                  <Link to="/support/inquiry">1:1 문의</Link>로 물어보세요.
                </p>
              )}
            </div>
            {status === 'error' && (
              <div className="cs-empty">
                <p role="alert">자주 묻는 질문을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
                <button type="button" className="sl-btn cs-retry" onClick={handleRetry}>다시 시도</button>
              </div>
            )}
          </section>

          <aside className="cs-side">
            <MyInquiries key={user?.userId ?? 'guest'} />

            <section className="cs-box cs-box-gray">
              <h2>정책 정보가 틀렸나요?</h2>
              <p>1:1 문의에서 ‘{typeLabel('BENEFIT')}’를 고르면 담당자가 공고 원문을 확인해요.</p>
              <Link className="sl-btn cs-full" to="/support/inquiry?type=policy">1:1 문의하기</Link>
            </section>
          </aside>
        </div>

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
