import { useState } from 'react';
import { SITE, digits } from '../config.js';
import { Link, useRouter } from '../lib/router.jsx';
import { Sprite, Ic } from './Icons.jsx';
import { BookingProvider, useBooking } from './Booking.jsx';
import { Localized, useLanguage } from '../lib/i18n.jsx';

const MENU = [['/', 'Home'], ['/services', 'All Services', true], ['/about', 'About Us'], ['/how-it-works', 'How It Works'], ['/why-choose-us', 'Why Choose Us'], ['/service-areas', 'Service Areas'], ['/reviews', 'Reviews'], ['/faq', 'FAQ'], ['/contact', 'Contact'], ['/be-a-member', 'Be a Member']];

function TopBar() {
  const s = SITE;
  return (
    <Localized><div className="topbar"><div className="wrap">
      <div>
        {s.phone ? <span><Ic id="phone" /><a href={'tel:' + digits(s.phone)}>{s.phone}</a></span> : <span>Serving Tirunelveli and nearby areas</span>}
      </div>
      <div className="r"><span><Ic id="loc" />Tirunelveli</span><span className="sep">|</span><Link to="/customer">My Booking</Link>&nbsp;|&nbsp;<Link to="/be-a-member">Be a Member</Link><LanguageToggle /></div>
    </div></div></Localized>
  );
}
function LanguageToggle({ mobile = false }) {
  const { language, setLanguage } = useLanguage();
  return <button className={mobile ? 'lang-toggle lang-mobile' : 'lang-toggle'} type="button" aria-label={language === 'en' ? 'தமிழில் பார்க்கவும்' : 'View in English'} onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}>{language === 'en' ? 'தமிழ்' : 'English'}</button>;
}
function Header() {
  const { pathname } = useRouter(), openBooking = useBooking(), [open, setOpen] = useState(false);
  const on = (p) => (p === '/' ? pathname === '/' : pathname === p || pathname.startsWith(p + '/') || (p === '/services' && pathname === '/book-service'));
  return (
    <Localized><header className="site"><div className="wrap">
      <nav className="nav" aria-label="Main">
        <Link className="logo" to="/" aria-label="ILLAM360 home"><Ic id="mark" className="mark" /><span><b>ILLAM<i>360</i></b><small>Your Home. Our Responsibility.</small></span></Link>
        <LanguageToggle mobile />
        <button className="btn btn-o btn-sm nav-book" type="button" onClick={openBooking}>Book a Service <Ic id="arrow" /></button>
        <button className="burger" type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(!open)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
        <ul className={'menu' + (open ? ' open' : '')}>{MENU.map(([to, label, chev]) => <li key={to}><Link to={to} className={on(to) ? 'on' : ''} onClick={() => setOpen(false)}>{label}{chev && <> <Ic id="chev" /></>}</Link></li>)}</ul>
        <button className="btn btn-o btn-sm nav-book-d" type="button" onClick={openBooking}>Book a Service <Ic id="arrow" /></button>
      </nav>
    </div></header></Localized>
  );
}
const TABS = [['/', 'Home', 'n-home'], ['/services', 'Services', 'n-grid'], ['/customer', 'Bookings', 'n-cal'], ['/be-a-member', 'Join', 'n-user'], ['/contact', 'Contact', 'n-phone']];
function BottomNav() {
  const { pathname } = useRouter();
  const on = (p) => (p === '/' ? pathname === '/' : pathname === p || pathname.startsWith(p + '/'));
  return <Localized>
    <nav className="tabbar" aria-label="App navigation">
      {TABS.map(([to, label, icon]) => <Link key={to} to={to} className={on(to) ? 'on' : ''} aria-current={on(to) ? 'page' : undefined}><Ic id={icon} />{label}</Link>)}
    </nav>
  </Localized>;
}
export function CtaBand() {
  const openBooking = useBooking();
  return (
    <Localized><section className="cta-band" aria-labelledby="cta-h"><div className="wrap"><div className="cta-in"><Ic id="markw" className="big" />
      <div><h2 id="cta-h">Ready to Book Your Home Service?</h2><p>Experience hassle-free home services with ILLAM360</p></div>
      <button className="btn btn-white" type="button" onClick={openBooking}>Book Now <Ic id="arrow" /></button></div></div></section>
  </Localized>);
}
function Footer() {
  return (
    <Localized><footer><div className="wrap foot">
      <Link className="logo" to="/"><Ic id="markw" className="mark" /><span><b>ILLAM<i>360</i></b><small>Your Home. Our Responsibility.</small></span></Link>
      <ul className="flinks">{[['/about', 'About Us'], ['/privacy-policy', 'Privacy Policy'], ['/terms', 'Terms & Conditions'], ['/cancellation-policy', 'Cancellation Policy'], ['/contact', 'Contact Us'], ['/be-a-member', 'Be a Member'], ['/partner', 'Partner Login']].map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}</ul>
      <div className="soc">{[['fb', 'Facebook'], ['yt', 'YouTube'], ['ig', 'Instagram'], ['in', 'LinkedIn']].map(([i, l]) => <a key={i} href="#" aria-label={l} onClick={(e) => e.preventDefault()}><Ic id={i} /></a>)}</div>
      <p className="copy">© 2026 ILLAM360. All rights reserved.</p>
    </div></footer></Localized>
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
