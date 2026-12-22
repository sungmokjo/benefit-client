import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon.jsx';
import ErrorView from './ErrorView.jsx';

// Figma "E03 500 — 일시적 오류"
// 화면을 그리다 오류가 나면 ErrorBoundary가 이 화면을 보여 줍니다.
// 서버가 오류 번호(traceId)를 주면 errorId로 넘기고, 없으면 화면에서 하나 만듭니다.

function makeErrorId() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const tail = Math.random().toString(16).slice(2, 6).toUpperCase();
  return `ERR-${ymd}-${tail}`;
}

export default function ServerErrorPage({ errorId, onRetry }) {
  const [id] = useState(() => errorId || makeErrorId());
  const [toast, setToast] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(id);
      setToast('오류 번호를 복사했어요');
    } catch {
      setToast('복사하지 못했어요. 번호를 직접 적어 주세요.');
    }
    setTimeout(() => setToast(''), 2400);
  }

  return (
    <ErrorView icon="serverBolt" code="오류 코드 500" title="잠시 후 다시 시도해 주세요"
      lines={['일시적인 문제로 화면을 불러오지 못했어요.', '문제가 계속되면 오류 번호와 함께 고객센터로 알려주세요.']}
      actions={(
        <>
          <button type="button" className="er-btn er-btn-primary" onClick={onRetry || (() => window.location.reload())}>
            <Icon name="refresh" size={16} />다시 시도
          </button>
          <Link to="/" className="er-btn" onClick={onRetry}>홈으로 가기</Link>
        </>
      )}>
      <p className="er-ref">
        오류 번호 <b>{id}</b>
        <button type="button" onClick={copy} aria-label="오류 번호 복사"><Icon name="copy" size={17} /></button>
      </p>
      {toast && <p className="er-toast" role="status">{toast}</p>}
    </ErrorView>
  );
}
