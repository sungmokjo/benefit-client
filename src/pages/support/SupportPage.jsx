import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey, SiteIcon } from '../../components/layout/SiteLayout.jsx';
import { faqTabs, faqs, inquiryStatus, myInquiries } from './supportData.js';
import './SupportPage.css';

// Figma U22 고객센터 (FAQ·내 문의)
export default function SupportPage() {
  const [params, setParams] = useSearchParams();
  const tab = faqTabs.some(([key]) => key === params.get('tab')) ? params.get('tab') : 'all';
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(() => new Set([faqs[0].id]));
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const keyword = query.trim();
  const list = faqs.filter(f => (tab === 'all' || f.tab === tab)
    && (!keyword || f.q.includes(keyword) || f.a.includes(keyword)));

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
            <h2 id="cs-faq-title" className="cs-hidden">자주 묻는 질문</h2>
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
                const isOpen = open.has(f.id);
                return (
                  <li key={f.id} className={isOpen ? 'is-open' : ''}>
                    <button type="button" aria-expanded={isOpen} aria-controls={`cs-a-${f.id}`} onClick={() => toggle(f.id)}>
                      <span className="cs-q" aria-hidden="true">Q</span>
                      <span className="cs-q-text">{f.q}</span>
                      <span className="cs-arrow" aria-hidden="true"><SiteIcon name="chevron" size={16} /></span>
                    </button>
                    <div id={`cs-a-${f.id}`} className="cs-answer" hidden={!isOpen}>
                      <span className="cs-a" aria-hidden="true">A</span>
                      <p>{f.a}</p>
                    </div>
                  </li>
                );
              })}
              {list.length === 0 && (
                <li className="cs-empty">
                  찾는 질문이 없어요. <Link to="/support/inquiry">1:1 문의</Link>로 물어보세요.
                </li>
              )}
            </ul>
          </section>

          <aside className="cs-side">
            <section className="cs-box">
              <div className="cs-box-head">
                <h2>내 문의</h2>
                <Link className="sl-btn sl-btn-primary cs-ask" to="/support/inquiry">1:1 문의하기</Link>
              </div>
              <ul className="cs-mine">
                {myInquiries.map(item => {
                  const [label, tone] = inquiryStatus[item.status];
                  return (
                    <li key={item.id}>
                      <div className="cs-mine-meta">
                        <span className={`sl-label sl-label-${tone}`}>{label}</span>
                        <span>{item.date}</span>
                      </div>
                      <p>{item.title}</p>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="cs-box cs-box-gray">
              <h2>정책 정보가 틀렸나요?</h2>
              <p>1:1 문의에서 ‘정책 정보 오류’를 고르면 담당자가 공고 원문을 확인해요.</p>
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
