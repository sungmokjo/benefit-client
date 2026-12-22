import { useCallback, useEffect, useState } from 'react';
import { api } from './memberApi.js';

// 화면이 열릴 때 GET으로 데이터를 받아 오는 훅. path가 null이면 부르지 않아요.
//   const { data, error, loading, reload } = useApi('/notices?size=3');
// placeholder: API 주소가 없는 배포에서만 대신 보여 줄 예시 { data, meta }. 다른 오류는 장애를 알 수 있게 그대로 알려요.
export default function useApi(path, placeholder) {
  const [tick, setTick] = useState(0);
  const key = `${path}#${tick}`;
  const [result, setResult] = useState({ key: null });

  useEffect(() => {
    if (!path) return undefined;
    let ignore = false;
    api.get(path).then(
      ({ data, meta }) => { if (!ignore) setResult({ key, data, meta }); },
      error => { if (!ignore) setResult({ key, error }); },
    );
    return () => { ignore = true; };
  }, [path, key]);

  const reload = useCallback(() => setTick(n => n + 1), []);
  let current = result.key === key ? result : {};
  if (placeholder && current.error?.code === 'CONFIG_ERROR') current = placeholder;
  return { data: current.data, meta: current.meta, error: current.error, loading: !!path && result.key !== key, reload };
}
