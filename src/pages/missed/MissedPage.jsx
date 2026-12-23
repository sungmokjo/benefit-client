import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SiteLayout, { SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { Alert, Icon, PageHead, UnderlineTabs } from '../benefits/ui/BenefitsUi.jsx';
import ApiMissed from './ApiMissed.jsx';
import { tabs, missedBenefits } from './missedData.js';
import './MissedPage.css';

// [배지 문구, 배지 색, 왼쪽 동그라미 아이콘]
const typeInfo = {
  upcoming: ['모집 예정', 'info', 'calendar-clock'],
  closed: ['신청 기간 종료', 'mute', 'clock-fading'],
  retro: ['과거 신청 가능', 'ok', 'calendar-clock'],
};

// src/api/client.js가 주소를 읽는 방식과 같아야 합니다.
const hasApi = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '') !== '';

// API 주소가 없는 배포에서는 예시 화면을 보여 줍니다.
export default function MissedPage() {
  return hasApi ? <ApiMissed /> : <ExampleMissed />;
}

function ExampleMissed() {
  const [params, setParams] = useSearchParams();
  const tab = tabs.some(([key]) => key === params.get('tab')) ? params.get('tab') : 'upcoming';
  const [alerts, setAlerts] = useState(() => Object.fromEntries(missedBenefits.map(b => [b.id, !!b.alerted])));
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const list = missedBenefits.filter(b => b.type === tab);

  function toggleAlert(item) {
    const next = !alerts[item.id];
    setAlerts(prev => ({ ...prev, [item.id]: next }));
    setToast(next ? `'${item.title}' 모집이 시작되면 알려드릴게요` : '알림을 껐어요');
  }

  function renderAction(item) {
    if (item.action === 'next') {
      return <Link className="sl-btn bx-btn ms-btn" to={`/benefits/${item.nextId}`}>다음 학기 보기</Link>;
    }
    if (item.action === 'apply') {
      return <Link className="sl-btn bx-btn ms-btn sl-btn-primary" to={`/benefits/${item.id}`}>지금 신청하기</Link>;
    }
    const on = alerts[item.id];
    return (
      <button type="button" className={`sl-btn bx-btn ms-btn ${on ? 'bx-btn-muted' : 'bx-btn-outline-blue'}`} aria-pressed={on}
        onClick={() => toggleAlert(item)}>
        <Icon name={on ? 'bell-ring' : 'bell'} size={16} /> {on ? '알림 받는 중' : '모집 시작 알림'}
      </button>
    );
  }

  return (
    <SiteLayout>
      <div className="sl-wrap bx-page ms">
        <PageHead crumbs={[['놓친 혜택']]} title="놓친 혜택·모집 예정" onShare={setToast}
          lead="아직 모집 전이거나 이미 끝난 정책과 다음 일정을 모아 봤어요" />

        <UnderlineTabs label="정책 상태로 보기" value={tab}
          onChange={key => setParams(key === 'upcoming' ? {} : { tab: key }, { replace: true })}
          items={tabs.map(([key, label]) => [key, label, missedBenefits.filter(b => b.type === key).length])} />

        <Alert title="일정을 모르면 날짜를 추정하지 않아요">공고나 원천 데이터로 확인된 일정만 보여드려요.</Alert>

        {list.length === 0 ? (
          <p className="ms-empty">해당하는 정책이 없어요.</p>
        ) : (
          <ul className="ms-list">
            {list.map(item => {
              const [badge, tone, icon] = typeInfo[item.type];
              return (
                <li key={item.id} className="ms-item bx-card">
                  <span className="ms-icon"><Icon name={icon} size={22} strokeWidth={1.8} /></span>
                  <div className="ms-main">
                    <div className="ms-meta">
                      <span className={`bx-badge bx-badge-${tone}`}>{badge}</span>
                      <span>{item.agency}</span>
                    </div>
                    <Link to={`/benefits/${item.nextId ?? item.id}`} className="ms-title">{item.title}</Link>
                    <p>{item.desc}</p>
                  </div>
                  <dl className="ms-date"><dt>{item.dateLabel}</dt><dd>{item.date}</dd></dl>
                  <div className="ms-action">{renderAction(item)}</div>
                </li>
              );
            })}
          </ul>
        )}

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
