import { useCallback, useEffect, useState } from 'react';
import { api } from './memberApi.js';

// 화면이 열릴 때 GET으로 데이터를 받아 오는 훅. path가 null이면 부르지 않아요.
//   const { data, error, loading, reload } = useApi('/notices?size=3');
export default function useApi(path) {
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
  const current = result.key === key ? result : {};
  return { data: current.data, meta: current.meta, error: current.error, loading: !!path && result.key !== key, reload };
}
