import { useEffect } from 'react';
export const DOMAIN = 'https://illam360.in';
function setMeta(attr, key, value) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', value);
}
/** Sets title, description, canonical, Open Graph and optional JSON-LD for the current page. */
export function useSeo({ title, description, path = '/', jsonld, noindex }) {
  useEffect(() => {
    document.title = title;
    setMeta('name', 'description', description || '');
    setMeta('property', 'og:title', title); setMeta('property', 'og:description', description || ''); setMeta('property', 'og:url', DOMAIN + path);
    setMeta('name', 'robots', noindex ? 'noindex,nofollow' : 'index,follow');
    let c = document.head.querySelector('link[rel="canonical"]');
    if (!c) { c = document.createElement('link'); c.rel = 'canonical'; document.head.appendChild(c); }
    c.href = DOMAIN + (path === '/' ? '/' : path);
    document.head.querySelectorAll('script[data-seo]').forEach((s) => s.remove());
    (jsonld ? [].concat(jsonld) : []).forEach((o) => {
      const s = document.createElement('script'); s.type = 'application/ld+json'; s.dataset.seo = '1'; s.textContent = JSON.stringify(o); document.head.appendChild(s);
    });
  }, [title, description, path, noindex, JSON.stringify(jsonld || null)]);
}
