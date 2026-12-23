import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useUser } from '../../auth/session.js';
import NotificationFeed from './NotificationFeed.jsx';
import NotificationsView from './NotificationsView.jsx';
import { fetchNotifications, patchRead } from './notificationsApi.js';
import useToast from './useToast.js';

function LoginNotice() {
  const location = useLocation();
  return (
    <div className="nf-empty">
      <p>로그인하면 내 알림을 볼 수 있어요.</p>
      <Link className="sl-btn sl-btn-primary" to="/login" state={{ from: location.pathname + location.search }}>로그인</Link>
    </div>
  );
}

const markItems = (items, isTarget) => items.map(item => (isTarget(item) ? { ...item, read: true } : item));

function NotificationsScreen({ isLoggedIn }) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ tick: null });
  const [isReadingAll, setIsReadingAll] = useState(false);
  const [toast, showToast] = useToast();
  // state는 다음 렌더링 전까지 바뀌지 않아 빠른 연속 클릭을 막지 못하므로 ref로 막아요.
  const sendingIdsRef = useRef(new Set());
  const readingAllRef = useRef(false);
  const areaRef = useRef(null);

  useEffect(() => {
    if (!isLoggedIn) return undefined;
    const controller = new AbortController();
    let ignore = false;
    fetchNotifications(controller.signal).then(
      inbox => { if (!ignore) setResult({ tick, pendingIds: [], ...inbox }); },
      error => { if (!ignore) setResult({ tick, error }); },
    );
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [isLoggedIn, tick]);

  const isLoading = result.tick !== tick;
  const isReady = isLoggedIn && !isLoading && !result.error;

  // 보내는 중인 알림은 읽은 것으로 먼저 보여 주고, 실패하면 pendingIds에서 빠지면서 되돌아가요.
  const pendingIds = new Set(isReady ? result.pendingIds : []);
  const items = isReady ? markItems(result.items, item => pendingIds.has(item.id)) : [];
  const pendingUnread = isReady ? result.items.filter(item => !item.read && pendingIds.has(item.id)).length : 0;
  const unreadCount = isReady ? Math.max(0, result.unreadCount - pendingUnread) : 0;

  const hasSending = () => sendingIdsRef.current.size > 0 || readingAllRef.current;

  async function readOne({ id, read }) {
    if (read || sendingIdsRef.current.has(id)) return;
    sendingIdsRef.current.add(id);
    setResult(previous => ({ ...previous, pendingIds: [...previous.pendingIds, id] }));
    try {
      const serverUnread = await patchRead({ notificationIds: [id] });
      sendingIdsRef.current.delete(id);
      // 다른 요청이 남아 있으면 응답의 수는 곧 낡으므로 이번 한 건만 빼요.
      const useServerUnread = !hasSending() && typeof serverUnread === 'number';
      setResult(previous => {
        const wasUnread = previous.items.some(item => item.id === id && !item.read);
        return {
          ...previous,
          items: markItems(previous.items, item => item.id === id),
          pendingIds: previous.pendingIds.filter(pendingId => pendingId !== id),
          // 이미 읽음이면 '모두 읽음'이 먼저 끝난 것이라 수를 그대로 둬요.
          unreadCount: !wasUnread ? previous.unreadCount
            : useServerUnread ? serverUnread : Math.max(0, previous.unreadCount - 1),
        };
      });
    } catch {
      sendingIdsRef.current.delete(id);
      setResult(previous => ({ ...previous, pendingIds: previous.pendingIds.filter(pendingId => pendingId !== id) }));
      showToast('읽음 처리하지 못했어요. 다시 시도해 주세요.');
    }
  }

  async function readAll() {
    if (readingAllRef.current) return;
    readingAllRef.current = true;
    setIsReadingAll(true);
    try {
      const serverUnread = await patchRead({ all: true });
      setResult(previous => ({
        ...previous,
        items: markItems(previous.items, () => true),
        unreadCount: typeof serverUnread === 'number' ? serverUnread : 0,
      }));
      showToast('모든 알림을 읽음으로 바꿨어요');
      // 버튼이 비활성화되면서 포커스를 잃지 않게 목록 영역으로 옮겨요.
      areaRef.current?.focus();
    } catch {
      showToast('모두 읽음 처리하지 못했어요. 다시 시도해 주세요.');
    }
    readingAllRef.current = false;
    setIsReadingAll(false);
  }

  function retry() {
    setTick(previous => previous + 1);
    areaRef.current?.focus();
  }

  function renderContent() {
    if (!isLoggedIn) return <LoginNotice />;
    if (isLoading) return <p className="nf-empty" role="status">알림을 불러오고 있어요.</p>;
    if (result.error) {
      return (
        <div className="nf-empty">
          <p role="alert">알림을 불러오지 못했어요.</p>
          <button type="button" className="sl-btn" onClick={retry}>다시 시도</button>
        </div>
      );
    }
    return <NotificationFeed items={items} unreadCount={unreadCount} truncated={result.truncated} onRead={readOne} />;
  }

  return (
    <NotificationsView onReadAll={isLoggedIn ? readAll : undefined}
      isReadAllDisabled={!unreadCount || isReadingAll} toast={toast}>
      <div ref={areaRef} tabIndex={-1}>{renderContent()}</div>
    </NotificationsView>
  );
}

// 계정이 바뀌면 앞사람의 알림과 상단바 수가 남지 않도록 화면 전체를 새로 만들어요.
export default function ApiNotifications() {
  const user = useUser();
  return <NotificationsScreen key={user?.userId ?? 'guest'} isLoggedIn={!!user} />;
}
