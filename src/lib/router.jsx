/* Minimal history-API router (no dependency). Real URLs like /services/plumbing and /admin/bookings. */
import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const Ctx = createContext(null);
export function Router({ children }) {
  const [loc, setLoc] = useState({ pathname: location.pathname, search: location.search });
  useEffect(() => {
    const on = () => setLoc({ pathname: location.pathname, search: location.search });
    window.addEventListener('popstate', on); return () => window.removeEventListener('popstate', on);
  }, []);
  const navigate = useCallback((to, opts = {}) => {
    if (opts.replace) history.replaceState(null, '', to); else history.pushState(null, '', to);
    setLoc({ pathname: location.pathname, search: location.search });
    if (!opts.keepScroll) window.scrollTo(0, 0);
  }, []);
  return <Ctx.Provider value={{ ...loc, navigate }}>{children}</Ctx.Provider>;
}
export const useRouter = () => useContext(Ctx);
export function Link({ to, children, onClick, replace, ...rest }) {
  const { navigate } = useRouter();
  const external = /^(https?:|mailto:|tel:)/.test(to);
  return <a href={to} {...rest} onClick={(e) => {
    if (onClick) onClick(e);
    if (external || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || rest.target === '_blank') return;
    e.preventDefault(); navigate(to, { replace });
  }}>{children}</a>;
}
/** Returns the path segments below a prefix, e.g. segs('/admin/bookings/IL360-1', '/admin') -> ['bookings','IL360-1'] */
export const segs = (pathname, prefix) => pathname.slice(prefix.length).split('/').filter(Boolean);
