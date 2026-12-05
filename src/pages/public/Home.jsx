import { useRef, useState } from 'react';
import { Link } from '../../lib/router.jsx';
import { useSeo } from '../../lib/seo.js';
import { useFetch, useAreas } from '../../lib/hooks.js';
import { Ic } from '../../components/Icons.jsx';
import { useBooking } from '../../components/Booking.jsx';
import { CtaBand } from '../../components/SiteLayout.jsx';
import { IMG, svcImg } from '../../assets/images.js';
import { SERVICES, FEATURED, POPULAR, bySlug } from '../../data/services.js';
import { FAQS, STEPS, WHY, PACKAGES } from '../../data/content.js';
import { Localized } from '../../lib/i18n.jsx';

export const LOCAL_BUSINESS = {
  '@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness', name: 'ILLAM360', url: 'https://www.illam360.com/', telephone: '+917904627821', slogan: 'Your Home. Our Responsibility.',
  description: 'All-in-one home services in Tirunelveli: AC, plumbing, electricians, carpenter, painting, cleaning, appliance repair and more.',
  areaServed: { '@type': 'City', name: 'Tirunelveli' }, address: { '@type': 'PostalAddress', addressLocality: 'Tirunelveli', addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Home services', itemListElement: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name } })) },
};
const FAQ_LD = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
const SAMPLE = [['Customer name', 'Tirunelveli'], ['Customer name', 'Palayamkottai'], ['Customer name', 'Melapalayam']];

export function ReviewCard({ r }) {
  return <Localized><article className="rc"><span className="av">{r.name.charAt(0)}</span><div><h4>{r.name}</h4><small>{r.area}{r.service ? ' · ' + r.service : ''}</small><span className="stars" aria-label={r.rating + ' stars'}>{'★★★★★'.slice(0, r.rating)}</span></div><q>{r.text}</q></article></Localized>;
}
function Reviews() {
  const ref = useRef(null), st = useFetch('/reviews');
  const rv = st.data || [];
  const scroll = (d) => ref.current && ref.current.scrollBy({ left: d * 320, behavior: 'smooth' });
  return <Localized>
    <section className="rev" id="reviews" aria-labelledby="rev-h">
      <div><h2 id="rev-h">What Our Customers Say</h2><p className="s">Real stories from happy homeowners</p>{!rv.length && !st.loading && <span className="sample">Sample layout. Reviews appear here after the admin approves them.</span>}</div>
      <div>
        <div className="revh"><Link className="lnk" to="/reviews" style={{ color: 'var(--orange-d)' }}>View All Reviews <Ic id="arrow" /></Link></div>
        <div className="car">
          <button className="car-btn" type="button" aria-label="Previous reviews" onClick={() => scroll(-1)}><Ic id="left" /></button>
          <div className="track" ref={ref}>{rv.length ? rv.map((r) => <ReviewCard key={r.id} r={r} />) : SAMPLE.map(([n, a], i) => <ReviewCard key={i} r={{ name: n, area: a, rating: 5, text: "Your customer's review will appear here after their first completed job." }} />)}</div>
          <button className="car-btn" type="button" aria-label="Next reviews" onClick={() => scroll(1)}><Ic id="right" /></button>
        </div>
      </div>
    </section>
  </Localized>;
}

export default function Home() {
  const openBooking = useBooking(), { areas } = useAreas(), [more, setMore] = useState(true);
  useSeo({ title: 'ILLAM360 | Every Home Need. One Trusted Place.', description: 'ILLAM360 brings trusted professionals to your doorstep in Tirunelveli: AC installation and service, plumbing, electricians, carpenter, painting, house and bathroom deep cleaning, washing machine, fridge and more.', path: '/', jsonld: [LOCAL_BUSINESS, FAQ_LD] });
  const featured = FEATURED.map(bySlug), others = SERVICES.filter((s) => !FEATURED.includes(s.slug));
  return <Localized>
    <main id="top">
      <section className="hero" aria-labelledby="hero-h">
        <div className="hero-img"><img src={IMG.hero} alt="A happy family in front of a modern home" width="668" height="286" /></div>
        <div className="wrap"><div className="hero-in">
          <h1 id="hero-h">Every Home Need.<span>One Trusted Place.</span></h1>
          <p>From everyday repairs to complete home care, ILLAM360 brings trusted professionals right to your doorstep.</p>
          <div className="cta"><button className="btn btn-o" type="button" onClick={openBooking}>Book a Service <Ic id="arrow" /></button><Link className="btn btn-line" to="/services"><Ic id="play" />Explore Services</Link></div>
        </div></div>
      </section>

      <nav className="strip" aria-label="Home services"><div className="wrap"><div className="strip-card">
        <div className="strip-h"><h2>Our Services</h2><Link className="lnk" to="/services">View All <Ic id="arrow" /></Link></div>
        <ul>
          {featured.map((s) => <li key={s.slug} className={'t-' + s.slug}><Link to={'/services/' + s.slug}><Ic id={s.icon} />{s.name}</Link></li>)}
          <li className="t-other-services"><button type="button" aria-expanded={more} aria-controls="other-svcs" onClick={() => setMore(!more)}><Ic id="grid" />Other Services</button></li>
        </ul>
        {more && <div className="others" id="other-svcs"><h3>Other Services</h3><ul>{others.map((s) => <li key={s.slug}><Link to={'/services/' + s.slug}><Ic id={s.icon} />{s.name}</Link></li>)}</ul></div>}
      </div></div></nav>

      <div className="wrap home-body">
        <section className="how" id="how-it-works" aria-labelledby="how-h">
          <h2 id="how-h">How It Works</h2><p className="sub">Getting your home service is just 4 simple steps</p>
          <div className="steps">
            {STEPS.map(([icon, long, short, text], i) => (<span key={long} style={{ display: 'contents' }}>
              <div className="step"><span className="num" style={i === 3 ? { background: 'var(--green)' } : undefined}>{i + 1}</span><Ic id={icon} /><div><h3><span className="d">{long}</span><span className="m">{short}</span></h3><p>{text}</p></div></div>
              {i < 3 && <span className="arr" aria-hidden="true">→</span>}</span>))}
          </div>
        </section>

        <section className="trustbar" aria-label="Why customers trust ILLAM360">
          <div><Ic id="shieldw" /><b>Verified</b><span>Professionals</span></div>
          <div><Ic id="starg" /><b>{SERVICES.length}</b><span>Services</span></div>
          <div><Ic id="people" /><b>{areas.length || '40+'}</b><span>Areas Covered</span></div>
          <div><Ic id="headset" /><b>Support</b><span>Always Here</span></div>
        </section>

        <section className="whyx" id="why" aria-labelledby="why-h">
          <div className="whyx-l"><img src={IMG.technician} alt="ILLAM360 technician at work" width="312" height="162" loading="lazy" />
            <h2 id="why-h">Why Choose ILLAM360?</h2><p>One trusted place for every home need in Tirunelveli.</p>
            <Link className="btn btn-o" to="/why-choose-us">Learn More <Ic id="arrow" /></Link></div>
          <ul className="whyx-g">{WHY.map(([icon, t, d]) => <li key={t}><span className="ib"><Ic id={icon} /></span><div><h3>{t}</h3><p>{d}</p></div></li>)}</ul>
        </section>

        <div className="row2">
          <section aria-labelledby="pop-h">
            <div className="sec-h"><div><h2 id="pop-h">Popular Services</h2><p>Everyday home needs, handled by trusted professionals</p></div><Link className="lnk" to="/services">View All Services <Ic id="arrow" /></Link></div>
            <div className="pops">{POPULAR.map((slug) => { const s = bySlug(slug); return (
              <article className="pop" key={slug}><img src={svcImg(s.img)} alt={s.name + ' service'} loading="lazy" /><div><h3>{s.name}</h3><p>{s.short}</p><Link to={'/services/' + slug}>Book Now →</Link></div></article>); })}</div>
          </section>
          <section className="pkg" aria-labelledby="pkg-h">
            <img src={IMG.packages} alt="" loading="lazy" />
            <h2 id="pkg-h">Special Service Packages</h2><p>More value. More savings.</p>
            <Link className="btn btn-o" to="/packages">View Packages <Ic id="arrow" /></Link>
          </section>
        </div>

        <section className="pkgs" aria-labelledby="pkgs-h">
          <div className="sec-h"><div><h2 id="pkgs-h">Special Service Packages</h2><p>Bundle your home care and save more. Ask us for the package price.</p></div></div>
          <div className="pkgs-g">{PACKAGES.map((p) => (
            <article key={p.name} className={'pk' + (p.hot ? ' hot' : '')}><span className="tagl">{p.tag}</span><h3>{p.name}</h3>
              <ul>{p.items.map((i) => <li key={i}><Ic id="tick" />{i}</li>)}</ul>
              <Link className="btn btn-o" to={'/contact?package=' + encodeURIComponent(p.name)}>Enquire Now <Ic id="arrow" /></Link></article>))}</div>
        </section>

        <Reviews />

        <div className="row3">
          <section className="area" id="areas" aria-labelledby="area-h">
            <img src={IMG.temple} alt="" loading="lazy" /><Ic id="pino" className="pin" />
            <div><h2 id="area-h">Our Service Areas</h2><p>We serve {areas.length || 'many'} areas across Tirunelveli.</p>
              {areas.length > 0 && <ul className="mini-chips">{areas.slice(0, 8).map((a) => <li key={a.id}>{a.name}</li>)}<li><Link to="/service-areas">+ more</Link></li></ul>}</div>
            <button className="btn btn-line" type="button" onClick={openBooking}>Check Your Area <Ic id="arrow" /></button>
          </section>
          <details className="faq" id="faq">
            <summary><span className="q" aria-hidden="true">?</span><span style={{ flex: 1, minWidth: 0 }}><h2>Frequently Asked Questions</h2><p>Find answers to common questions</p></span><span className="btn" role="presentation">View FAQs <Ic id="arrow" /></span><Ic id="chev" className="chev" /></summary>
            <div className="faq-list">{FAQS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
          </details>
        </div>
      </div>
      <CtaBand />
    </main>
  </Localized>;
}
