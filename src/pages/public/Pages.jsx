import { useState } from 'react';
import { Link, useRouter } from '../../lib/router.jsx';
import { useSeo, DOMAIN } from '../../lib/seo.js';
import { useFetch, useAreas } from '../../lib/hooks.js';
import { post } from '../../lib/api.js';
import { Ic } from '../../components/Icons.jsx';
import { BookingForm, AreaMap, useBooking } from '../../components/Booking.jsx';
import { CtaBand } from '../../components/SiteLayout.jsx';
import { ReviewCard } from './Home.jsx';
import { svcImg } from '../../assets/images.js';
import { SERVICES, bySlug } from '../../data/services.js';
import { FAQS, STEPS, WHY, PACKAGES } from '../../data/content.js';
import { SITE } from '../../config.js';
import { Localized } from '../../lib/i18n.jsx';

const faqLd = (list) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: list.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

/** Common frame for inner pages: SEO tags, breadcrumb hero, content and optional CTA band. */
export function Page({ title, description, path, h1, lead, crumbs = [], cta = true, noindex, jsonld, children }) {
  useSeo({ title, description, path, noindex, jsonld });
  return (
    <Localized><>
      <main id="top">
        <section className="pagehero"><div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link>{crumbs.map(([l, to]) => <span key={l}> / {to ? <Link to={to}>{l}</Link> : l}</span>)}</nav>
          <h1>{h1}</h1>{lead && <p>{lead}</p>}
        </div></section>
        {children}
      </main>
      {cta && <CtaBand />}
    </></Localized>
  );
}
export const Sec = ({ alt, children }) => <Localized><section className={'sec' + (alt ? ' alt' : '')}><div className="wrap">{children}</div></section></Localized>;
export const Acc = ({ list }) => <Localized><div className="acc">{list.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></Localized>;

/* ---------- services ---------- */
const SCard = ({ s }) => <Localized><Link className="scard" to={'/services/' + s.slug}>{s.img ? <img src={svcImg(s.img)} alt={s.name} loading="lazy" /> : <span className="sic"><Ic id={s.icon} /></span>}<div><h3>{s.name}</h3><p>{s.blurb}</p><b>Book now →</b></div></Link></Localized>;
export function Services() {
  return (
    <Page title="All Home Services in Tirunelveli | ILLAM360" description="AC installation and service, washing machine, fridge, inverter, water filter, gas stove, plumbing, carpenter, painting, cleaning, mason work, electricians and more in Tirunelveli." path="/services" h1="All Home Services" lead="22 services for every home need in Tirunelveli." crumbs={[['Services']]}>
      <Sec><div className="sgrid">{SERVICES.map((s) => <SCard key={s.slug} s={s} />)}</div></Sec>
    </Page>
  );
}
export function ServiceDetail({ slug }) {
  const s = bySlug(slug);
  if (!s) return <NotFound />;
  const faq = [...(s.faqs || []), ['How do I book?', 'Press Book, choose your area and date and enter your email. We assign a verified partner and send updates by email.'], ['Which areas do you serve?', 'Many areas across Tirunelveli. See the Service Areas page for the full list and map.']];
  const ld = [{ '@context': 'https://schema.org', '@type': 'Service', name: s.name, serviceType: s.name, description: s.blurb, provider: { '@type': 'HomeAndConstructionBusiness', name: 'ILLAM360', url: DOMAIN + '/' }, areaServed: { '@type': 'City', name: 'Tirunelveli' } }, faqLd(faq),
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: DOMAIN + '/' }, { '@type': 'ListItem', position: 2, name: 'Services', item: DOMAIN + '/services' }, { '@type': 'ListItem', position: 3, name: s.name, item: DOMAIN + '/services/' + s.slug }] }];
  return (
    <Page title={`${s.name} in Tirunelveli | ILLAM360`} description={`${s.name} in Tirunelveli. ${s.blurb} Book online with ILLAM360.`} path={'/services/' + s.slug} h1={`${s.name} in Tirunelveli`} lead={s.short} crumbs={[['Services', '/services'], [s.name]]} jsonld={ld}>
      <Sec><div className="cols"><div>
        <h2>What we do</h2><p>{s.blurb}</p>
        <h2 style={{ marginTop: '2rem' }}>What is included</h2><ul className="ticks">{s.inc.map((x) => <li key={x}>{x}</li>)}</ul>
        {s.safety && <div className="note">Safety-critical work. This service is assigned only to partners approved by ILLAM360.</div>}
      </div><aside className="box"><h3>Book {s.name}</h3><p>Choose your area on the map, pick a date and we assign a verified partner near you.</p><p className="muted" style={{ marginTop: '.8rem', fontSize: '.85rem' }}>The technician explains the charges before starting work.</p>
        <Link className="btn btn-o" style={{ marginTop: '1rem', width: '100%' }} to={'/book-service?service=' + s.slug}>Book {s.name} <Ic id="arrow" /></Link></aside></div></Sec>
      <Sec alt><h2>Frequently asked questions</h2><Acc list={faq} /></Sec>
      <Sec><h2>Other services</h2><div className="sgrid">{SERVICES.filter((o) => o.slug !== s.slug).slice(0, 4).map((o) => <SCard key={o.slug} s={o} />)}</div></Sec>
    </Page>
  );
}

/* ---------- static content ---------- */
export const About = () => (
  <Page title="About ILLAM360 | Home Services in Tirunelveli" description="ILLAM360 is an all-in-one home services partner in Tirunelveli, connecting families with trusted professionals." path="/about" h1="About ILLAM360" lead="Your Home. Our Responsibility." crumbs={[['About Us']]}>
    <Sec><div className="prose"><h2>Our story</h2><p>ILLAM360 was started to make home services in Tirunelveli simple: one place to book, one team that is accountable, and one trusted name for every home need, from AC service and plumbing to deep cleaning and event help.</p>
      <h2>What we do</h2><p>We connect families with verified service partners. Every booking is received by our team, assigned to a partner who works in your area, confirmed with you by email, and closed only after you review the service.</p>
      <h2>How we work</h2><ul><li>Partners apply through "Be a Member" and are approved by our team.</li><li>Each partner accepts only the services they are skilled in.</li><li>You get email updates at every important step.</li><li>Your review and a 4-digit code close the job, so quality stays in your hands.</li></ul>
      <h2>Where we are</h2><p>We serve Tirunelveli, Palayamkottai, Melapalayam and many nearby areas. See the full list on the <Link to="/service-areas">Service Areas</Link> page.</p>
      <p style={{ marginTop: '1rem' }}><Link className="btn btn-o" to="/be-a-member">Be a Member</Link></p></div></Sec>
  </Page>
);
export const HowItWorks = () => (
  <Page title="How ILLAM360 Works | Book Home Services Online" description="Choose a service, book with your area and date, and let ILLAM360 assign a verified partner. Review the service to close the job." path="/how-it-works" h1="How It Works" lead="From booking to review in simple steps." crumbs={[['How It Works']]}>
    <Sec><div className="how" style={{ paddingBlock: 0 }}><div className="steps">{STEPS.map(([icon, long, , text], i) => (<span key={long} style={{ display: 'contents' }}>
      <div className="step"><span className="num">{i + 1}</span><Ic id={icon} /><div><h3><span className="d">{long}</span></h3><p>{text}</p></div></div>{i < 3 && <span className="arr" aria-hidden="true">→</span>}</span>))}</div></div>
      <div className="prose" style={{ marginTop: '2rem' }}><h2>In detail</h2><ol>
        <li><b>Book:</b> choose the service and your area (see it on Google Map), add address, date, mobile number and email.</li>
        <li><b>Assign:</b> our team assigns a partner who does this service in your area.</li>
        <li><b>Confirm:</b> the partner confirms and you get an email with the technician name and number.</li>
        <li><b>Service:</b> the technician explains the charges and does the work.</li>
        <li><b>Review:</b> you receive an email review link. After your review you see a 4-digit number. Tell it to the technician to close the job.</li></ol></div></Sec>
  </Page>
);
export const WhyChoose = () => (
  <Page title="Why Choose ILLAM360 | Trusted Home Services" description="Verified professionals, transparent charges and reviews you can trust. See why families in Tirunelveli choose ILLAM360." path="/why-choose-us" h1="Why Choose ILLAM360?" lead="One trusted place for every home need." crumbs={[['Why Choose Us']]}>
    <Sec><ul className="whyx-g" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))' }}>{WHY.map(([icon, t, d]) => <li key={t}><span className="ib"><Ic id={icon} /></span><div><h3>{t}</h3><p>{d}</p></div></li>)}</ul></Sec>
  </Page>
);
export function ServiceAreas() {
  const { areas, error } = useAreas(), [sel, setSel] = useState('');
  return (
    <Page title="Service Areas in Tirunelveli | ILLAM360" description="ILLAM360 serves Tirunelveli, Palayamkottai, Melapalayam and many more areas. Check your area on the map and book a home service." path="/service-areas" h1="Our Service Areas" lead="Tap an area to see it on the map." crumbs={[['Service Areas']]}>
      <Sec><div className="areas-page">
        <div><h2 style={{ marginBottom: '.8rem' }}>Areas we serve in Tirunelveli</h2>{error && <p className="res" role="alert">{error}</p>}
          <ul className="big-chips">{areas.map((a) => <li key={a.id}><button type="button" className={sel === a.name ? 'on' : ''} aria-pressed={sel === a.name} onClick={() => setSel(a.name)}><Ic id="pin" />{a.name}</button></li>)}</ul>
          <p className="muted" style={{ marginTop: '1rem' }}>More areas are added regularly. Not sure about your street? Book and we will confirm.</p></div>
        <AreaMap areas={[]} value={sel} onPick={setSel} height={380} />
      </div></Sec>
    </Page>
  );
}
export const Faq = () => <Page title="FAQ | ILLAM360 Home Services" description="Answers to common questions about booking, technicians, reviews, complaints and joining ILLAM360." path="/faq" h1="Frequently Asked Questions" lead="Find answers to common questions." crumbs={[['FAQ']]} jsonld={faqLd(FAQS)}><Sec><Acc list={FAQS} /></Sec></Page>;
export function Reviews() {
  const st = useFetch('/reviews'), rv = st.data || [];
  return (
    <Page title="Customer Reviews | ILLAM360" description="Read what ILLAM360 customers say about their home service experience in Tirunelveli." path="/reviews" h1="Customer Reviews" lead="Real stories from happy homeowners." crumbs={[['Reviews']]}>
      <Sec><div className="rcards">{rv.map((r) => <ReviewCard key={r.id} r={r} />)}</div>
        {!rv.length && <p className="muted">{st.loading ? 'Loading reviews...' : 'Reviews will appear here after our first customers rate their completed services.'}</p>}</Sec>
    </Page>
  );
}
export const Packages = () => (
  <Page title="Special Service Packages | ILLAM360" description="Bundle your home care with ILLAM360 special service packages in Tirunelveli: Basic, Premium and Complete Home Care." path="/packages" h1="Special Service Packages" lead="More value. More savings." crumbs={[['Packages']]}>
    <Sec><div className="pkgs-g">{PACKAGES.map((p) => (
      <article key={p.name} className={'pk' + (p.hot ? ' hot' : '')}><span className="tagl">{p.tag}</span><h3>{p.name}</h3><ul>{p.items.map((i) => <li key={i}><Ic id="tick" />{i}</li>)}</ul>
        <Link className="btn btn-o" to={'/contact?package=' + encodeURIComponent(p.name)}>Enquire Now <Ic id="arrow" /></Link></article>))}</div>
      <p className="note" style={{ marginTop: '1.4rem' }}>Package prices are shared when you enquire. Our team will call you to customise the package for your home.</p></Sec>
  </Page>
);

/* ---------- forms ---------- */
export function Contact() {
  const { search } = useRouter(), pkg = new URLSearchParams(search).get('package');
  const [v, setV] = useState({ name: '', phone: '', message: pkg ? `I am interested in the ${pkg}.` : '' }), [m, setM] = useState(null), [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const go = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await post('/contact', v); setM({ ok: 'Thank you. We have received your message and will get back to you.' }); setV({ name: '', phone: '', message: '' }); } catch (x) { setM({ err: x.message }); }
    setBusy(false);
  };
  return (
    <Page title="Contact ILLAM360 | Tirunelveli Home Services" description="Call ILLAM360 or send an enquiry. Serving Tirunelveli and nearby areas." path="/contact" h1="Contact Us" lead="We are happy to help." crumbs={[['Contact']]}>
      <Sec><div className="cols">
        <form className="pagef box" onSubmit={go} noValidate><h3>Send an enquiry</h3>
          <div className="r2"><label htmlFor="e-name">Name<input id="e-name" value={v.name} onChange={set('name')} required /></label><label htmlFor="e-phone">Mobile number<input id="e-phone" type="tel" inputMode="numeric" value={v.phone} onChange={set('phone')} required /></label></div>
          <label htmlFor="e-msg">Message<textarea id="e-msg" value={v.message} onChange={set('message')} required /></label><button className="btn btn-o" type="submit" disabled={busy}>{busy ? 'Sending...' : 'Send enquiry'}</button>{m && <p className="res" role="status">{m.ok || m.err}</p>}</form>
        <aside className="box"><h3>Get in touch</h3><ul className="ticks no" style={{ gap: '.8rem' }}>
          {SITE.phone && <li>Phone: <b><a href={'tel:' + SITE.phone}>{SITE.phone}</a></b></li>}{SITE.email && <li>Email: <b>{SITE.email}</b></li>}{SITE.hours && <li>Hours: <b>{SITE.hours}</b></li>}<li>Area: Tirunelveli and nearby</li></ul>
          <p className="muted" style={{ marginTop: '1rem' }}>Want to join us as a technician? <Link to="/be-a-member">Be a Member</Link>.</p></aside>
      </div></Sec>
    </Page>
  );
}
export const BookService = () => (
  <Page title="Book a Home Service in Tirunelveli | ILLAM360" description="Book AC, plumbing, electricians, cleaning and more with ILLAM360. Choose your area on the Google Map, pick a date and get your booking ID by email." path="/book-service" h1="Book a Service" lead="Tell us what you need and where. We will take care of the rest." crumbs={[['Book a Service']]} cta={false}>
    <Sec><div className="cols"><BookingForm />
      <aside className="box"><h3>What happens next</h3><ul className="ticks"><li>You get a booking ID by email</li><li>We assign a verified partner in your area</li><li>The partner confirms and you get the technician details</li><li>After the work, you review it by email</li></ul><p className="muted" style={{ marginTop: '.8rem' }}>Track your booking any time in <Link to="/customer">My Booking</Link>.</p></aside></div></Sec>
  </Page>
);

/* ---------- policies (drafts) ---------- */
const Draft = () => <div className="note"><b>Draft for review.</b> This policy is a starting draft written for ILLAM360. Please have it reviewed by a legal adviser and adjust to your business rules before launch.</div>;
const Policy = ({ title, description, path, h1, children }) => <Page title={title} description={description} path={path} h1={h1} lead="Last updated: November 2026" crumbs={[[h1]]} cta={false}><Sec><Draft /><div className="prose">{children}</div></Sec></Page>;
export const Privacy = () => <Policy title="Privacy Policy | ILLAM360" description="How ILLAM360 collects, uses and protects your personal information." path="/privacy-policy" h1="Privacy Policy">
  <h2>Information we collect</h2><p>Name, mobile number, email (optional), service address, booking details, photos you upload, payment records and reviews.</p>
  <h2>How we use it</h2><p>To confirm bookings, assign technicians, send updates, process payments and receipts, handle complaints and improve our service.</p>
  <h2>Who sees it</h2><p>Only staff and the technician assigned to your booking see what they need. Staff access is role-based. We do not sell your personal information.</p>
  <h2>Your choices</h2><p>You can ask us to correct or delete your information, subject to records we must keep for accounts and disputes.</p><h2>Contact</h2><p>Use the contact page for any privacy request.</p></Policy>;
export const Terms = () => <Policy title="Terms & Conditions | ILLAM360" description="Terms and conditions for using the ILLAM360 website and booking home services." path="/terms" h1="Terms & Conditions">
  <h2>Using the service</h2><p>ILLAM360 connects customers with independent service partners and manages bookings and payments.</p>
  <h2>Charges</h2><p>The technician explains the charges before starting work. Any additional work must be agreed with you first.</p>
  <h2>Payments</h2><p>Payment is due after completion. A receipt is issued for each completed job.</p><h2>Complaints</h2><p>Raise a complaint from your review page or "My Booking".</p>
  <h2>Safety</h2><p>Electrical and gas work is assigned only to qualified professionals. Please keep the work area accessible and safe.</p></Policy>;
export const Cancellation = () => <Policy title="Cancellation & Refund Policy | ILLAM360" description="ILLAM360 cancellation and refund rules for home service bookings." path="/cancellation-policy" h1="Cancellation Policy">
  <h2>Cancelling a booking</h2><p>You can ask us to cancel before the technician has accepted the job at no charge. Once work has started, the booking can no longer be cancelled.</p>
  <h2>Visit charge</h2><p>If the technician has already arrived, a visit charge may apply.</p>
  <h2>Refunds</h2><p>Refund eligibility is assessed case by case. Contact us with your booking ID and we will respond.</p></Policy>;

export function NotFound() {
  useSeo({ title: 'Page not found | ILLAM360', description: 'This page could not be found.', path: '/404', noindex: true });
  return <main style={{ minHeight: '50vh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: '3rem 1rem' }}><div><h1>Page not found</h1><p>The page you are looking for does not exist.</p><p style={{ marginTop: '1rem' }}><Link className="btn btn-o" to="/">Go to home</Link></p></div></main>;
}
