import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SiteLayout, { Breadcrumb, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { tabs, typeLabel, notifications, channels } from './notificationsData.js';
import './NotificationsPage.css';

export default function NotificationsPage() {
  const [items, setItems] = useState(notifications);
  const [tab, setTab] = useState('all');
  const [settings, setSettings] = useState(() => Object.fromEntries(channels.map(([key, , on]) => [key, on])));
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const unread = items.filter(n => !n.read).length;
  const list = tab === 'all' ? items : items.filter(n => n.type === tab);
  const count = key => (key === 'all' ? items.length : items.filter(n => n.type === key).length);

  function markAllRead() {
    if (!unread) return;
    setItems(prev => prev.map(n => ({ ...n, read: true })));
    setToast('모든 알림을 읽음으로 바꿨어요');
  }

  function markRead(id) {
    setItems(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  }

  function toggleSetting(key, label) {
    const next = !settings[key];
    setSettings(prev => ({ ...prev, [key]: next }));
    setToast(`${label} ${next ? '켬' : '끔'}`);
  }

  return (
    <SiteLayout>
      <div className="sl-wrap nf">
        <Breadcrumb items={[['알림함']]} />
        <div className="nf-title-row">
          <div>
            <h1>알림함</h1>
            <p className="nf-sub">일정, 새 맞춤 정책, 정책 변경 소식을 모았어요</p>
          </div>
          <button type="button" className="sl-btn" onClick={markAllRead} disabled={!unread}>모두 읽음 처리</button>
        </div>

        <div className="nf-body">
          <section className="nf-main">
            <div className="nf-tabs" role="tablist">
              {tabs.map(([key, label]) => (
                <button key={key} type="button" role="tab" aria-selected={tab === key}
                  className={tab === key ? 'is-active' : ''} onClick={() => setTab(key)}>
                  {label} <span>{count(key)}</span>
                </button>
              ))}
            </div>
            <p className="nf-info">※ 읽지 않은 알림 {unread}건 · 알림은 90일 동안 보관돼요.</p>

            {list.length === 0 ? (
              <p className="nf-empty">알림이 없어요.</p>
            ) : (
              <ul className="nf-list">
                {list.map(n => (
                  <li key={n.id} className={n.read ? 'is-read' : 'is-unread'}>
                    <Link to={n.to} onClick={() => markRead(n.id)}>
                      <span className="nf-type">{typeLabel[n.type]}</span>
                      <span className="nf-text">
                        <b>
                          {!n.read && <em className="nf-new">새 알림</em>}
                          {n.title}
                        </b>
                        <span>{n.body}</span>
                      </span>
                      <time>{n.time}</time>
                      <span className="nf-arrow" aria-hidden="true">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <aside className="nf-side">
            <h2>알림 받는 방법</h2>
            <ul>
              {channels.map(([key, label]) => (
                <li key={key}>
                  <span>{label}</span>
                  <button type="button" role="switch" aria-checked={settings[key]} aria-label={label} className="nf-switch"
                    onClick={() => toggleSetting(key, label)}>
                    {settings[key] ? '켬' : '끔'}
                  </button>
                </li>
              ))}
            </ul>
            <Link className="sl-btn nf-more" to="/mypage?tab=notifications">알림 설정 자세히</Link>
          </aside>
        </div>

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
