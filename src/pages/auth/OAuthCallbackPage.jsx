import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import FlowLayout from '../../components/layout/FlowLayout.jsx';
import { api } from '../../api/memberApi.js';
import { nextPath, pendingSignup, takePendingLogin } from '../../auth/oauth.js';
import { signIn } from '../../auth/session.js';
import { requiredTypes } from '../terms/termsAgreeData.js';
import './Auth.css';

// 카카오·네이버 로그인 창에서 돌아오는 화면이에요. 받은 인가 코드를 서버에 보내 로그인합니다.

// 서버가 기존 회원에게도 약관 동의가 필요하다고 알려 줄 때가 있어서, 실제 동의 내역을 확인해요.
async function hasRequiredConsents() {
  try {
    const { data } = await api.get('/me/consents');
    return !data.reconsentRequired
      && requiredTypes.every(type => data.consents.some(c => c.type === type && c.agreed));
  } catch {
    return false; // 확인하지 못하면 약관 화면에서 다시 불러와요.
  }
}

async function finishLogin(params) {
  const pending = takePendingLogin(params.get('state'));
  if (params.get('error')) throw new Error('로그인을 취소했어요.');
  const authorizationCode = params.get('code');
  if (!pending || !authorizationCode) throw new Error('로그인 정보를 확인하지 못했어요. 처음부터 다시 시도해 주세요.');

  const { provider, from, state, redirectUri } = pending;
  const { data } = await api.auth(`/auth/social/${provider}`, { authorizationCode, redirectUri, state });
  if (data.signupRequired) {
    pendingSignup.save({ signupToken: data.signupToken, emailProvided: data.emailProvided, provider, from });
    return '/register/social';
  }
  await signIn(data.accessToken);
  if (data.onboardingStatus === 'CONSENT_REQUIRED' && !data.reconsentRequired && await hasRequiredConsents()) return from ?? '/';
  return nextPath({ ...data, from });
}

// 인가 코드는 한 번만 쓸 수 있어서, 같은 주소로 화면이 두 번 그려져도 요청은 한 번만 보내요.
let last = { query: null, promise: null };

function finishOnce(params) {
  const query = params.toString();
  if (last.query !== query) last = { query, promise: finishLogin(params) };
  return last.promise;
}

export default function OAuthCallbackPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    finishOnce(params).then(
      to => { if (!ignore) navigate(to, { replace: true }); },
      e => { if (!ignore) setError(e.message); },
    );
    return () => { ignore = true; };
  }, [params, navigate]);

  return (
    <FlowLayout>
      <div className="sl-wrap au">
        <section className="au-card au-card-login" aria-live="polite">
          <h1 className="au-center">{error ? '로그인하지 못했어요' : '로그인하고 있어요'}</h1>
          <p className="au-sub au-center">{error || '잠시만 기다려 주세요.'}</p>
          {error && <Link to="/login" replace className="au-btn au-btn-primary">로그인 화면으로</Link>}
        </section>
      </div>
    </FlowLayout>
  );
}
