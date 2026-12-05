import { useState } from 'react';
import { Link } from '../../lib/router.jsx';
import { post } from '../../lib/api.js';
import { useAreas } from '../../lib/hooks.js';
import { Page, Sec } from './Pages.jsx';
import { SERVICES } from '../../data/services.js';
import { Localized } from '../../lib/i18n.jsx';

const blank = { name: '', phone: '', email: '', age: '', gender: '', address: '', area: '', experienceYears: '', experienceDetails: '', previousWork: '', languages: '', availability: 'Full time', ownTools: 'Yes', about: '' };

/** Be a Member: job application form for technicians, helpers and other partners. Saved in MongoDB, shown in Admin > Member Requests. */
export default function BeMember() {
  const { areas } = useAreas();
  const [v, setV] = useState(blank), [skills, setSkills] = useState([]), [work, setWork] = useState([]);
  const [msg, setMsg] = useState(null), [busy, setBusy] = useState(false), [done, setDone] = useState(false);
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  const tog = (arr, setArr, x) => setArr(arr.includes(x) ? arr.filter((y) => y !== x) : [...arr, x]);
  const submit = async (e) => {
    e.preventDefault(); setMsg(null);
    if (!v.name.trim() || v.phone.replace(/\D/g, '').length < 10 || !v.email.trim() || !v.address.trim() || !v.area || v.experienceYears === '' || !v.experienceDetails.trim()) { setMsg('Please fill all the fields marked *.'); return; }
    if (!skills.length) { setMsg('Please choose at least one service you can do.'); return; }
    if (!work.length) { setMsg('Please choose at least one area where you can work.'); return; }
    setBusy(true);
    try { await post('/members', { ...v, skills, serviceAreas: work }); setDone(true); setV(blank); setSkills([]); setWork([]); window.scrollTo(0, 0); }
    catch (x) { setMsg(x.message); }
    setBusy(false);
  };
  return <Localized>
    <Page title="Be a Member | Join ILLAM360 as a Service Partner" description="Technicians, helpers and home service professionals in Tirunelveli: apply to join ILLAM360, tell us your experience and services, and get job requests near you." path="/be-a-member" h1="Be a Member" lead="Join ILLAM360 and get home service jobs in your area." crumbs={[['Be a Member']]} cta={false}>
      <Sec><div className="cols">
        {done ? (
          <div className="okbox"><h3>Application received</h3><p>Thank you! Our team will check your details. When your request is accepted, we email you your partner login:</p>
            <ul><li><b>Login ID:</b> your mobile number</li><li><b>Password:</b> last 4 digits of your mobile number</li></ul>
            <p style={{ marginTop: '.8rem' }}><button className="btn btn-o" type="button" onClick={() => setDone(false)}>Submit another application</button></p></div>
        ) : (
          <form className="pagef box" onSubmit={submit} noValidate>
            <h3>Job application</h3>
            <div className="r2"><label htmlFor="m-name">Full name *<input id="m-name" value={v.name} onChange={set('name')} autoComplete="name" /></label>
              <label htmlFor="m-phone">Mobile number * (this will be your login ID)<input id="m-phone" type="tel" inputMode="numeric" value={v.phone} onChange={set('phone')} autoComplete="tel" /></label></div>
            <div className="r2"><label htmlFor="m-email">Email *<input id="m-email" type="email" value={v.email} onChange={set('email')} autoComplete="email" placeholder="you@gmail.com" /></label>
              <label htmlFor="m-age">Age<input id="m-age" type="number" min="18" max="70" value={v.age} onChange={set('age')} /></label></div>
            <div className="r2"><label htmlFor="m-gender">Gender<select id="m-gender" value={v.gender} onChange={set('gender')}><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></label>
              <label htmlFor="m-area">Your home area *<select id="m-area" value={v.area} onChange={set('area')}><option value="">Select area</option>{areas.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}</select></label></div>
            <label htmlFor="m-address">Full address *<textarea id="m-address" value={v.address} onChange={set('address')} autoComplete="street-address" /></label>
            <div className="r2"><label htmlFor="m-exp">Years of experience * (0 if fresher)<input id="m-exp" type="number" min="0" max="60" value={v.experienceYears} onChange={set('experienceYears')} /></label>
              <label htmlFor="m-prev">Last place you worked<input id="m-prev" value={v.previousWork} onChange={set('previousWork')} placeholder="Company, shop or self-employed" /></label></div>
            <label htmlFor="m-det">Work experience details *<textarea id="m-det" value={v.experienceDetails} onChange={set('experienceDetails')} placeholder="What work have you done? For how long? Any certificate or training?" /></label>
            <fieldset><legend>Services you can do *</legend><div className="checkgrid">{SERVICES.map((s) => <label key={s.slug}><input type="checkbox" checked={skills.includes(s.slug)} onChange={() => tog(skills, setSkills, s.slug)} />{s.name}</label>)}</div></fieldset>
            <fieldset><legend>Areas where you can work *</legend>
              <div className="hdr"><span className="muted">{work.length} selected</span><button type="button" className="linkbtn" onClick={() => setWork(work.length === areas.length ? [] : areas.map((a) => a.name))}>{work.length === areas.length ? 'Clear all' : 'Select all areas'}</button></div>
              <div className="checkgrid">{areas.map((a) => <label key={a.id}><input type="checkbox" checked={work.includes(a.name)} onChange={() => tog(work, setWork, a.name)} />{a.name}</label>)}</div></fieldset>
            <div className="r2"><label htmlFor="m-lang">Languages you speak<input id="m-lang" value={v.languages} onChange={set('languages')} placeholder="Tamil, English..." /></label>
              <label htmlFor="m-av">Availability<select id="m-av" value={v.availability} onChange={set('availability')}><option>Full time</option><option>Part time</option><option>Weekends only</option></select></label></div>
            <label htmlFor="m-tools">Do you have your own tools / vehicle?<select id="m-tools" value={v.ownTools} onChange={set('ownTools')}><option>Yes</option><option>Some</option><option>No</option></select></label>
            <label htmlFor="m-about">Anything else you want to tell us<textarea id="m-about" value={v.about} onChange={set('about')} /></label>
            <button className="btn btn-o" type="submit" disabled={busy}>{busy ? 'Submitting...' : 'Submit application'}</button>
            {msg && <p className="res" role="alert">{msg}</p>}
          </form>)}
        <aside className="box"><h3>How it works</h3><ol className="ticks" style={{ listStyle: 'none' }}><li>Fill the application with your experience</li><li>Our team checks your details</li><li>On approval you get your login by email</li><li>Log in and accept the services you want to do</li><li>Receive job offers from customers in your areas</li></ol>
          <p className="muted" style={{ marginTop: '1rem' }}>Already a member? <Link to="/partner">Partner login</Link></p></aside>
      </div></Sec>
    </Page>
  </Localized>;
}
