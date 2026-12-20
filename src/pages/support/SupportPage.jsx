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
      <div className="sl-wrap sp">
        <Breadcrumb items={[['고객지원'], ['고객센터']]} />
        <div className="sp-title-row">
          <div>
            <h1>고객센터</h1>
            <p className="sp-sub">자주 묻는 질문에서 먼저 찾아보고, 없으면 1:1로 물어보세요</p>
          </div>
          <PageTools onShare={setToast} />
        </div>

        <form className="sp-search" role="search" onSubmit={e => e.preventDefault()}>
          <SiteIcon name="search" size={18} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="궁금한 내용을 검색하세요" aria-label="자주 묻는 질문 검색" />
        </form>

        <div className="sp-layout">
          <section aria-labelledby="sp-faq-title">
            <h2 id="sp-faq-title" className="sp-hidden">자주 묻는 질문</h2>
            <div className="sp-tabs" role="tablist" aria-label="질문 분류">
              {faqTabs.map(([key, label]) => (
                <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? 'is-active' : ''}
                  onClick={() => setParams(key === 'all' ? {} : { tab: key }, { replace: true })}>
                  {label}
                </button>
              ))}
            </div>

            <ul className="sp-faq">
              {list.map(f => {
                const isOpen = open.has(f.id);
                return (
                  <li key={f.id} className={isOpen ? 'is-open' : ''}>
                    <button type="button" aria-expanded={isOpen} aria-controls={`sp-a-${f.id}`} onClick={() => toggle(f.id)}>
                      <span className="sp-q" aria-hidden="true">Q</span>
                      <span className="sp-q-text">{f.q}</span>
                      <span className="sp-arrow" aria-hidden="true"><SiteIcon name="chevron" size={16} /></span>
                    </button>
                    {isOpen && (
                      <div id={`sp-a-${f.id}`} className="sp-answer">
                        <span className="sp-a" aria-hidden="true">A</span>
                        <p>{f.a}</p>
                      </div>
                    )}
                  </li>
                );
              })}
              {list.length === 0 && (
                <li className="sp-empty">
                  찾는 질문이 없어요. <Link to="/support/inquiry">1:1 문의</Link>로 물어보세요.
                </li>
              )}
            </ul>
          </section>

          <aside className="sp-side">
            <section className="sp-box">
              <div className="sp-box-head">
                <h2>내 문의</h2>
                <Link className="sl-btn sl-btn-primary sp-ask" to="/support/inquiry">1:1 문의하기</Link>
              </div>
              <ul className="sp-mine">
                {myInquiries.map(item => {
                  const [label, tone] = inquiryStatus[item.status];
                  return (
                    <li key={item.id}>
                      <div className="sp-mine-meta">
                        <span className={`sl-label sl-label-${tone}`}>{label}</span>
                        <span>{item.date}</span>
                      </div>
                      <p>{item.title}</p>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="sp-box sp-box-gray">
              <h2>정책 정보가 틀렸나요?</h2>
              <p>1:1 문의에서 ‘정책 정보 오류’를 고르면 담당자가 공고 원문을 확인해요.</p>
              <Link className="sl-btn sp-full" to="/support/inquiry?type=policy">1:1 문의하기</Link>
            </section>
          </aside>
        </div>

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
