import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../../api/client.js';
import FlowLayout from '../../components/layout/FlowLayout.jsx';
import { placeholderTerms, signupSteps, toAgreeItems } from './termsAgreeData.js';
import './TermsAgreePage.css';

// Figma "U08 약관 동의" (02 사용자 — 약관·상황 입력·분류 결과)
// 왼쪽: 동의 항목, 오른쪽: '보기'를 누른 약관 내용 (처음에는 개인정보 수집·이용 동의)

const CURRENT_STEP = 2; // 0부터 셈: 3. 약관 동의

const REQUIRED_TYPES = ['TERMS', 'PRIVACY_REQUIRED'];

async function loadAgreeItems(signal) {
  let terms;
  try {
    const { data } = await apiRequest('/terms', { signal });
    terms = data.items;
  } catch (error) {
    // 실제 장애가 가려지지 않도록, 임시 항목은 API 주소가 없는 배포에서만 씁니다.
    if (error.code !== 'CONFIG_ERROR') throw error;
    terms = placeholderTerms;
  }
  // 필수 약관이 빠진 응답으로 그리면 동의 없이 다음 단계로 넘어갈 수 있습니다.
  const hasRequired = REQUIRED_TYPES.every(type => terms.some(t => t.type === type && t.required === true));
  if (!hasRequired) throw new Error('필수 약관이 응답에 없습니다.');
  return toAgreeItems(terms);
}

function TermDoc({ doc, required }) {
  return (
    <section className="ta-doc" aria-live="polite">
      <h2>
        {doc.title}
        <span className={`sl-label ${required ? 'sl-label-info' : 'sl-label-mute'}`}>{required ? '필수' : '선택'}</span>
      </h2>
      <p className="ta-doc-lead">{doc.lead}</p>

      {doc.table && (
        <table className="ta-table">
          <thead>
            <tr>{doc.table.map(([head]) => <th key={head} scope="col">{head}</th>)}</tr>
          </thead>
          <tbody>
            <tr>{doc.table.map(([head, cell]) => <td key={head}>{cell}</td>)}</tr>
          </tbody>
        </table>
      )}

      {doc.sections && (
        <dl className="ta-sections">
          {doc.sections.map(([head, body]) => (
            <div key={head}><dt>{head}</dt><dd>{body}</dd></div>
          ))}
        </dl>
      )}

      {doc.notice && (
        <div className="fl-note ta-notice">
          <b>※ {doc.notice.title}</b>
          {doc.notice.body && <p>{doc.notice.body}</p>}
        </div>
      )}

      {doc.meta && <p className="ta-meta">{doc.meta}</p>}
    </section>
  );
}

export default function TermsAgreePage() {
  const navigate = useNavigate();
  // status: 'loading' | 'ready' | 'error'
  const [terms, setTerms] = useState({ status: 'loading', items: [] });
  const [attempt, setAttempt] = useState(0);
  // 동의 항목은 처음에 모두 비워 둡니다(미리 체크해 두지 않음).
  const [checked, setChecked] = useState({});
  const [docKey, setDocKey] = useState('PRIVACY_REQUIRED');
  const [tried, setTried] = useState(false);
  const titleRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      let nextTerms;
      try {
        nextTerms = { status: 'ready', items: await loadAgreeItems(signal) };
      } catch {
        nextTerms = { status: 'error', items: [] };
      }
      if (!signal.aborted) setTerms(nextTerms);
    }

    load();
    return () => controller.abort();
  }, [attempt]);

  const { status, items } = terms;
  const allChecked = items.every(t => checked[t.key]);
  const missing = items.filter(t => t.required && !checked[t.key]);
  const openItem = items.find(t => t.key === docKey);

  function handleRetry() {
    setTerms({ status: 'loading', items: [] });
    setAttempt(prev => prev + 1);
    // 누른 버튼이 사라지므로 키보드 포커스를 제목으로 옮깁니다.
    titleRef.current?.focus();
  }

  function toggleAll(value) {
    setChecked(Object.fromEntries(items.map(t => [t.key, value])));
  }

  function submit(event) {
    event.preventDefault();
    if (status !== 'ready') return;
    if (missing.length) {
      setTried(true);
      return;
    }
    // 동의 내용은 아직 저장하지 않습니다. 화면의 이용약관 본문이 서버의 약관 버전과 달라서,
    // 저장을 붙이기 전에 둘을 맞춰야 합니다. 임시 항목(placeholderTerms)으로 받은 동의는 저장하면 안 됩니다.
    navigate('/situation');
  }

  return (
    <FlowLayout>
      <div className="sl-wrap ta">
        <form className="ta-form" onSubmit={submit} noValidate>
          <ol className="fl-steps ta-steps" aria-label="가입 단계">
            {signupSteps.map((label, i) => (
              <li key={label}
                className={i < CURRENT_STEP ? 'is-done' : i === CURRENT_STEP ? 'is-current' : ''}
                aria-current={i === CURRENT_STEP ? 'step' : undefined}>
                {i + 1}. {label}
              </li>
            ))}
          </ol>

          <h1 ref={titleRef} tabIndex={-1}>약관에 동의해 주세요</h1>
          <p className="ta-sub">필수 항목에 동의해야 다음 단계로 갈 수 있어요.</p>

          <div role="status">
            {status === 'loading' && <p className="ta-state">동의 항목을 불러오고 있어요.</p>}
          </div>
          {status === 'error' && (
            <div className="ta-state">
              <p role="alert">동의 항목을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
              <button type="button" className="sl-btn ta-retry" onClick={handleRetry}>다시 시도</button>
            </div>
          )}
          {status === 'ready' && (
            <>
              <label className="ta-all">
                <input type="checkbox" checked={allChecked} onChange={e => toggleAll(e.target.checked)} />
                <span>
                  <b>전체 동의하기</b>
                  <small>선택 항목을 포함해 모두 동의합니다. 선택 항목은 동의하지 않아도 가입할 수 있어요.</small>
                </span>
              </label>

              <ul className="ta-list">
                {items.map(item => (
                  <li key={item.key} className={tried && item.required && !checked[item.key] ? 'is-error' : ''}>
                    <label>
                      <input type="checkbox" checked={Boolean(checked[item.key])}
                        onChange={e => setChecked(prev => ({ ...prev, [item.key]: e.target.checked }))} />
                      <span>
                        <span className="ta-item-title">
                          <em className={item.required ? 'is-required' : ''}>[{item.required ? '필수' : '선택'}]</em> {item.title}
                        </span>
                        {item.desc && <small>{item.desc}</small>}
                      </span>
                    </label>
                    <button type="button" className="ta-view" aria-pressed={docKey === item.key}
                      onClick={() => setDocKey(item.key)}>
                      보기
                    </button>
                  </li>
                ))}
              </ul>

              {tried && missing.length > 0 && (
                <p className="ta-error" role="alert">필수 항목({missing.map(m => m.title).join(', ')})에 동의해 주세요.</p>
              )}

              <button type="submit" className="sl-btn sl-btn-primary ta-submit">동의하고 계속하기</button>
            </>
          )}
        </form>

        {openItem && (
          <aside className="ta-aside">
            <TermDoc doc={openItem.doc} required={openItem.required} />
          </aside>
        )}
      </div>
    </FlowLayout>
  );
}
