import { useState } from 'react';
import { useFetch } from '../../lib/hooks.js';
import { post } from '../../lib/api.js';
import { Page, Sec } from './Pages.jsx';

/** Opened from the email link: /review/<token>. Review + optional complaint. Shows the 4-digit code at the end. */
export default function ReviewPage({ token }) {
  const st = useFetch('/review/' + token);
  const [rating, setRating] = useState(0), [text, setText] = useState(''), [cOn, setCOn] = useState(false), [cs, setCs] = useState(''), [cm, setCm] = useState('');
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false), [code, setCode] = useState('');
  const info = st.data;
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (!rating) { setErr('Please choose a star rating.'); return; }
    if (text.trim().length < 3) { setErr('Please write a short review.'); return; }
    if (cOn && !cm.trim()) { setErr('Please describe your complaint or turn off "Raise a complaint".'); return; }
    setBusy(true);
    try { const r = await post('/review/' + token, { rating, text, complaint: cOn ? { subject: cs, message: cm } : undefined }); setCode(r.code); window.scrollTo(0, 0); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  };
  return (
    <Page title="Review your service | ILLAM360" description="Share your feedback about your ILLAM360 service." path="/review" noindex h1="Review your service" lead="Your feedback helps us keep the quality high." crumbs={[['Review']]} cta={false}>
      <Sec><div className="reviewbox">
        {st.error ? <div className="res" role="alert">{st.error}</div> : !info ? <p className="muted">Loading...</p> : code ? (
          <div className="box" style={{ textAlign: 'center' }}><h3>Thank you for your review!</h3>
            <p>Please tell this 4-digit number to your technician{info.partnerName ? ` (${info.partnerName})` : ''} to close the job:</p>
            <div className="code4" aria-label={'Your code is ' + code.split('').join(' ')}>{code.split('').map((d, i) => <span key={i}>{d}</span>)}</div>
            <p className="muted">Booking {info.bookingId}. Keep this number to yourself until the work is complete.</p></div>
        ) : info.submitted ? <div className="okbox">You have already submitted your review for {info.bookingId}. Thank you!</div> : (
          <form className="pagef box" onSubmit={submit} noValidate>
            <p><b>{info.service}</b> · {info.area} · Booking {info.bookingId}{info.partnerName ? ` · Technician ${info.partnerName}` : ''}</p>
            <div><span style={{ fontWeight: 600, fontSize: '.85rem' }}>Your rating *</span>
              <div className="starpick" role="radiogroup" aria-label="Rating">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={n + ' star'} className={n <= rating ? 'on' : ''} onClick={() => setRating(n)}>★</button>)}</div></div>
            <label htmlFor="r-text">Your review *<textarea id="r-text" value={text} onChange={(e) => setText(e.target.value)} placeholder="How was the service and the technician?" /></label>
            <label style={{ display: 'flex', gap: '.5rem', alignItems: 'center', fontWeight: 600 }}><input type="checkbox" checked={cOn} onChange={(e) => setCOn(e.target.checked)} />Raise a complaint</label>
            {cOn && <><label htmlFor="r-cs">Complaint subject<input id="r-cs" value={cs} onChange={(e) => setCs(e.target.value)} /></label><label htmlFor="r-cm">Complaint details *<textarea id="r-cm" value={cm} onChange={(e) => setCm(e.target.value)} /></label></>}
            <button className="btn btn-o" type="submit" disabled={busy}>{busy ? 'Submitting...' : 'Submit review'}</button>
            {err && <p className="res" role="alert">{err}</p>}
          </form>)}
      </div></Sec>
    </Page>
  );
}
