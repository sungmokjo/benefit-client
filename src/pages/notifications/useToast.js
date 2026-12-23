import { useCallback, useEffect, useState } from 'react';

// 같은 문구를 다시 띄워도 보여 주는 시간이 새로 시작되게 객체로 담아요.
export default function useToast() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback(text => setToast({ text }), []);
  return [toast?.text, showToast];
}
