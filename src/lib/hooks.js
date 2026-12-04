import { useEffect, useState, useCallback, useSyncExternalStore } from 'react';
import { api, session } from './api.js';

/** GET a path and keep {data, loading, error, reload}. */
export function useFetch(path, role) {
  const [s, setS] = useState({ loading: true, data: null, error: '' });
  const [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    setS((x) => ({ ...x, loading: true, error: '' }));
    api(path, { role }).then((data) => live && setS({ loading: false, data, error: '' })).catch((e) => live && setS((x) => ({ ...x, loading: false, error: e.message })));
    return () => { live = false; };
  }, [path, role, n]);
  const reload = useCallback(() => setN((x) => x + 1), []);
  return { ...s, reload };
}

/** Login state of a portal ('admin' | 'partner'). */
export function useSession(role) {
  const sub = (cb) => { window.addEventListener('illam-auth', cb); return () => window.removeEventListener('illam-auth', cb); };
  const token = useSyncExternalStore(sub, () => session.token(role), () => '');
  return { token, user: token ? session.user(role) : null };
}

/** Public list of service areas (managed by the admin). Cached for the page session. */
let areaCache = null;
export function useAreas() {
  const [areas, setAreas] = useState(areaCache || []);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    api('/areas').then((a) => {
      if (!Array.isArray(a)) throw new Error('The API returned an invalid service areas list.');
      areaCache = a;
      if (live) { setAreas(a); setError(''); }
    }).catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, []);
  return { areas, error };
}
export const clearAreaCache = () => { areaCache = null; };
