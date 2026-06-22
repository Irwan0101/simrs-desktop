import { useState, useEffect, useCallback, useRef } from 'react';

export function useAsyncData<T>(
  mockData: T,
  apiMethod: (...args: any[]) => Promise<T>,
  params: any[] = []
): { data: T; loading: boolean; error: string | null; refetch: () => Promise<void> } {
  const [data, setData] = useState<T>(mockData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const apiRef = useRef(apiMethod);
  const mockRef = useRef(mockData);
  const paramsRef = useRef(params);
  apiRef.current = apiMethod;
  mockRef.current = mockData;

  // Detect param changes to trigger re-fetch
  const prevRef = useRef(params);
  const prev = prevRef.current;
  const changed = params.length !== prev.length || params.some((p, i) => p !== prev[i]);
  if (changed) prevRef.current = params;

  useEffect(() => {
    paramsRef.current = params;
    let cancel = false;
    setLoading(true);
    setError(null);
    apiRef.current(...params).then(r => { if (!cancel) setData(r); })
      .catch(() => { if (!cancel) { setData(mockRef.current); setError(null); } })
      .finally(() => { if (!cancel) setLoading(false); });
    return () => { cancel = true; };
  }, [version]);

  // Trigger re-fetch when params change (increment version)
  useEffect(() => {
    if (changed) setVersion(v => v + 1);
  }, [changed]);

  const refetch = useCallback(async () => { setVersion(v => v + 1); }, []);

  return { data, loading, error, refetch };
}
