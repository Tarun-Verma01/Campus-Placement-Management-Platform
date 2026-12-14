import { useCallback, useEffect, useEffectEvent, useState, useSyncExternalStore } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';

export function useEscape(callback) {
  const onEscape = useEffectEvent(callback);
  useEffect(() => {
    const listener = (event) => {
      if (event.key === 'Escape') onEscape();
    };
    document.addEventListener('keydown', listener);
    return () => document.removeEventListener('keydown', listener);
  }, []);
}

// Keep last good data visible during refreshes; never reuse it for another account.
export function useResources(paths, { refreshInterval = 30000 } = {}) {
  const key = paths.join('|');
  const scope = useAuth()?.session?.token || '';
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({
    key,
    scope,
    data: null,
    loading: true,
    error: '',
    updatedAt: null,
  });
  const refresh = useCallback(() => {
    setState((previous) => ({ ...previous, loading: true, error: '' }));
    setVersion((previous) => previous + 1);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    Promise.all(key.split('|').map((path) => api(path, { signal: controller.signal })))
      .then((data) => {
        if (!controller.signal.aborted)
          setState({ key, scope, data, loading: false, error: '', updatedAt: Date.now() });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState((previous) => ({
            key,
            scope,
            data: previous.key === key && previous.scope === scope ? previous.data : null,
            loading: false,
            error: error.message,
            updatedAt: previous.updatedAt,
          }));
      });
    return () => controller.abort();
  }, [key, scope, version]);
  useEffect(() => {
    const onFocus = () => {
      if (!document.hidden) refresh();
    };
    const onChange = () => refresh();
    window.addEventListener('focus', onFocus);
    window.addEventListener('placementhub:data-changed', onChange);
    const timer = refreshInterval ? window.setInterval(onFocus, refreshInterval) : null;
    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('placementhub:data-changed', onChange);
      if (timer) window.clearInterval(timer);
    };
  }, [refresh, refreshInterval]);
  const current =
    state.key === key && state.scope === scope
      ? state
      : { data: null, loading: true, error: '', updatedAt: null };
  return {
    data: current.data,
    loading: current.loading,
    error: current.error,
    updatedAt: current.updatedAt,
    refresh,
  };
}

export function useMediaQuery(query) {
  const subscribe = useCallback(
    (callback) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', callback);
      return () => media.removeEventListener('change', callback);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
