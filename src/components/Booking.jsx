/* Booking form (with Google Map + all Tirunelveli areas) and the pop-up used by every "Book a Service" button. */
import { createContext, useContext, useState } from 'react';
import { Link, useRouter } from '../lib/router.jsx';
import { Modal } from './ui.jsx';
import { post } from '../lib/api.js';
import { useAreas } from '../lib/hooks.js';
import { SERVICES } from '../data/services.js';
import { today } from '../lib/format.js';
import { Localized, useLanguage } from '../lib/i18n.jsx';

const Ctx = createContext(() => {});
export const useBooking = () => useContext(Ctx);
export function BookingProvider({ children }) {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  return (
    <Ctx.Provider value={() => setOpen(true)}>
      {children}
      {open && <Modal title={t('Book a Service')} wide onClose={() => setOpen(false)}><Localized><p className="muted">Tell us what needs fixing. We assign a trusted technician and keep you updated by email.</p></Localized><BookingForm compact /></Modal>}
    </Ctx.Provider>
  );
}

const mapSrc = (area) => 'https://www.google.com/maps?q=' + encodeURIComponent((area ? area + ', ' : '') + 'Tirunelveli, Tamil Nadu, India') + '&output=embed';
/** Google Map that moves to the chosen area. Clicking an area chip selects it. */
export function AreaMap({ areas, value, onPick, height = 260 }) {
  return <Localized>
    <div className="areamap">
      <iframe title={'Map of ' + (value || 'Tirunelveli')} src={mapSrc(value)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" style={{ height }} />
      <div className="mapbar"><span>{value ? <>Selected: <b>{value}</b></> : 'Tap an area to see it on the map'}</span>
        <a href={'https://www.google.com/maps/search/' + encodeURIComponent((value ? value + ', ' : '') + 'Tirunelveli')} target="_blank" rel="noopener noreferrer">Open in Google Maps</a></div>
      {areas.length > 0 && <ul className="chips pick" aria-label="Tirunelveli areas">{areas.map((a) => <li key={a.id}><button type="button" aria-pressed={value === a.name} className={value === a.name ? 'on' : ''} onClick={() => onPick(a.name)}>{a.name}</button></li>)}</ul>}
    </div>
  </Localized>;
}

const empty = { service: '', area: '', problem: '', address: '', landmark: '', date: '', time: 'Morning (9 am to 12 pm)', name: '', phone: '', email: '' };
export function BookingForm({ compact }) {
  const { search } = useRouter();
  const { areas, error: areaErr } = useAreas();
  const [v, setV] = useState({ ...empty, service: new URLSearchParams(search).get('service') || '' });
  const [bad, setBad] = useState({}), [msg, setMsg] = useState(null), [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    const b = {};
    ['service', 'area', 'problem', 'address', 'date', 'name', 'phone', 'email'].forEach((k) => { if (!String(v[k]).trim()) b[k] = true; });
    setBad(b);
    if (Object.keys(b).length) { setMsg({ err: 'Please fill every required field.' }); return; }
    setBusy(true);
    try { const r = await post('/bookings', v); setMsg({ id: r.bookingId, email: v.email }); setV({ ...empty }); }
    catch (x) { setMsg({ err: x.message }); }
    setBusy(false);
  };
  const st = (k) => (bad[k] ? { borderColor: '#d6453d' } : undefined);
  return <Localized>
    <form className={compact ? 'f' : 'pagef box'} onSubmit={submit} noValidate>
      <div className="r2">
        <label htmlFor="f-service">Service<select id="f-service" value={v.service} onChange={set('service')} style={st('service')} required><option value="">Select a service</option>{SERVICES.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</select></label>
        <label htmlFor="f-area">Area<select id="f-area" value={v.area} onChange={set('area')} style={st('area')} required><option value="">Select area</option>{areas.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}</select></label>
      </div>
      {areaErr && <p className="res" role="alert">{areaErr}</p>}
      <AreaMap areas={areas} value={v.area} onPick={(name) => setV((s) => ({ ...s, area: name }))} height={compact ? 200 : 260} />
      <label htmlFor="f-problem">Describe the problem<textarea id="f-problem" value={v.problem} onChange={set('problem')} style={st('problem')} placeholder="Example: Kitchen tap is leaking under the sink" required /></label>
      <label htmlFor="f-address">Address<input id="f-address" value={v.address} onChange={set('address')} style={st('address')} autoComplete="street-address" placeholder="House no, street, pincode" required /></label>
      <label htmlFor="f-landmark">Landmark (optional)<input id="f-landmark" value={v.landmark} onChange={set('landmark')} placeholder="Near temple, school, bus stop..." /></label>
      <div className="r2">
        <label htmlFor="f-date">Preferred date<input id="f-date" type="date" min={today()} value={v.date} onChange={set('date')} style={st('date')} required /></label>
        <label htmlFor="f-time">Time window<select id="f-time" value={v.time} onChange={set('time')}><option>Morning (9 am to 12 pm)</option><option>Afternoon (12 pm to 4 pm)</option><option>Evening (4 pm to 7 pm)</option></select></label>
      </div>
      <div className="r2">
        <label htmlFor="f-name">Your name<input id="f-name" value={v.name} onChange={set('name')} style={st('name')} autoComplete="name" required /></label>
        <label htmlFor="f-phone">Mobile number<input id="f-phone" type="tel" inputMode="numeric" value={v.phone} onChange={set('phone')} style={st('phone')} autoComplete="tel" placeholder="10-digit number" required /></label>
      </div>
      <label htmlFor="f-email">Email (we send booking updates here)<input id="f-email" type="email" value={v.email} onChange={set('email')} style={st('email')} autoComplete="email" placeholder="you@gmail.com" required /></label>
      <button className="btn btn-o" type="submit" disabled={busy}>{busy ? 'Booking...' : 'Confirm Book Service'}</button>
      {msg && <p className="res" id="formMsg" role="status">{msg.err ? msg.err : (<><b>Booking received.</b> Your booking ID is <span className="mono">{msg.id}</span>. We sent the details to {msg.email}.<br /><Link to="/customer">Track this booking</Link></>)}</p>}
    </form>
  </Localized>;
}
