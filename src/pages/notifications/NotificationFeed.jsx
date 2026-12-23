import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'react-router-dom';
import { tabs } from './notificationsData.js';

const VISIBLE_STEP = 20;

function ItemText({ item }) {
  return (
    <>
      <span className="nf-type">{item.label}</span>
      <span className="nf-text">
        <b>
          {!item.read && <em className="nf-new">새 알림</em>}
          {item.title}
        </b>
        <span>{item.body}</span>
      </span>
      {item.dateTime
        ? <time className="nf-time" dateTime={item.dateTime}>{item.time}</time>
        : <span className="nf-time">{item.time}</span>}
    </>
  );
}

// 탭, 안 읽은 수, 목록, 더 보기
export default function NotificationFeed({ items, unreadCount, truncated, onRead }) {
  const [tab, setTab] = useState('all');
  const [visibleCount, setVisibleCount] = useState(VISIBLE_STEP);
  const listRef = useRef(null);

  const list = tab === 'all' ? items : items.filter(item => item.tab === tab);
  const count = key => (key === 'all' ? items.length : items.filter(item => item.tab === key).length);

  function selectTab(key) {
    setTab(key);
    setVisibleCount(VISIBLE_STEP);
  }

  // 마지막에는 버튼이 사라지므로 포커스를 새로 나온 첫 알림으로 옮겨요.
  function showMore() {
    flushSync(() => setVisibleCount(visibleCount + VISIBLE_STEP));
    const row = listRef.current?.children[visibleCount];
    (row?.querySelector('a, button') ?? row)?.focus();
  }

  // 누른 버튼이 사라지므로 포커스를 그 알림에 남겨요.
  function readInPlace(event, item) {
    event.currentTarget.closest('li').focus();
    onRead(item);
  }

  return (
    <>
      <div className="nf-tabs" role="group" aria-label="알림 분류">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={tab === key}
            className={tab === key ? 'is-active' : ''} onClick={() => selectTab(key)}>
            {label} <span>{count(key)}</span>
          </button>
        ))}
      </div>
      <p className="nf-info">
        ※ 읽지 않은 알림 {unreadCount}건{truncated && ` · 최근 ${items.length}건만 보여요`}
      </p>

      {list.length === 0 ? (
        <p className="nf-empty">{items.length === 0 ? '알림이 없어요.' : '이 분류의 알림은 없어요.'}</p>
      ) : (
        <ul className="nf-list" ref={listRef}>
          {list.slice(0, visibleCount).map(item => (
            <li key={item.id} tabIndex={-1} className={item.read ? 'is-read' : 'is-unread'}>
              {item.to ? (
                <Link to={item.to} onClick={() => onRead(item)}>
                  <ItemText item={item} />
                  <span className="nf-arrow" aria-hidden="true">›</span>
                </Link>
              ) : (
                <div className="nf-plain">
                  <ItemText item={item} />
                  {!item.read && (
                    <button type="button" className="sl-btn" aria-label={`${item.title} 읽음 처리`}
                      onClick={event => readInPlace(event, item)}>읽음 처리</button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {list.length > visibleCount && (
        <button type="button" className="sl-btn nf-load" onClick={showMore}>
          더 보기 ({visibleCount}/{list.length})
        </button>
      )}
    </>
  );
}
