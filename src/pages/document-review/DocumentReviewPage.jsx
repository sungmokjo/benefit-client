import { useEffect, useRef, useState } from 'react';
import SiteLayout, { Breadcrumb, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { reviewPolicy, reviewResults, resultInfo, privacyRules } from './documentReviewData.js';
import ApiDocumentReview from './ApiDocumentReview.jsx';
import { hasApi } from './documentReviewApi.js';
import './DocumentReviewPage.css';

const MAX_FILES = 5;
const MAX_SIZE = 10 * 1024 * 1024;
const ACCEPT = ['application/pdf', 'image/jpeg', 'image/png'];

function nowLabel() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}.${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// API 주소가 없는 배포에서만 예시 화면을 보여 줍니다.
export default function DocumentReviewPage() {
  return hasApi ? <ApiDocumentReview /> : <ExampleDocumentReview />;
}

function ExampleDocumentReview() {
  const [results, setResults] = useState(reviewResults);
  const [dragging, setDragging] = useState(false);
  const [toast, setToast] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const uploaded = results.filter(r => r.result !== 'missing').length;

  function addFiles(fileList) {
    const files = Array.from(fileList);
    const valid = files.filter(f => ACCEPT.includes(f.type) && f.size <= MAX_SIZE);
    const room = Math.max(0, MAX_FILES - uploaded);
    const added = valid.slice(0, room).map((f, i) => ({
      id: `upload-${Date.now()}-${i}`,
      name: f.name,
      info: `업로드 ${nowLabel()} · 마스킹 처리 중`,
      result: 'check',
      note: '검토 중이에요. 잠시 뒤 결과가 표시돼요. (예시 화면에서는 자동 검토를 하지 않아요)',
    }));
    if (added.length) setResults(prev => [...added, ...prev]);

    // 안내가 여러 개면 한 번에 합쳐서 보여 줘요.
    const messages = [];
    if (added.length) messages.push(`${added.length}개 파일을 올렸어요`);
    if (valid.length < files.length) messages.push('PDF, JPG, PNG 파일만, 파일당 10MB 이하로 올릴 수 있어요');
    if (valid.length > room) messages.push(`최대 ${MAX_FILES}개까지 올릴 수 있어요`);
    if (messages.length) setToast(messages.join(' · '));
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }

  function remove(item) {
    setResults(prev => prev.filter(r => r.id !== item.id));
    setToast('삭제했어요');
  }

  return (
    <SiteLayout>
      <div className="sl-wrap dr">
        <Breadcrumb items={[['마이페이지', '/mypage'], ['서류 사전 검토']]} />
        <div className="dr-title-row">
          <div>
            <h1>서류 사전 검토 <span className="sl-label sl-label-info">AI 보조 기능</span></h1>
            <p className="dr-sub">제출 전에 빠진 서류와 확인할 점을 미리 알려드려요</p>
          </div>
        </div>

        <div className="dr-body">
          <section className="dr-main">
            <div
              className={dragging ? 'dr-drop is-dragging' : 'dr-drop'}
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false); }}
              onDrop={onDrop}
            >
              <p className="dr-drop-title">서류 파일을 끌어다 놓거나 선택하세요</p>
              <p className="dr-drop-help">PDF, JPG, PNG · 파일당 10MB 이하 · 최대 {MAX_FILES}개</p>
              <button type="button" className="sl-btn sl-btn-dark" onClick={() => inputRef.current?.click()}>파일 선택</button>
              <input ref={inputRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png" hidden
                onChange={e => { addFiles(e.target.files); e.target.value = ''; }} />
            </div>

            <h2 className="dr-h2">검토 결과 <span>({reviewPolicy} 기준)</span></h2>
            {results.length === 0 ? (
              <p className="dr-empty">올린 서류가 없어요.</p>
            ) : (
              <table className="dr-table">
                <caption className="dr-hidden">서류별 검토 결과</caption>
                <thead>
                  <tr><th scope="col">서류</th><th scope="col">결과</th><th scope="col">확인할 점</th><th scope="col"><span className="dr-hidden">삭제</span></th></tr>
                </thead>
                <tbody>
                  {results.map(r => {
                    const [label, tone] = resultInfo[r.result];
                    return (
                      <tr key={r.id}>
                        <td>
                          <b className={r.result === 'missing' ? 'dr-missing-name' : ''}>{r.name}</b>
                          <span className="dr-info">{r.info}</span>
                        </td>
                        <td><span className={`dr-result dr-result-${tone}`}>{label}</span></td>
                        <td className="dr-note">{r.note}</td>
                        <td>
                          {r.result !== 'missing' && (
                            <button type="button" className="dr-del" onClick={() => remove(r)} aria-label={`${r.name} 삭제`}>삭제</button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>

          <aside className="dr-side">
            <div className="dr-warning">
              <b>적합 여부를 판정하지 않아요</b>
              <p>서류 누락·발급일·입력 정보 불일치만 미리 점검해요. 제출은 기관 사이트에서 직접 해요.</p>
            </div>
            <div className="dr-privacy">
              <h2>개인정보 처리</h2>
              <ul>
                {privacyRules.map(rule => <li key={rule}>{rule}</li>)}
              </ul>
            </div>
          </aside>
        </div>

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
