import { useState } from 'react';
import { SITE, digits } from '../config.js';
import { Link, useRouter } from '../lib/router.jsx';
import { Sprite, Ic } from './Icons.jsx';
import { BookingProvider, useBooking } from './Booking.jsx';

const MENU = [['/', 'Home'], ['/services', 'All Services', true], ['/about', 'About Us'], ['/how-it-works', 'How It Works'], ['/why-choose-us', 'Why Choose Us'], ['/service-areas', 'Service Areas'], ['/reviews', 'Reviews'], ['/faq', 'FAQ'], ['/contact', 'Contact'], ['/be-a-member', 'Be a Member']];

function TopBar() {
  const s = SITE;
  return (
    <div className="topbar"><div className="wrap">
      <div>
        {s.phone && <span><Ic id="phone" /><a href={'tel:' + digits(s.phone)}>{s.phone}</a></span>}
        {s.phone && s.whatsapp && <span className="sep">|</span>}
        {s.whatsapp && <a href={'https://wa.me/' + digits(s.whatsapp)} target="_blank" rel="noopener noreferrer"><Ic id="wa" style={{ color: '#4be08a' }} />Chat on WhatsApp</a>}
        {!s.phone && !s.whatsapp && <span>Serving Tirunelveli and nearby areas</span>}
      </div>
      <div className="r"><span><Ic id="loc" />Tirunelveli</span><span className="sep">|</span><Link to="/customer">My Booking</Link>&nbsp;|&nbsp;<Link to="/be-a-member">Be a Member</Link></div>
    </div></div>
  );
}
function Header() {
  const { pathname, navigate: nav } = useRouter(), openBooking = useBooking(), [open, setOpen] = useState(false);
  const wa = SITE.whatsapp;
  const on = (p) => (p === '/' ? pathname === '/' : pathname === p || pathname.startsWith(p + '/') || (p === '/services' && pathname === '/book-service'));
  return (
    <header className="site"><div className="wrap">
      <nav className="nav" aria-label="Main">
        <Link className="logo" to="/" aria-label="ILLAM360 home"><Ic id="mark" className="mark" /><span><b>ILLAM<i>360</i></b><small>Your Home. Our Responsibility.</small></span></Link>
        <a className="nav-wa" aria-label="WhatsApp" {...(wa ? { href: 'https://wa.me/' + digits(wa), target: '_blank', rel: 'noopener noreferrer' } : { href: '/contact', onClick: (e) => { e.preventDefault(); nav('/contact'); } })}><Ic id="wa" /></a>
        <button className="btn btn-o btn-sm nav-book" type="button" onClick={openBooking}>Book a Service <Ic id="arrow" /></button>
        <button className="burger" type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(!open)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
        <ul className={'menu' + (open ? ' open' : '')}>{MENU.map(([to, label, chev]) => <li key={to}><Link to={to} className={on(to) ? 'on' : ''} onClick={() => setOpen(false)}>{label}{chev && <> <Ic id="chev" /></>}</Link></li>)}</ul>
        <button className="btn btn-o btn-sm nav-book-d" type="button" onClick={openBooking}>Book a Service <Ic id="arrow" /></button>
      </nav>
    </div></header>
  );
}
const TABS = [['/', 'Home', 'n-home'], ['/services', 'Services', 'n-grid'], ['/customer', 'Bookings', 'n-cal'], ['/be-a-member', 'Join', 'n-user'], ['/contact', 'Contact', 'n-phone']];
function BottomNav() {
  const { pathname } = useRouter();
  const on = (p) => (p === '/' ? pathname === '/' : pathname === p || pathname.startsWith(p + '/'));
  return (
    <nav className="tabbar" aria-label="App navigation">
      {TABS.map(([to, label, icon]) => <Link key={to} to={to} className={on(to) ? 'on' : ''} aria-current={on(to) ? 'page' : undefined}><Ic id={icon} />{label}</Link>)}
    </nav>
  );
}
export function CtaBand() {
  const openBooking = useBooking();
  return (
    <section className="cta-band" aria-labelledby="cta-h"><div className="wrap"><div className="cta-in"><Ic id="markw" className="big" />
      <div><h2 id="cta-h">Ready to Book Your Home Service?</h2><p>Experience hassle-free home services with ILLAM360</p></div>
      <button className="btn btn-white" type="button" onClick={openBooking}>Book Now <Ic id="arrow" /></button></div></div></section>
  );
}
function Footer() {
  return (
    <footer><div className="wrap foot">
      <Link className="logo" to="/"><Ic id="markw" className="mark" /><span><b>ILLAM<i>360</i></b><small>Your Home. Our Responsibility.</small></span></Link>
      <ul className="flinks">{[['/about', 'About Us'], ['/privacy-policy', 'Privacy Policy'], ['/terms', 'Terms & Conditions'], ['/cancellation-policy', 'Cancellation Policy'], ['/contact', 'Contact Us'], ['/be-a-member', 'Be a Member'], ['/partner', 'Partner Login']].map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}</ul>
      <div className="soc">{[['fb', 'Facebook'], ['yt', 'YouTube'], ['ig', 'Instagram'], ['in', 'LinkedIn']].map(([i, l]) => <a key={i} href="#" aria-label={l} onClick={(e) => e.preventDefault()}><Ic id={i} /></a>)}</div>
      <p className="copy">© 2026 ILLAM360. All rights reserved.</p>
    </div></footer>
  );
}
export default function SiteLayout({ children }) {
  return (
    <BookingProvider>
      <Sprite />
      <TopBar /><Header />
      {children}
      <Footer />
      <BottomNav />
    </BookingProvider>
  );
}
