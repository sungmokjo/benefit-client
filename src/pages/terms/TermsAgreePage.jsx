import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import FlowLayout from '../../components/layout/FlowLayout.jsx';
import { api } from '../../api/memberApi.js';
import useApi from '../../api/useApi.js';
import { useUser } from '../../auth/session.js';
import ApiErrorView from '../error/ApiErrorView.jsx';
import {
  signupSteps, buildTermItems, hasRequiredTerms, initialChecked, consentsToSend, placeholderTerms, placeholderTermsDoc,
} from './termsAgreeData.js';
import './TermsAgreePage.css';

// Figma "U08 약관 동의" (02 사용자 — 약관·상황 입력·분류 결과)
// 왼쪽: 동의 항목, 오른쪽: '보기'를 누른 약관 내용 (처음에는 개인정보 수집·이용 동의)

const CURRENT_STEP = 1; // 0부터 셈: 2. 약관 동의

// 바뀐 약관에 다시 동의한 회원은 상황을 이미 입력했으므로, 보던 화면으로 돌려보내요. 확인하지 못하면 상황 입력으로 가요.
async function pathAfterConsent(from) {
  try {
    const { data } = await api.get('/me/profile');
    return data?.onboardingStatus === 'COMPLETED' ? from ?? '/' : '/situation';
  } catch {
    return '/situation';
  }
}

function TermDoc({ item }) {
  const { doc } = item;
  // 이용약관은 전문을 따로 불러와요. 다른 항목은 목록에 받은 내용(수집 항목·목적·보유 기간)으로 충분해요.
  const full = useApi(item.id === 'TERMS' ? `/legal-documents/TERMS?version=${item.version}` : null, placeholderTermsDoc);
  return (
    <section className="ta-doc" aria-live="polite">
      <h2>
        {doc.title}
        <span className={`sl-label ${item.required ? 'sl-label-info' : 'sl-label-mute'}`}>{item.required ? '필수' : '선택'}</span>
      </h2>
      <p className="ta-doc-lead">{doc.lead}</p>

      {full.loading && <p>약관을 불러오고 있어요…</p>}
      {full.error && <p role="alert">{full.error.message} <button type="button" className="ta-view" onClick={full.reload}>다시 시도</button></p>}
      {full.data && <p className="ta-content">{full.data.content}</p>}

      {doc.table && (
        <table className="ta-table">
          <thead>
            <tr>{doc.table.head.map(h => <th key={h} scope="col">{h}</th>)}</tr>
          </thead>
          <tbody>
            {doc.table.rows.map(row => (
              <tr key={row[0]}>{row.map((cell, i) => <td key={doc.table.head[i]}>{cell}</td>)}</tr>
            ))}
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
          <p>{doc.notice.body}</p>
        </div>
      )}

      {item.version && <p className="ta-meta">버전 {item.version}</p>}
    </section>
  );
}

// 계정이 바뀌면 동의 내역을 다시 조회하도록, 조회하는 화면 전체를 계정별로 새로 만들어요.
export default function TermsAgreePage() {
  const user = useUser();
  return <TermsLoader key={user?.userId ?? 'guest'} user={user} />;
}

function TermsLoader({ user }) {
  const terms = useApi('/terms', placeholderTerms);
  // 로그인했으면 전에 동의한 내역을 불러와 채워요.
  const mine = useApi(user ? '/me/consents' : null, { data: { consents: [] } });

  const failed = [terms, mine].find(r => r.error);
  if (failed) return <ApiErrorView error={failed.error} onRetry={failed.reload} />;
  if (!terms.data || mine.loading) {
    return <FlowLayout><p className="sl-wrap ta-loading" role="status">약관을 불러오고 있어요…</p></FlowLayout>;
  }
  if (!hasRequiredTerms(terms.data.items)) return <ApiErrorView error={{ status: 500 }} onRetry={terms.reload} />;
  return <TermsForm items={buildTermItems(terms.data.items)} consents={mine.data?.consents ?? []} />;
}

function TermsForm({ items, consents }) {
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const user = useUser();
  // 전에 동의한 적이 없는 항목은 모두 비워 둡니다(미리 체크해 두지 않음).
  const [checked, setChecked] = useState(() => initialChecked(items, consents));
  const [docId, setDocId] = useState('PRIVACY_REQUIRED');
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState('');

  const allChecked = items.every(t => checked[t.id]);
  const missing = items.filter(t => t.required && !checked[t.id]);

  async function submit(event) {
    event.preventDefault();
    if (missing.length) {
      setTried(true);
      return;
    }
    if (sending) return;
    if (!user) {
      navigate('/login', { state: { from: '/signup/terms' } });
      return;
    }
    setSending(true);
    setFailure('');
    try {
      await api.put('/me/consents', { consents: consentsToSend(items, consents, checked) });
      navigate(await pathAfterConsent(from));
    } catch (error) {
      setFailure(error.message);
      setSending(false);
    }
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

          <h1>약관에 동의해 주세요</h1>
          <p className="ta-sub">필수 항목에 동의해야 다음 단계로 갈 수 있어요.</p>

          <label className="ta-all">
            <input type="checkbox" checked={allChecked}
              onChange={e => setChecked(Object.fromEntries(items.map(t => [t.id, e.target.checked])))} />
            <span>
              <b>전체 동의하기</b>
              <small>선택 항목을 포함해 모두 동의합니다. 선택 항목은 동의하지 않아도 가입할 수 있어요.</small>
            </span>
          </label>

          <ul className="ta-list">
            {items.map(item => (
              <li key={item.id} className={tried && item.required && !checked[item.id] ? 'is-error' : ''}>
                <label>
                  <input type="checkbox" checked={!!checked[item.id]}
                    onChange={e => setChecked(prev => ({ ...prev, [item.id]: e.target.checked }))} />
                  <span>
                    <span className="ta-item-title">
                      <em className={item.required ? 'is-required' : ''}>[{item.required ? '필수' : '선택'}]</em> {item.title}
                    </span>
                    {item.desc && <small>{item.desc}</small>}
                  </span>
                </label>
                <button type="button" className="ta-view" aria-pressed={docId === item.id} onClick={() => setDocId(item.id)}>
                  보기
                </button>
              </li>
            ))}
          </ul>

          {tried && missing.length > 0 && (
            <p className="ta-error" role="alert">필수 항목({missing.map(m => m.title).join(', ')})에 동의해 주세요.</p>
          )}
          {failure && <p className="ta-error" role="alert">{failure}</p>}

          <button type="submit" className="sl-btn sl-btn-primary ta-submit" disabled={sending}>
            {sending ? '저장하는 중…' : '동의하고 계속하기'}
          </button>
        </form>

        <aside className="ta-aside">
          <TermDoc key={docId} item={items.find(t => t.id === docId) ?? items[0]} />
        </aside>
      </div>
    </FlowLayout>
  );
}
