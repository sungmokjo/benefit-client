import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { termsDocs } from './policyDocsData.js';
import './TermsPage.css';

// Figma U24 약관·개인정보 처리방침
export default function TermsPage() {
  const [params, setParams] = useSearchParams();
  const doc = termsDocs.find(d => d.key === params.get('doc')) ?? termsDocs.find(d => d.key === 'privacy');
  const [version, setVersion] = useState('current');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function pick(key) {
    setVersion('current');
    setParams(key === 'privacy' ? {} : { doc: key }, { replace: true });
  }

  const history = doc.history ?? [];
  const oldVersion = history.find(v => v.version === version);
  const shown = oldVersion ?? doc;

  return (
    <SiteLayout>
      <div className="sl-wrap tm">
        <Breadcrumb items={[['약관 및 정책']]} />
        <div className="tm-title-row">
          <h1>약관 및 정책</h1>
          <PageTools onShare={setToast} />
        </div>

        <div className="tm-layout">
          <nav className="tm-side" aria-label="약관 및 정책 문서">
            <ul>
              {termsDocs.map(d => (
                <li key={d.key}>
                  <button type="button" className={d.key === doc.key ? 'is-active' : ''} aria-current={d.key === doc.key ? 'page' : undefined}
                    onClick={() => pick(d.key)}>{d.label}</button>
                </li>
              ))}
            </ul>
          </nav>

          <article className="tm-doc">
            <header className="tm-doc-head">
              <div>
                <h2>{doc.label}</h2>
                <p>시행일 {shown.effective} · 버전 {shown.version}</p>
              </div>
              <select value={version} onChange={e => setVersion(e.target.value)} aria-label="이전 버전 보기" disabled={history.length === 0}>
                <option value="current">{history.length ? (oldVersion ? '현재 버전으로 돌아가기' : '이전 버전 보기') : '이전 버전 없음'}</option>
                {history.map(v => (
                  <option key={v.version} value={v.version}>버전 {v.version} ({v.effective}{v.note ? ` ${v.note}` : ''})</option>
                ))}
              </select>
            </header>

            {oldVersion && (
              <div className="tm-box">
                <b>이전 버전</b>
                <p>버전 {oldVersion.version}({oldVersion.effective} 시행) 내용이에요. 지금 시행 중인 버전이 아니에요. <button type="button" onClick={() => setVersion('current')}>현재 버전 보기</button></p>
              </div>
            )}
            {!oldVersion && doc.notice && (
              <div className="tm-box">
                <b>{doc.notice.title}</b>
                <p>{doc.notice.text}</p>
              </div>
            )}

            <ol className="tm-sections">
              {shown.sections.map(([title, lines]) => (
                <li key={title}>
                  <h3>{title}</h3>
                  {lines.map(line => <p key={line}>{line}</p>)}
                </li>
              ))}
            </ol>
          </article>
        </div>

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
