import { useState } from 'react';
import PortalShell from '../../components/PortalShell.jsx';
import { useFetch } from '../../lib/hooks.js';
import { post } from '../../lib/api.js';
import { useUI, Card, Kpi, Tag, StateTag, Btn, KV, Table, Modal, ExcelBtn, Loading, FieldsForm } from '../../components/ui.jsx';
import { fdt } from '../../lib/format.js';

const P = 'partner';
const MENU = [['dashboard', 'Dashboard'], ['offers', 'New Offers'], ['support', 'Support']].map(([id, label]) => ({ id, label }));

/* ---------- Dashboard: profile, stats and the per-service accept table ---------- */
function Dashboard() {
  const ui = useUI(), st = useFetch('/partner/dashboard', P), d = st.data;
  if (!d) return <Loading state={st} />;
  const toggle = async (s) => { if (await ui.run(() => post(`/partner/services/${s.slug}/accept`, { accepted: !s.accepted }, P))) { ui.toast(s.accepted ? `${s.name} withdrawn` : `${s.name} accepted`); st.reload(); } };
  const accepted = d.services.filter((s) => s.accepted).length;
  return (<>
    <div className="kpis"><Kpi label="New offers" value={d.stats.pending} sub="Waiting for your answer" /><Kpi label="Active jobs" value={d.stats.active} /><Kpi label="Jobs done" value={d.stats.done} /><Kpi label="Services accepted" value={`${accepted}/${d.services.length}`} /></div>
    <Card title="My services" extra={<ExcelBtn path="/partner/export/services" file="my-services" role={P} />}>
      <p className="muted">Accept each service you want to do. Customers are assigned to you only for accepted services in your work areas.</p>
      <Table empty="No services in your profile." cols={['Service', 'Status', 'Home area', 'Address', 'Work areas', '']}
        rows={d.services.map((s) => [s.name, <Tag kind={s.accepted ? 'ok' : 'warn'}>{s.accepted ? 'Accepted' : 'Not accepted yet'}</Tag>, d.partner.area, d.partner.address, d.partner.areas.join(', '), <Btn sm kind={s.accepted ? 'line' : 'o'} onClick={() => toggle(s)}>{s.accepted ? 'Withdraw' : 'Accept'}</Btn>])} />
    </Card>
    <Card title="My details"><KV rows={[['Name', d.partner.name], ['Mobile (login ID)', d.partner.phone], ['Email', d.partner.email], ['Address', d.partner.address], ['Experience', d.partner.experienceYears + ' years']]} /></Card>
  </>);
}

/* ---------- New offers ---------- */
function OtpDialog({ o, close, done }) {
  const ui = useUI(), [code, setCode] = useState(''), [err, setErr] = useState('');
  const submit = async (e) => { e.preventDefault(); setErr(''); try { await post(`/partner/offers/${o.id}/verify`, { code }, P); ui.toast('Job marked as done'); done(); close(); } catch (x) { setErr(x.message); } };
  return (
    <Modal title="Enter the 4-digit number" onClose={close}>
      <p>A review link was emailed to <b>{o.customerName}</b>. After the customer submits the review, they see a 4-digit number. Ask the customer for it and enter it here.</p>
      <form onSubmit={submit} noValidate className="fgrid"><label className="fld full"><span>4-digit number</span><input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" autoFocus placeholder="----" aria-label="4-digit number" /></label>
        {err && <p className="ferr full" role="alert">{err}</p>}
        <div className="full actions"><Btn onClick={close}>Close</Btn><button className="b b-o" type="submit" disabled={code.length !== 4}>Verify</button></div></form>
    </Modal>
  );
}
function Offers() {
  const ui = useUI(), st = useFetch('/partner/offers', P), rows = st.data || [];
  const ask = (o) => ui.show(({ close }) => (
    <Modal title="Will you agree?" onClose={close}>
      <KV rows={[['Booking', o.bookingId], ['Service', o.service], ['Customer', `${o.customerName} · ${o.customerPhone}`], ['Address', `${o.address}, ${o.area}${o.landmark ? ' (' + o.landmark + ')' : ''}`], ['When', `${o.date} · ${o.time}`], ['Problem', o.problem]]} />
      <p>Do you agree to do this job?</p>
      <div className="actions"><Btn kind="red" onClick={async () => { if (await ui.run(() => post(`/partner/offers/${o.id}/respond`, { agree: false }, P))) { ui.toast('Marked as not accepted'); st.reload(); close(); } }}>No</Btn>
        <Btn kind="o" onClick={async () => { if (await ui.run(() => post(`/partner/offers/${o.id}/respond`, { agree: true }, P))) { ui.toast('Job accepted. The customer was informed by email.'); st.reload(); close(); } }}>Yes</Btn></div>
    </Modal>));
  const complete = async (o) => { const r = await ui.run(() => post(`/partner/offers/${o.id}/complete`, {}, P)); if (!r) return; st.reload(); ui.toast(o.reviewSent ? 'Review link was already sent' : 'Review link emailed to the customer'); ui.show(({ close }) => <OtpDialog o={o} close={close} done={st.reload} />); };
  const action = (o) => o.done ? <Tag kind="ok">Done ✓</Tag> : o.response === 'pending' ? <Btn sm kind="o" onClick={() => ask(o)}>Will you agree?</Btn>
    : o.response === 'not_accepted' ? <Tag kind="bad">Not accepted</Tag> : <><Btn sm kind="o" onClick={() => complete(o)}>Completed</Btn>{o.reviewSent && <><br /><small>{o.reviewed ? 'Customer reviewed. Enter the code.' : 'Waiting for customer review'}</small></>}</>;
  return (
    <Card title={`New offers (${rows.length})`} extra={<ExcelBtn path="/partner/export/offers" file="my-offers" role={P} />}>
      {st.error || (st.loading && !st.data) ? <Loading state={st} /> : (
        <Table search empty="No offers yet. Once the admin assigns a customer to you, it appears here." cols={['Offered', 'Booking', 'Service', 'Customer', 'Mobile', 'Area / address', 'Date & time', 'Problem', 'Status', 'Action']}
          rows={rows.map((o) => ({ q: [o.bookingId, o.customerName, o.customerPhone, o.service, o.area].join(' '), cells: [fdt(o.assignedAt), o.bookingId, o.service, o.customerName, o.customerPhone, <>{o.area}<br /><small>{o.address}{o.landmark ? ', ' + o.landmark : ''}</small></>, <>{o.date}<br /><small>{o.time}</small></>, o.problem, <StateTag state={o.state} />, action(o)] }))} />)}
    </Card>
  );
}

/* ---------- Support ---------- */
function Support() {
  const ui = useUI(), st = useFetch('/partner/support', P);
  return (<>
    <Card title="Contact ILLAM360 support"><FieldsForm submit="Send message" fields={[{ name: 'subject', label: 'Subject', required: true, full: true }, { name: 'message', label: 'Message', type: 'textarea', required: true, full: true }]}
      onSubmit={async (v) => { await post('/partner/support', v, P); ui.toast('Message sent to admin'); st.reload(); }} /></Card>
    <Card title="My messages">{st.data ? <Table empty="No messages yet." cols={['Date', 'Subject', 'Message', 'Reply']} rows={st.data.map((s) => [fdt(s.createdAt), s.subject, s.message, s.reply || <Tag kind="warn">Waiting for reply</Tag>])} /> : <Loading state={st} />}</Card>
  </>);
}

const PAGES = { dashboard: Dashboard, offers: Offers, support: Support };
export default function PartnerApp() {
  return <PortalShell role="partner" label="Partner panel" base="/partner" home="dashboard" menu={MENU}
    login={{ title: 'Partner login', sub: 'Login ID is your mobile number. Password is the last 4 digits of your mobile number.', fields: [{ name: 'phone', label: 'Mobile number (login ID)', type: 'tel', required: true, full: true }, { name: 'password', label: 'Password', type: 'password', required: true, full: true }],
      hint: <>Not a member yet? <a href="/be-a-member">Be a Member</a></> }}
    render={(id) => { const Page = PAGES[id]; return <Page />; }} />;
}
