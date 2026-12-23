import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import FlowLayout from '../../components/layout/FlowLayout.jsx';
import useApi from '../../api/useApi.js';
import RequireAuth from '../../auth/RequireAuth.jsx';
import { useUser } from '../../auth/session.js';
import ApiErrorView from '../error/ApiErrorView.jsx';
import { directionParticle, groupCounts, totalCount } from './classifyData.js';
import './ClassifyResultPage.css';

// Figma "U10 분류 결과 요약" (02 사용자 — 약관·상황 입력·분류 결과)
// 상황 입력을 마치면 오는 화면. 판정이 끝날 때까지 기다렸다가 정책을 세 묶음으로 나눠 보여줘요.

const POLL_MS = 2000;

export default function ClassifyResultPage() {
  return <RequireAuth><Result /></RequireAuth>;
}

function Waiting({ children }) {
  return (
    <FlowLayout>
      <div className="sl-wrap cr" role="status">{children}</div>
    </FlowLayout>
  );
}

function Result() {
  const user = useUser();
  const { data, error, loading, reload } = useApi('/me/eligibility/summary');
  const { data: profile, loading: profileLoading } = useApi('/me/profile');
  const running = ['QUEUED', 'RUNNING'].includes(data?.job?.status);

  // 판정은 서버에서 따로 돌아가서, 끝날 때까지 2초마다 다시 물어봐요.
  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setTimeout(reload, POLL_MS);
    return () => window.clearTimeout(timer);
  }, [running, data, reload]);

  if (error) return <ApiErrorView error={error} onRetry={reload} />;
  if (loading || running || profileLoading) {
    return (
      <Waiting>
        <h1>정책 조건을 맞춰 보고 있어요</h1>
        <p className="cr-sub">잠시만 기다려 주세요. 끝나면 결과가 바로 나와요.</p>
      </Waiting>
    );
  }
  const failed = data.job?.status === 'FAILED';
  // 상황을 입력한 적 없는 회원에게도 job.status가 'DONE'으로 와서, 입력을 마쳤는지도 함께 봐요.
  const notJudged = !data.judgedAt && (!data.job || (profile && profile.onboardingStatus !== 'COMPLETED'));
  if (failed || notJudged) {
    return (
      <Waiting>
        <h1>{failed ? '판정을 마치지 못했어요' : '아직 판정한 결과가 없어요'}</h1>
        <p className="cr-sub">{failed ? '입력한 내용은 저장돼 있어요. 결과 보기를 다시 눌러 주세요.' : '내 상황을 입력하면 정책 조건과 맞춰 볼 수 있어요.'}</p>
        <Link to={failed ? '/situation?step=7' : '/situation'} className="sl-btn sl-btn-primary">
          {failed ? '다시 시도하기' : '내 상황 입력하기'}
        </Link>
      </Waiting>
    );
  }

  return (
    <FlowLayout>
      <div className="sl-wrap cr">
        <h1>정책 {totalCount(data.counts).toLocaleString('ko-KR')}개를 확인했어요</h1>
        <p className="cr-sub">
          {data.disclaimer || '입력한 상황과 정책 조건을 하나씩 맞춰 봤어요. 결과는 참고용이고, 최종 지원 여부는 담당 기관 심사로 결정돼요.'}
        </p>
        {/* DEFAULT('기본')는 해당하는 분류가 없다는 뜻이라 보여 주지 않아요. */}
        {profile?.segmentLabel && profile.segment !== 'DEFAULT' && (
          <p className="cr-tags">{user.name}님은<span className="cr-tag">{profile.segmentLabel}</span>{directionParticle(profile.segmentLabel)} 분류됐어요</p>
        )}

        <ul className="cr-groups">
          {groupCounts(data.counts).map(g => (
            <li key={g.key}>
              <div>
                <h2>
                  {g.title}
                  <span className={`cr-count cr-${g.tone}`}>{g.count}개</span>
                </h2>
                <p>{g.desc}</p>
              </div>
              <Link to={g.to} className={`sl-btn${g.primary ? ' sl-btn-primary' : ''}`}>{g.action}</Link>
            </li>
          ))}
        </ul>

        <div className="cr-foot">
          <Link to="/benefits" className="sl-btn sl-btn-primary cr-go">맞춤 혜택 보러 가기</Link>
          <span>나중에 마이페이지에서 다시 볼 수 있어요</span>
        </div>
      </div>
    </FlowLayout>
  );
}
