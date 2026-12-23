import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { termsDocs } from './policyDocsData.js';
import { isApiMode } from './legalDocument.js';
import ServerTermsArticle from './ServerTermsArticle.jsx';
import './TermsPage.css';

// Figma U24 약관·개인정보 처리방침
export default function TermsPage() {
  const [params, setParams] = useSearchParams();
  const doc = termsDocs.find(d => d.key === params.get('doc')) ?? termsDocs.find(d => d.key === 'privacy');
  // 고른 버전은 그 문서에서만 유효해요. 주소로 문서가 바뀌면 현재 버전을 보여 줘요.
  const [picked, setPicked] = useState({ doc: doc.key, version: 'current' });
  const version = picked.doc === doc.key ? picked.version : 'current';
  const setVersion = next => setPicked({ doc: doc.key, version: next });
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function pick(key) {
    setPicked({ doc: key, version: 'current' });
    setParams(key === 'privacy' ? {} : { doc: key }, { replace: true });
  }

  // 서버를 쓰는 배포에서는 개인정보 처리방침의 예시 이전 버전·개정 예정 안내를 보여 주지 않아요.
  const hideSamples = isApiMode && doc.key === 'privacy';
  const history = hideSamples ? [] : doc.history ?? [];
  const notice = hideSamples ? null : doc.notice;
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

          {isApiMode && doc.key === 'terms' ? (
            <ServerTermsArticle key={doc.key} label={doc.label} selected={version} onSelect={setVersion} />
          ) : (
            <article className="tm-doc" key={doc.key}>
              <header className="tm-doc-head">
                <div>
                  <h2>{doc.label}</h2>
                  <p>시행일 {shown.effective} · 버전 {shown.version}</p>
                </div>
                {!hideSamples && (
                  <select value={version} onChange={e => setVersion(e.target.value)} aria-label="이전 버전 보기" disabled={history.length === 0}>
                    <option value="current">{history.length ? (oldVersion ? '현재 버전으로 돌아가기' : '이전 버전 보기') : '이전 버전 없음'}</option>
                    {history.map(v => (
                      <option key={v.version} value={v.version}>버전 {v.version} ({v.effective}{v.note ? ` ${v.note}` : ''})</option>
                    ))}
                  </select>
                )}
              </header>

              {oldVersion && (
                <div className="tm-box">
                  <b>이전 버전</b>
                  <p>버전 {oldVersion.version}({oldVersion.effective} 시행) 내용이에요. 지금 시행 중인 버전이 아니에요. <button type="button" onClick={() => setVersion('current')}>현재 버전 보기</button></p>
                </div>
              )}
              {!oldVersion && notice && (
                <div className="tm-box">
                  <b>{notice.title}</b>
                  <p>{notice.text}</p>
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
          )}
        </div>

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
