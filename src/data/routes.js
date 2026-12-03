// Public routes (used by the sitemap and the SEO prerender script).
import { SERVICES } from './services.js';
export const PUBLIC_ROUTES = ['/', '/services', '/about', '/how-it-works', '/why-choose-us', '/service-areas', '/reviews', '/faq', '/contact', '/packages', '/book-service', '/be-a-member', '/customer', '/privacy-policy', '/terms', '/cancellation-policy', ...SERVICES.map((s) => '/services/' + s.slug)];
