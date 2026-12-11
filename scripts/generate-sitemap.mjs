import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PUBLIC_ROUTES } from '../src/data/routes.js';

const DOMAIN = 'https://www.illam360.com';
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const output = path.resolve(scriptDir, '..', 'public', 'sitemap.xml');

const escapeXml = (value) => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&apos;');

const urls = PUBLIC_ROUTES.map((route) => {
  const loc = escapeXml(DOMAIN + (route === '/' ? '/' : route));
  return `  <url>\n    <loc>${loc}</loc>\n  </url>`;
}).join('\n');

fs.writeFileSync(output, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
console.log(`Generated sitemap.xml with ${PUBLIC_ROUTES.length} URLs`);
