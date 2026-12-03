import { useState } from 'react';
import PortalShell from '../../components/PortalShell.jsx';
import { useFetch } from '../../lib/hooks.js';
import { post, api } from '../../lib/api.js';
import { clearAreaCache } from '../../lib/hooks.js';
import { useUI, Card, Kpi, Tag, StateTag, Btn, KV, Table, Modal, FormDialog, ExcelBtn, Loading, Empty } from '../../components/ui.jsx';
import { fdt, money } from '../../lib/format.js';

const A = 'admin';
const MENU = [['dashboard', 'Dashboard'], ['members', 'Member Requests'], ['bookings', 'Bookings'], ['reviews', 'Reviews'], ['complaints', 'Complaints'], ['partners', 'Partners'], ['payments', 'Payments'], ['locations', 'Service Locations']].map(([id, label]) => ({ id, label }));
const list = (a) => (a || []).join(', ');

/* ---------- Dashboard ---------- */
function Dashboard() {
  const st = useFetch('/admin/dashboard', A), d = st.data;
  if (!d) return <Loading state={st} />;
  return (<>
    <div className="kpis"><Kpi label="Member requests" value={d.pendingMembers} sub="Waiting for approval" /><Kpi label="Total bookings" value={d.bookings} sub={`${d.todays} for today`} /><Kpi label="Not assigned" value={d.unassigned} sub="Need a partner" /><Kpi label="Waiting for partner" value={d.waiting} sub="Offer sent" /></div>
    <div className="kpis"><Kpi label="Jobs done" value={d.done} /><Kpi label="Active partners" value={d.partners} /><Kpi label="Reviews to approve" value={d.pendingReviews} /><Kpi label="Open complaints" value={d.openComplaints} sub={'Payments: ' + money(d.revenue)} /></div>
    <Card title="Latest bookings"><Table cols={['Booking', 'Service', 'Area', 'Customer', 'Status']} rows={d.recent.map((b) => [b.bookingId, b.service, b.area, b.name, <StateTag state={b.state} />])} empty="No bookings yet." /></Card>
  </>);
}

/* ---------- Member requests ---------- */
function MemberDetails({ m, close }) {
  return (
    <Modal title={m.name} wide onClose={close}>
      <KV rows={[['Mobile (login ID)', m.phone], ['Email', m.email], ['Age / gender', `${m.age || '-'} / ${m.gender || '-'}`], ['Address', `${m.address} (${m.area})`], ['Experience', `${m.experienceYears} years`], ['Experience details', m.experienceDetails], ['Last worked at', m.previousWork || '-'],
        ['Services', list(m.skills)], ['Work areas', list(m.serviceAreas)], ['Languages', m.languages || '-'], ['Availability', m.availability], ['Own tools', m.ownTools], ['Note', m.about || '-'], ['Applied', fdt(m.createdAt)]]} />
      <div className="actions"><Btn onClick={close}>Close</Btn></div>
    </Modal>
  );
}
function Members() {
  const ui = useUI(), [tab, setTab] = useState('pending'), st = useFetch('/admin/members', A), all = st.data || [];
  const rows = all.filter((m) => tab === 'all' || m.status === tab);
  const accept = (m) => ui.confirm(`Accept ${m.name}? A partner login will be created (Login ID: ${m.phone}, Password: last 4 digits).`, async () => {
    const r = await ui.run(() => post(`/admin/members/${m.id}/accept`, {}, A)); if (!r) return; st.reload();
    ui.show(({ close }) => <Modal title="Partner account created" onClose={close}><KV rows={[['Login ID', r.loginId], ['Password', r.password]]} /><p className="muted">These details were also emailed to {m.email}.</p><div className="actions"><Btn kind="o" onClick={close}>Done</Btn></div></Modal>);
  }, 'Yes, accept');
  const reject = (m) => ui.confirm(`Reject the request from ${m.name}?`, async () => { if (await ui.run(() => post(`/admin/members/${m.id}/reject`, {}, A))) { ui.toast('Request rejected'); st.reload(); } }, 'Yes, reject');
  return (
    <Card title={`Member requests (${rows.length})`} extra={<ExcelBtn path="/admin/export/members" file="member-requests" role={A} />}>
      <div className="tabs">{[['pending', 'Pending'], ['accepted', 'Accepted'], ['rejected', 'Rejected'], ['all', 'All']].map(([k, l]) => <a key={k} href="#" className={k === tab ? 'on' : ''} onClick={(e) => { e.preventDefault(); setTab(k); }}>{l}</a>)}</div>
      {st.error || (st.loading && !st.data) ? <Loading state={st} /> : (
        <Table search searchLabel="Search name, mobile, area" empty="No requests here." cols={['Date', 'Name', 'Mobile', 'Email', 'Area', 'Experience', 'Services', 'Status', '']}
          rows={rows.map((m) => ({ q: [m.name, m.phone, m.email, m.area, list(m.skills)].join(' '), cells: [fdt(m.createdAt), m.name, m.phone, m.email, m.area, `${m.experienceYears} yrs`, `${m.skills.length} services`,
            <Tag kind={m.status === 'accepted' ? 'ok' : m.status === 'rejected' ? 'bad' : 'warn'}>{m.status}</Tag>,
            <div className="btnrow"><Btn sm onClick={() => ui.show(({ close }) => <MemberDetails m={m} close={close} />)}>View</Btn>{m.status === 'pending' && <><Btn sm kind="o" onClick={() => accept(m)}>Request accepted</Btn><Btn sm kind="red" onClick={() => reject(m)}>Reject</Btn></>}</div>] }))} />)}
    </Card>
  );
}

/* ---------- Bookings + assign ---------- */
function AssignDialog({ b, close, done }) {
  const ui = useUI(), st = useFetch(`/admin/bookings/${b.id}/candidates`, A), [pick, setPick] = useState(null);
  const confirm = async () => { if (await ui.run(() => post(`/admin/bookings/${b.id}/assign`, { partnerId: pick.id }, A))) { ui.toast(`Assigned to ${pick.name}`); done(); close(); } };
  if (pick) return (
    <Modal title="Confirm to assign" onClose={close}>
      <p>Confirm to assign this customer to <b>{pick.name}</b>?</p>
      <KV rows={[['Booking', b.bookingId], ['Customer', `${b.name} · ${b.phone}`], ['Service', b.service], ['Address', `${b.address}, ${b.area}`], ['When', `${b.date} · ${b.time}`]]} />
      <div className="actions"><Btn onClick={() => setPick(null)}>No</Btn><Btn kind="o" onClick={confirm}>Yes</Btn></div>
    </Modal>);
  return (
    <Modal title={`Assign partner for ${b.bookingId}`} onClose={close}>
      <p className="muted">Showing partners who accepted <b>{b.service}</b> and work in <b>{b.area}</b>.</p>
      {st.loading && !st.data ? <p>Loading...</p> : st.error ? <p className="ferr">{st.error}</p> : !st.data.length ? <Empty>No partner has accepted this service in {b.area} yet.</Empty> : (
        <ul className="list">{st.data.map((p) => <li key={p.id}><button type="button" className="b b-line" style={{ width: '100%', justifyContent: 'space-between' }} onClick={() => setPick(p)}><b>{p.name}</b><small>{p.phone} · {p.experienceYears} yrs</small></button></li>)}</ul>)}
      <div className="actions"><Btn onClick={close}>Close</Btn></div>
    </Modal>);
}
function Bookings() {
  const ui = useUI(), st = useFetch('/admin/bookings', A), rows = st.data || [];
  const cancel = (b) => ui.confirm(`Cancel booking ${b.bookingId}?`, async () => { if (await ui.run(() => post(`/admin/bookings/${b.id}/cancel`, {}, A))) { ui.toast('Booking cancelled'); st.reload(); } }, 'Yes, cancel');
  return (
    <Card title={`Bookings (${rows.length})`} extra={<ExcelBtn path="/admin/export/bookings" file="bookings" role={A} />}>
      {st.error || (st.loading && !st.data) ? <Loading state={st} /> : (
        <Table search searchLabel="Search ID, name, mobile, area, service" empty="No bookings yet." cols={['Booking ID', 'Date', 'Customer', 'Mobile', 'Email', 'Service', 'Area / address', 'Status', 'Partner', '']}
          rows={rows.map((b) => ({ q: [b.bookingId, b.name, b.phone, b.email, b.area, b.service, b.state].join(' '), cells: [b.bookingId, <>{b.date}<br /><small>{b.time}</small></>, b.name, b.phone, b.email, b.service, <>{b.area}<br /><small>{b.address}{b.landmark ? ', ' + b.landmark : ''}</small></>,
            <StateTag state={b.state} />, b.assignment ? <>{b.assignment.partnerName}<br /><small>{b.assignment.partnerPhone}</small></> : '-',
            <div className="btnrow">{['new', 'assigned'].includes(b.status) && b.assignment?.status !== 'accepted' && <Btn sm kind="o" onClick={() => ui.show(({ close }) => <AssignDialog b={b} close={close} done={st.reload} />)}>{b.assignment ? 'Reassign' : 'Assign'}</Btn>}
              {['new', 'assigned'].includes(b.status) && <Btn sm kind="red" onClick={() => cancel(b)}>Cancel</Btn>}</div>] }))} />)}
    </Card>
  );
}

/* ---------- Reviews ---------- */
function Reviews() {
  const ui = useUI(), st = useFetch('/admin/reviews', A), rows = st.data || [];
  const decide = async (r, status) => { if (await ui.run(() => post(`/admin/reviews/${r.id}/decision`, { status }, A))) { ui.toast(status === 'accepted' ? 'Review will show on the website' : 'Review rejected'); st.reload(); } };
  return (
    <Card title={`Reviews (${rows.length})`} extra={<ExcelBtn path="/admin/export/reviews" file="reviews" role={A} />}>
      {st.error || (st.loading && !st.data) ? <Loading state={st} /> : (
        <Table search empty="No reviews yet." cols={['Date', 'Booking', 'Customer', 'Service', 'Partner', 'Rating', 'Review', 'Status', '']}
          rows={rows.map((r) => ({ q: [r.customerName, r.service, r.text, r.partnerName].join(' '), cells: [fdt(r.createdAt), r.bookingId, r.customerName, `${r.service} (${r.area})`, r.partnerName || '-', '★'.repeat(r.rating), r.text,
            <Tag kind={r.status === 'accepted' ? 'ok' : r.status === 'rejected' ? 'bad' : 'warn'}>{r.status}</Tag>,
            <div className="btnrow">{r.status !== 'accepted' && <Btn sm kind="o" onClick={() => decide(r, 'accepted')}>Accept</Btn>}{r.status !== 'rejected' && <Btn sm kind="red" onClick={() => decide(r, 'rejected')}>Reject</Btn>}</div>] }))} />)}
    </Card>
  );
}

/* ---------- Complaints (customers), partner support, website enquiries ---------- */
function Complaints() {
  const ui = useUI(), [tab, setTab] = useState('customer'), cs = useFetch('/admin/complaints', A), sp = useFetch('/admin/support', A), en = useFetch('/admin/enquiries', A);
  const resolve = (c) => ui.show(({ close }) => <FormDialog title={`Resolve complaint ${c.bookingId}`} submit="Mark resolved" close={close} fields={[{ name: 'note', label: 'Resolution note', type: 'textarea', full: true }]} onSubmit={async (v) => { if (!(await ui.run(() => post(`/admin/complaints/${c.id}/resolve`, { note: v.note }, A)))) return false; ui.toast('Complaint resolved'); cs.reload(); }} />);
  const reply = (s) => ui.show(({ close }) => <FormDialog title={`Reply to ${s.partnerName}`} submit="Send reply" close={close} fields={[{ name: 'reply', label: 'Reply', type: 'textarea', required: true, full: true }]} onSubmit={async (v) => { if (!(await ui.run(() => post(`/admin/support/${s.id}/reply`, { reply: v.reply }, A)))) return false; ui.toast('Reply saved'); sp.reload(); }}><p><b>{s.subject}</b><br />{s.message}</p></FormDialog>);
  const tabs = [['customer', `Customer complaints (${(cs.data || []).filter((c) => c.status === 'open').length} open)`], ['partner', `Partner support (${(sp.data || []).filter((c) => c.status === 'open').length} open)`], ['enquiry', 'Website enquiries']];
  return (
    <Card title="Complaints and support" extra={tab === 'customer' && <ExcelBtn path="/admin/export/complaints" file="complaints" role={A} />}>
      <div className="tabs">{tabs.map(([k, l]) => <a key={k} href="#" className={k === tab ? 'on' : ''} onClick={(e) => { e.preventDefault(); setTab(k); }}>{l}</a>)}</div>
      {tab === 'customer' && (cs.data ? <Table search empty="No complaints. Good news." cols={['Date', 'Booking', 'Customer', 'Mobile', 'Subject', 'Message', 'Status', '']}
        rows={cs.data.map((c) => ({ q: [c.name, c.bookingId, c.subject, c.message].join(' '), cells: [fdt(c.createdAt), c.bookingId, c.name, c.phone, c.subject, c.message, <Tag kind={c.status === 'open' ? 'warn' : 'ok'}>{c.status}</Tag>, c.status === 'open' ? <Btn sm kind="o" onClick={() => resolve(c)}>Resolve</Btn> : c.adminNote || ''] }))} /> : <Loading state={cs} />)}
      {tab === 'partner' && (sp.data ? <Table empty="No messages from partners." cols={['Date', 'Partner', 'Mobile', 'Subject', 'Message', 'Reply', '']}
        rows={sp.data.map((s) => [fdt(s.createdAt), s.partnerName, s.partnerPhone, s.subject, s.message, s.reply || '-', <Btn sm kind="o" onClick={() => reply(s)}>{s.reply ? 'Edit reply' : 'Reply'}</Btn>])} /> : <Loading state={sp} />)}
      {tab === 'enquiry' && (en.data ? <Table empty="No enquiries." cols={['Date', 'Name', 'Mobile', 'Message']} rows={en.data.map((e) => [fdt(e.createdAt), e.name, e.phone, e.message])} /> : <Loading state={en} />)}
    </Card>
  );
}

/* ---------- Partners ---------- */
function Partners() {
  const ui = useUI(), st = useFetch('/admin/partners', A), rows = st.data || [];
  const toggle = async (p) => { if (await ui.run(() => post(`/admin/partners/${p.id}/active`, { active: !p.active }, A))) st.reload(); };
  const reset = (p) => ui.confirm(`Reset ${p.name}'s password to the last 4 digits of the mobile number?`, async () => { const r = await ui.run(() => post(`/admin/partners/${p.id}/reset-password`, {}, A)); if (r) ui.toast('Password reset to ' + r.password); }, 'Yes, reset');
  return (
    <Card title={`Partners (${rows.length})`} extra={<ExcelBtn path="/admin/export/partners" file="partners" role={A} />}>
      {st.error || (st.loading && !st.data) ? <Loading state={st} /> : (
        <Table search empty="No partners yet. Accept a member request to create one." cols={['Name', 'Mobile', 'Area', 'Accepted services', 'Not yet accepted', 'Work areas', 'Jobs', 'Status', '']}
          rows={rows.map((p) => ({ q: [p.name, p.phone, p.area, list(p.services.map((s) => s.name))].join(' '), cells: [p.name, p.phone, p.area, list(p.services.filter((s) => s.accepted).map((s) => s.name)) || '-', list(p.services.filter((s) => !s.accepted).map((s) => s.name)) || '-', `${p.areas.length} areas`, `${p.done}/${p.jobs} done`,
            <Tag kind={p.active ? 'ok' : 'bad'}>{p.active ? 'Active' : 'Off'}</Tag>, <div className="btnrow"><Btn sm onClick={() => toggle(p)}>{p.active ? 'Switch off' : 'Switch on'}</Btn><Btn sm onClick={() => reset(p)}>Reset password</Btn></div>] }))} />)}
    </Card>
  );
}

/* ---------- Payments ---------- */
function Payments() {
  const ui = useUI(), st = useFetch('/admin/payments', A), rows = st.data || [];
  const total = rows.reduce((s, r) => s + (r.payment ? r.payment.amount : 0), 0);
  const pay = (r) => ui.show(({ close }) => <FormDialog title={`Record payment for ${r.bookingId}`} submit="Save payment" close={close}
    fields={[{ name: 'amount', label: 'Amount received (₹)', type: 'number', min: 1, required: true, full: true, value: r.payment ? r.payment.amount : '' }, { name: 'method', label: 'Method', type: 'select', options: ['cash', 'upi', 'card', 'bank transfer'], value: r.payment ? r.payment.method : 'cash', full: true }, { name: 'note', label: 'Note', full: true }]}
    onSubmit={async (v) => { if (!(await ui.run(() => post(`/admin/payments/${r.id}`, v, A)))) return false; ui.toast('Payment saved'); st.reload(); }} />);
  return (<>
    <div className="kpis"><Kpi label="Jobs done" value={rows.length} /><Kpi label="Payments received" value={money(total)} /><Kpi label="Waiting for payment entry" value={rows.filter((r) => !r.payment).length} /></div>
    <Card title="Payments" extra={<ExcelBtn path="/admin/export/payments" file="payments" role={A} />}>
      {st.error || (st.loading && !st.data) ? <Loading state={st} /> : (
        <Table search empty="Payments appear here after a job is marked done." cols={['Booking', 'Completed', 'Customer', 'Service', 'Partner', 'Amount', 'Method', '']}
          rows={rows.map((r) => ({ q: [r.bookingId, r.name, r.service, r.partnerName].join(' '), cells: [r.bookingId, fdt(r.doneAt), `${r.name} · ${r.phone}`, r.service, r.partnerName || '-', r.payment ? money(r.payment.amount) : <Tag kind="warn">Pending</Tag>, r.payment ? r.payment.method : '-', <Btn sm kind="o" onClick={() => pay(r)}>{r.payment ? 'Edit' : 'Record payment'}</Btn>] }))} />)}
    </Card></>);
}

/* ---------- Service locations ---------- */
function Locations() {
  const ui = useUI(), st = useFetch('/admin/areas', A), rows = st.data || [];
  const add = (e) => { e.preventDefault(); const f = new FormData(e.target), name = f.get('name'); const form = e.target;
    ui.run(async () => { await post('/admin/areas', { name, note: f.get('note') }, A); clearAreaCache(); ui.toast(`${name} added. It now shows on the website.`); form.reset(); st.reload(); }); };
  const patch = async (a, body) => { if (await ui.run(() => api(`/admin/areas/${a.id}`, { method: 'PATCH', body, role: A }))) { clearAreaCache(); st.reload(); } };
  const del = (a) => ui.confirm(`Delete ${a.name}? It will disappear from the website. (Old bookings keep their area name.)`, async () => { if (await ui.run(() => api(`/admin/areas/${a.id}`, { method: 'DELETE', role: A }))) { clearAreaCache(); st.reload(); } }, 'Yes, delete');
  return (<>
    <Card title="Add service location"><p className="muted">Every area you add here appears in the booking form, Google Map, Be a Member form and the Service Areas page.</p>
      <form className="fgrid" onSubmit={add}><label className="fld"><span>Area / location name *</span><input name="name" required placeholder="Example: Perumalpuram" /></label><label className="fld"><span>Note (optional)</span><input name="note" placeholder="Example: Near bus stand" /></label>
        <div className="full actions"><button className="b b-o" type="submit">Add location</button></div></form></Card>
    <Card title={`All locations (${rows.length})`}>
      {st.error || (st.loading && !st.data) ? <Loading state={st} /> : (
        <Table search empty="No locations." cols={['Location', 'Note', 'Shown on website', '']}
          rows={rows.map((a) => ({ q: a.name, cells: [a.name, a.note || '-', <Tag kind={a.active ? 'ok' : 'idle'}>{a.active ? 'Yes' : 'Hidden'}</Tag>, <div className="btnrow"><Btn sm onClick={() => patch(a, { active: !a.active })}>{a.active ? 'Hide' : 'Show'}</Btn><Btn sm kind="red" onClick={() => del(a)}>Delete</Btn></div>] }))} />)}
    </Card></>);
}

const PAGES = { dashboard: Dashboard, members: Members, bookings: Bookings, reviews: Reviews, complaints: Complaints, partners: Partners, payments: Payments, locations: Locations };
export default function AdminApp() {
  return <PortalShell role="admin" label="Admin panel" base="/admin" home="dashboard" menu={MENU}
    login={{ title: 'Admin login', sub: 'Staff access only.', fields: [{ name: 'email', label: 'Email', type: 'email', required: true, full: true }, { name: 'password', label: 'Password', type: 'password', required: true, full: true }] }}
    render={(id) => { const Page = PAGES[id]; return <Page />; }} />;
}
