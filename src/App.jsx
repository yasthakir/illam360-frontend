import { useRouter } from './lib/router.jsx';
import SiteLayout from './components/SiteLayout.jsx';
import Home from './pages/public/Home.jsx';
import * as P from './pages/public/Pages.jsx';
import BeMember from './pages/public/Member.jsx';
import ReviewPage from './pages/public/ReviewPage.jsx';
import Customer from './pages/customer/Customer.jsx';
import AdminApp from './pages/admin/AdminApp.jsx';
import PartnerApp from './pages/partner/PartnerApp.jsx';

const ROUTES = { '/': Home, '/services': P.Services, '/about': P.About, '/how-it-works': P.HowItWorks, '/why-choose-us': P.WhyChoose, '/service-areas': P.ServiceAreas, '/faq': P.Faq, '/reviews': P.Reviews, '/packages': P.Packages, '/contact': P.Contact,
  '/be-a-member': BeMember, '/book-service': P.BookService, '/customer': Customer, '/privacy-policy': P.Privacy, '/terms': P.Terms, '/cancellation-policy': P.Cancellation };
const ALIAS = { '/become-a-partner': '/be-a-member', '/track-booking': '/customer' };

export default function App() {
  const { pathname } = useRouter();
  let path = pathname.replace(/\.html$/, '').replace(/(.)\/+$/, '$1') || '/';
  path = ALIAS[path] || path;
  if (path === '/admin' || path.startsWith('/admin/')) return <AdminApp />;
  if (path === '/partner' || path.startsWith('/partner/')) return <PartnerApp />;
  const svc = path.match(/^\/services\/([a-z0-9-]+)$/), rev = path.match(/^\/review\/([a-f0-9]{20,})$/);
  const Page = ROUTES[path] || P.NotFound;
  return <SiteLayout>{svc ? <P.ServiceDetail key={path} slug={svc[1]} /> : rev ? <ReviewPage key={path} token={rev[1]} /> : <Page key={path} />}</SiteLayout>;
}
