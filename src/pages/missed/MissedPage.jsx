import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { tabs, missedBenefits } from './missedData.js';
import './MissedPage.css';

const icons = {
  bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  check: <path d="m6 12 4 4 8-8" />,
};

function Icon({ name, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
  );
}

const typeInfo = {
  upcoming: ['모집 예정', 'info'],
  closed: ['신청 기간 종료', 'mute'],
  retro: ['과거 신청 가능', 'ok'],
};

export default function MissedPage() {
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
      return <Link className="sl-btn" to={`/benefits/${item.nextId}`}>다음 학기 보기</Link>;
    }
    if (item.action === 'apply') {
      return <Link className="sl-btn sl-btn-primary" to={`/benefits/${item.id}`}>지금 신청하기</Link>;
    }
    const on = alerts[item.id];
    return (
      <button type="button" className="sl-btn" aria-pressed={on} onClick={() => toggleAlert(item)}>
        <Icon name={on ? 'check' : 'bell'} size={14} /> {on ? '알림 받는 중' : '모집 시작 알림'}
      </button>
    );
  }

  return (
    <SiteLayout>
      <div className="sl-wrap ms">
        <Breadcrumb items={[['놓친 혜택']]} />
        <div className="ms-title-row">
          <div>
            <h1>놓친 혜택 · 모집 예정</h1>
            <p className="ms-sub">아직 모집 전이거나 이미 끝난 정책과 다음 일정을 모아 봤어요</p>
          </div>
          <PageTools onShare={setToast} />
        </div>

        <div className="ms-tabs" role="tablist">
          {tabs.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? 'is-active' : ''}
              onClick={() => setParams(key === 'upcoming' ? {} : { tab: key }, { replace: true })}>
              {label} <span>{missedBenefits.filter(b => b.type === key).length}</span>
            </button>
          ))}
        </div>

        <p className="ms-info">※ 일정을 모르면 날짜를 추정하지 않아요. 공고나 원천 데이터로 확인된 일정만 보여드려요.</p>

        {list.length === 0 ? (
          <p className="ms-empty">해당하는 정책이 없어요.</p>
        ) : (
          <ul className="ms-list">
            {list.map(item => {
              const [badge, tone] = typeInfo[item.type];
              return (
                <li key={item.id} className="ms-item">
                  <div className="ms-main">
                    <div className="ms-meta">
                      <span className={`sl-label sl-label-${tone}`}>{badge}</span>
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
