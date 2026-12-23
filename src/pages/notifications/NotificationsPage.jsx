import { useState } from 'react';
import ApiNotifications from './ApiNotifications.jsx';
import NotificationFeed from './NotificationFeed.jsx';
import NotificationsView from './NotificationsView.jsx';
import { exampleNotifications } from './notificationsData.js';
import useToast from './useToast.js';

// src/api/client.js가 주소를 읽는 방식과 같아야 합니다.
const hasApi = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '') !== '';

// API 주소가 없는 배포에서는 예시 화면을 보여 줍니다.
export default function NotificationsPage() {
  return hasApi ? <ApiNotifications /> : <ExampleNotifications />;
}

function ExampleNotifications() {
  const [items, setItems] = useState(exampleNotifications);
  const [toast, showToast] = useToast();
  const unreadCount = items.filter(item => !item.read).length;

  function readOne({ id }) {
    setItems(previous => previous.map(item => (item.id === id ? { ...item, read: true } : item)));
  }

  function readAll() {
    setItems(previous => previous.map(item => ({ ...item, read: true })));
    showToast('모든 알림을 읽음으로 바꿨어요');
  }

  return (
    <NotificationsView onReadAll={readAll} isReadAllDisabled={!unreadCount} toast={toast}>
      <NotificationFeed items={items} unreadCount={unreadCount} onRead={readOne} />
    </NotificationsView>
  );
}
