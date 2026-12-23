import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../../components/common/Icon.jsx';
import { api } from '../../api/memberApi.js';
import useApi from '../../api/useApi.js';
import { useUser } from '../../auth/session.js';
import { categories, ddayText } from '../main/homeData.js';
import ErrorView from './ErrorView.jsx';

// Figma "E02 404 — 정책 없음·종료"
// 정책 상세(/benefits/:id)에서 정책을 못 찾거나 종료됐을 때 이 컴포넌트를 그대로 보여 주면 됩니다.
//   if (!policy) return <PolicyGonePage />;
// 추천은 로그인했으면 내 맞춤 혜택, 아니면 전체 정책에서 두 개를 가져와요. 없으면 추천 영역을 숨겨요.

function SuggestCard({ policy }) {
  const user = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const [saved, setSaved] = useState(!!policy.isFavorite);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function toggleSave() {
    if (!user) {
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }
    setSending(true);
    setError('');
    try {
      const path = `/me/favorites/${policy.policyId}`;
      if (saved) await api.delete(path);
      else await api.put(path);
      setSaved(!saved);
    } catch (e) {
      setError(e.message);
    }
    setSending(false);
  }

  const category = categories.find(c => c.code === policy.category)?.label;
  return (
    <li className="er-card">
      <div className="er-card-top">
        {policy.statusLabel && (
          <span className={`er-badge${policy.status === 'LIKELY' ? ' er-badge-ok' : ''}`}>{policy.statusLabel}</span>
        )}
        <span className="er-badge er-badge-info">{ddayText(policy)}</span>
        {category && <span className="er-badge">{category}</span>}
      </div>
      <button type="button" className="er-save" aria-pressed={saved} disabled={sending} onClick={toggleSave}
        aria-label={saved ? `${policy.name} 관심 정책에서 빼기` : `${policy.name} 관심 정책에 저장`}>
        <Icon name="bookmark" size={18} />
      </button>
      <small>{policy.organization}</small>
      <Link to={`/benefits/${policy.policyId}`}>{policy.name}</Link>
      {policy.primaryReason && <p className="er-card-reason">{policy.primaryReason}</p>}
      {error && <p className="er-card-reason" role="alert">{error}</p>}
    </li>
  );
}

export default function PolicyGonePage() {
  const user = useUser();
  const { data } = useApi(user ? '/me/benefits?size=2' : '/policies?size=2');
  const suggestions = data ?? [];
  return (
    <ErrorView icon="fileX" code="오류 코드 404" title="찾는 정책이 없거나 종료됐어요" links={false}
      lines={['정책이 종료됐거나 원천 기관에서 내용이 내려갔어요.', "관심 정책에 저장돼 있었다면 목록에서 '종료'로 표시돼요."]}
      actions={(
        <>
          <Link to="/mypage?tab=interest" className="er-btn"><Icon name="bookmark" size={16} />관심 정책 보기</Link>
          <Link to="/benefits" className="er-btn er-btn-primary">맞춤 혜택 보기</Link>
        </>
      )}>
      {suggestions.length > 0 && (
        <section className="er-suggest" aria-labelledby="er-suggest-title">
          <h2 id="er-suggest-title">대신 이런 정책은 어때요?</h2>
          <ul className="er-cards">
            {suggestions.map(p => <SuggestCard key={p.policyId} policy={p} />)}
          </ul>
        </section>
      )}
    </ErrorView>
  );
}
