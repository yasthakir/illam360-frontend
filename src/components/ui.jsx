/* Shared UI toolkit for the admin, partner and customer portals. */
import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { download } from '../lib/api.js';

/* ---------- toast + dialog host ---------- */
const UICtx = createContext(null);
export const useUI = () => useContext(UICtx);
export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dlg, setDlg] = useState(null);
  const id = useRef(0);
  const toast = useCallback((msg, bad) => {
    const t = { id: ++id.current, msg, bad }; setToasts((l) => [...l, t]);
    setTimeout(() => setToasts((l) => l.filter((x) => x.id !== t.id)), 3300);
  }, []);
  const close = useCallback(() => setDlg(null), []);
  const show = useCallback((render) => setDlg(() => render), []);
  /** Runs an async action; shows an error toast if it fails. Returns the result or null. */
  const run = useCallback(async (fn) => { try { return await fn(); } catch (e) { toast(e.message || 'Something went wrong', true); return null; } }, [toast]);
  const confirm = useCallback((message, onYes, label) => show(({ close }) => (
    <Modal title="Please confirm" onClose={close}><p>{message}</p>
      <div className="actions"><button className="b b-line" type="button" onClick={close}>Cancel</button>
        <button className="b b-red" type="button" onClick={() => { close(); onYes(); }}>{label || 'Yes, continue'}</button></div></Modal>)), [show]);
  return (
    <UICtx.Provider value={{ toast, show, close, run, confirm }}>
      <div className="portal">
        {children}
        {dlg && dlg({ close })}
        <div aria-live="polite">{toasts.map((t) => <div key={t.id} className={'toast show' + (t.bad ? ' bad' : '')} role="status">{t.msg}</div>)}</div>
      </div>
    </UICtx.Provider>
  );
}

export function Modal({ title, onClose, wide, children }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="dlg" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={'dlg-box' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title}>
        <div className="dlg-h"><h2>{title}</h2><button className="dlg-x" type="button" onClick={onClose} aria-label="Close">×</button></div>
        <div className="dlg-b">{children}</div>
      </div>
    </div>
  );
}

/* ---------- form fields ---------- */
function Field({ f, value, onChange }) {
  const cls = 'fld' + (f.full ? ' full' : '');
  const lab = <span>{f.label}{f.required ? ' *' : ''}</span>;
  if (f.type === 'textarea') return <label className={cls}>{lab}<textarea value={value} onChange={(e) => onChange(e.target.value)} /></label>;
  if (f.type === 'select') return (
    <label className={cls}>{lab}<select value={value} onChange={(e) => onChange(e.target.value)}>
      {f.placeholder != null && <option value="">{f.placeholder}</option>}
      {f.options.map((o) => { const v = o.v ?? o, l = o.l ?? o; return <option key={v} value={v}>{l}</option>; })}
    </select></label>);
  if (f.type === 'checkbox') return <label className={cls + ' chk'}><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} /><span>{f.label}</span></label>;
  if (f.type === 'checks') return (
    <fieldset className={cls + ' checks'}><legend>{f.label}</legend>
      {f.options.map((o) => { const v = o.v ?? o, l = o.l ?? o; const on = value.includes(v);
        return <label key={v}><input type="checkbox" checked={on} onChange={() => onChange(on ? value.filter((x) => x !== v) : [...value, v])} /><span>{l}</span></label>; })}
    </fieldset>);
  return <label className={cls}>{lab}<input type={f.type || 'text'} value={value} min={f.min} step={f.step} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} /></label>;
}
const initial = (fields) => Object.fromEntries(fields.map((f) => [f.name, f.value ?? (f.type === 'checkbox' ? false : f.type === 'checks' ? [] : '')]));
/** Controlled form from a field list. onSubmit(values) may throw an Error to show a message. */
export function FieldsForm({ fields, onSubmit, submit = 'Save', onCancel, className = 'fgrid' }) {
  const [vals, setVals] = useState(() => initial(fields));
  const [err, setErr] = useState('');
  const go = (e) => {
    e.preventDefault(); setErr('');
    const miss = fields.find((f) => f.required && f.type !== 'checks' && f.type !== 'checkbox' && !String(vals[f.name]).trim());
    if (miss) { setErr(miss.label + ' is required.'); return; }
    Promise.resolve().then(() => onSubmit(Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])))).catch((x) => setErr(x.message));
  };
  return (
    <form className={className} onSubmit={go} noValidate>
      {fields.map((f) => <Field key={f.name} f={f} value={vals[f.name]} onChange={(v) => setVals((s) => ({ ...s, [f.name]: v }))} />)}
      {err && <p className="ferr full" role="alert">{err}</p>}
      <div className="full actions">{onCancel && <button className="b b-line" type="button" onClick={onCancel}>Cancel</button>}<button className="b b-o" type="submit">{submit}</button></div>
    </form>
  );
}
export function FormDialog({ title, fields, onSubmit, submit, wide, close, children }) {
  return (
    <Modal title={title} onClose={close} wide={wide}>
      {children}
      <FieldsForm fields={fields} submit={submit} onCancel={close} onSubmit={async (v) => { if ((await onSubmit(v)) !== false) close(); }} />
    </Modal>
  );
}

/* ---------- display pieces ---------- */
export const Tag = ({ kind = 'idle', children }) => <span className={'bd bd-' + kind}>{children}</span>;
/** Colours the booking/offer state texts coming from the server. */
export const StateTag = ({ state }) => <Tag kind={/^Done|^Accepted|Accepted$/.test(state) && !/Not/.test(state) ? 'ok' : /Not accepted|Cancelled/.test(state) ? 'bad' : /Waiting|Not assigned/.test(state) ? 'warn' : 'info'}>{state}</Tag>;
export const Card = ({ title, extra, children }) => <section className="card"><div className="ch"><h2>{title}</h2>{extra}</div>{children}</section>;
export const Kpi = ({ label, value, sub }) => <div className="kpi"><span>{label}</span><b>{value}</b>{sub && <small>{sub}</small>}</div>;
export const Empty = ({ children }) => <div className="empty">{children}</div>;
export const Btn = ({ kind = 'line', sm, ...p }) => <button type="button" {...p} className={'b b-' + kind + (sm ? ' b-sm' : '') + (p.className ? ' ' + p.className : '')} />;
export const KV = ({ rows }) => <table className="kv"><tbody>{rows.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>;
export const Loading = ({ state }) => (state.error ? <div className="empty" role="alert">{state.error} <button className="b b-line b-sm" type="button" onClick={state.reload}>Try again</button></div> : state.loading && !state.data ? <div className="empty">Loading...</div> : null);

/** "Download Excel" button. kind: the export name on the server, e.g. "members". */
export function ExcelBtn({ path, file, role, label = 'Download Excel' }) {
  const ui = useUI(), [busy, setBusy] = useState(false);
  return <button className="b b-line b-sm" type="button" disabled={busy} onClick={async () => { setBusy(true); try { await download(path, file, role); } catch (e) { ui.toast(e.message, true); } setBusy(false); }}>{busy ? 'Preparing...' : label}</button>;
}

/** rows: array of { cells: [node...], q: 'searchable text' } or plain arrays. */
export function Table({ cols, rows, empty = 'Nothing here yet.', search, searchLabel = 'Search', extra }) {
  const [q, setQ] = useState('');
  const norm = rows.map((r) => (Array.isArray(r) ? { cells: r, q: r.filter((c) => typeof c === 'string' || typeof c === 'number').join(' ') } : r));
  const shown = norm.filter((r) => !q || (r.q || '').toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      {(search || extra) && <div className="toolbar">{search && <input className="qs" type="search" placeholder={searchLabel} aria-label={searchLabel} value={q} onChange={(e) => setQ(e.target.value)} />}{extra}</div>}
      {!rows.length ? <Empty>{empty}</Empty> : (
        <div className="tw"><table className="tbl"><thead><tr>{cols.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
          <tbody>{shown.map((r, i) => <tr key={i}>{r.cells.map((c, j) => <td key={j} data-l={cols[j]}>{c}</td>)}</tr>)}</tbody></table></div>)}
      {rows.length > 0 && !shown.length && <Empty>No matches.</Empty>}
    </>
  );
}
export function LoginScreen({ title, sub, fields, hint, button = 'Log in', onSubmit }) {
  return (
    <div className="login"><div className="lcard">
      <a className="lg" href="/"><b>ILLAM<i>360</i></b></a><h1>{title}</h1><p className="muted">{sub}</p>
      <FieldsForm fields={fields} submit={button} onSubmit={onSubmit} />
      {hint && <p className="hint">{hint}</p>}
    </div></div>
  );
}
