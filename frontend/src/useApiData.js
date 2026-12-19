import { useEffect, useState } from 'react';

export default function useApiData(url) {
  const [result, setResult] = useState({ data: null, loading: Boolean(url), error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!url) return;

    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          const error = new Error(`HTTP error! status: ${response.status}`);
          error.status = response.status;
          throw error;
        }
        const data = await response.json();
        if (!controller.signal.aborted) {
          setResult({ data, loading: false, error: null });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({ data: null, loading: false, error });
        }
      }
    }

    load();
    return () => controller.abort();
  }, [url, attempt]);

  function retry() {
    setResult({ data: null, loading: true, error: null });
    setAttempt(current => current + 1);
  }

  return { ...result, retry };
}
