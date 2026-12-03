import { useState } from 'react';
import { Link, useRouter, segs } from '../lib/router.jsx';
import { useSeo } from '../lib/seo.js';
import { useSession } from '../lib/hooks.js';
import { post, session } from '../lib/api.js';
import { UIProvider, LoginScreen } from './ui.jsx';

/** Sidebar layout for the admin and partner portals. Shows the login page until a JWT is stored. */
export default function PortalShell({ role, label, base, home, menu, login, render }) {
  const { token, user } = useSession(role);
  const { pathname, navigate } = useRouter();
  const [open, setOpen] = useState(false);
  useSeo({ title: label + ' | ILLAM360', description: label, path: base, noindex: true });
  if (!token) {
    return (
      <UIProvider>
        <LoginScreen title={login.title} sub={login.sub} fields={login.fields} hint={login.hint}
          onSubmit={async (v) => { const r = await post('/auth/' + role + '/login', v); session.set(role, r.token, r.user); navigate(base + '/' + home, { replace: true }); }} />
      </UIProvider>
    );
  }
  const parts = segs(pathname, base);
  const id = menu.some((m) => m.id === parts[0]) ? parts[0] : home;
  const item = menu.find((m) => m.id === id);
  return (
    <UIProvider>
      <div className="shell">
        <aside className={'side' + (open ? ' open' : '')}>
          <a className="brand" href="/"><b>ILLAM<i>360</i></b><small>{label}</small></a>
          <nav>{menu.map((m) => <Link key={m.id} to={base + '/' + m.id} className={m.id === id ? 'on' : ''} onClick={() => setOpen(false)}>{m.label}</Link>)}</nav>
        </aside>
        <div className="main">
          <header className="top">
            <button className="burger" type="button" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
            <h1>{item.label}</h1>
            <div className="who"><span>{user ? user.name : ''}</span>
              <button className="b b-line b-sm" type="button" onClick={() => { session.clear(role); navigate(base, { replace: true }); }}>Log out</button></div>
          </header>
          <main id="view" tabIndex={-1} key={id}>{render(id)}</main>
        </div>
      </div>
    </UIProvider>
  );
}
