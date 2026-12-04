/* Thin fetch wrapper for the ILLAM360 API. Admin and partner sessions use JWT tokens kept separately. */
const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TK = (role) => 'illam360_token_' + role, UK = (role) => 'illam360_user_' + role;

const read = (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
export const session = {
  token: (role) => read(TK(role)),
  user: (role) => { try { return JSON.parse(read(UK(role)) || 'null'); } catch { return null; } },
  set(role, token, user) { try { localStorage.setItem(TK(role), token); localStorage.setItem(UK(role), JSON.stringify(user)); } catch { /* private mode */ } window.dispatchEvent(new Event('illam-auth')); },
  clear(role) { try { localStorage.removeItem(TK(role)); localStorage.removeItem(UK(role)); } catch { /* ignore */ } window.dispatchEvent(new Event('illam-auth')); },
};

async function call(path, { method = 'GET', body, role } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const t = role && session.token(role); if (t) headers.Authorization = 'Bearer ' + t;
  let res;
  try { res = await fetch(BASE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined }); }
  catch { throw new Error('Cannot reach the server. Please check your internet connection and try again.'); }
  if (res.status === 401 && role) session.clear(role);   // token expired: the portal shows the login page again
  return res;
}
export async function api(path, opts) {
  const res = await call(path, opts);
  const contentType = res.headers.get('content-type') || '';
  if (!/\bjson\b/i.test(contentType)) {
    throw new Error('The API returned a web page instead of data. Set VITE_API_URL to your Render API URL ending in /api.');
  }
  let data;
  try { data = await res.json(); }
  catch { throw new Error('The API returned an invalid response. Check the Render service and try again.'); }
  if (!res.ok) throw new Error((data && data.error) || 'Something went wrong. Please try again.');
  return data;
}
export const post = (path, body, role) => api(path, { method: 'POST', body: body ?? {}, role });

/** Downloads a file (Excel) that needs the login token. */
export async function download(path, filename, role) {
  const res = await call(path, { role });
  if (!res.ok) { let m = 'Download failed.'; try { m = (await res.json()).error || m; } catch { /* ignore */ } throw new Error(m); }
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement('a'); a.href = url; a.download = filename + '.xlsx'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
