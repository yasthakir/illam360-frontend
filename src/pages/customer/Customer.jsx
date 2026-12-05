import { useState } from 'react';
import { Link } from '../../lib/router.jsx';
import { post } from '../../lib/api.js';
import { Page, Sec } from '../public/Pages.jsx';
import { fdate } from '../../lib/format.js';
import { Localized } from '../../lib/i18n.jsx';

const kind = (s) => (/^Done/.test(s) ? 'ok' : /Not accepted|Cancelled/.test(s) ? 'bad' : /Waiting|Not assigned/.test(s) ? 'warn' : '');
function Complaint({ b, creds }) {
  const [open, setOpen] = useState(false), [subject, setSubject] = useState(''), [message, setMessage] = useState(''), [msg, setMsg] = useState('');
  const go = async (e) => { e.preventDefault(); try { await post('/customer/complaint', { ...creds, bookingId: b.bookingId, subject, message }); setMsg('Complaint sent. Our team will contact you.'); setOpen(false); setMessage(''); } catch (x) { setMsg(x.message); } };
  return <Localized>
    <div>
      <button type="button" className="linkbtn" onClick={() => setOpen(!open)}>Raise a complaint</button>{msg && <span className="muted"> {msg}</span>}
      {open && <form className="pagef" onSubmit={go} noValidate style={{ marginTop: '.6rem' }}><label>Subject<input value={subject} onChange={(e) => setSubject(e.target.value)} /></label><label>Details<textarea value={message} onChange={(e) => setMessage(e.target.value)} /></label><button className="btn btn-o" type="submit">Send complaint</button></form>}
    </div>
  </Localized>;
}
/** Customer panel: no password. Customers see their bookings with the mobile number and email used while booking. */
export default function Customer() {
  const [phone, setPhone] = useState(''), [email, setEmail] = useState(''), [rows, setRows] = useState(null), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { setRows(await post('/customer/bookings', { phone, email })); } catch (x) { setRows(null); setErr(x.message); }
    setBusy(false);
  };
  return (
    <Page title="My Booking | ILLAM360" description="See the status of your ILLAM360 bookings, technician details and review links." path="/customer" h1="My Booking" lead="Enter the mobile number and email you used while booking." crumbs={[['My Booking']]} cta={false}>
      <Sec><div className="cols">
        <div style={{ display: 'grid', gap: '1rem' }}>
          {rows ? rows.map((b) => (
            <article className="bk" key={b.bookingId}>
              <header><span className="mono">{b.bookingId}</span><span className={'stl ' + kind(b.state)}>{b.state}</span></header>
              <dl><dt>Service</dt><dd>{b.service}</dd><dt>Area</dt><dd>{b.area}</dd><dt>When</dt><dd>{b.date} · {b.time}</dd><dt>Address</dt><dd>{b.address}</dd><dt>Problem</dt><dd>{b.problem}</dd><dt>Booked</dt><dd>{fdate(b.createdAt)}</dd>
                {b.partnerName && <><dt>Technician</dt><dd>{b.partnerName} · <a href={'tel:' + b.partnerPhone}>{b.partnerPhone}</a></dd></>}</dl>
              {b.reviewLink && <p><Link className="btn btn-o" to={new URL(b.reviewLink).pathname}>Write your review</Link></p>}
              {b.code && <p className="note">Your 4-digit code: <b>{b.code}</b>. Tell it to the technician to close the job.</p>}
              <Complaint b={b} creds={{ phone, email }} />
            </article>)) : <div className="box"><h3>Your bookings will appear here</h3><p className="muted">No password needed. Use the mobile number and email from your booking.</p></div>}
        </div>
        <form className="pagef box" onSubmit={go} noValidate><h3>Find my bookings</h3>
          <label htmlFor="c-phone">Mobile number<input id="c-phone" type="tel" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} required /></label>
          <label htmlFor="c-email">Email<input id="c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <button className="btn btn-o" type="submit" disabled={busy}>{busy ? 'Searching...' : 'Show my bookings'}</button>{err && <p className="res" role="alert">{err}</p>}
          <p className="muted">New here? <Link to="/book-service">Book a service</Link></p></form>
      </div></Sec>
    </Page>
  );
}
