// Optional SEO step: after `vite build`, open every public page in a headless browser and save the
// rendered HTML, so Google and WhatsApp/Facebook previews see real content instead of an empty <div id="root">.
// Usage:  npm i -D playwright && npx playwright install chromium && npm run build:seo
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PUBLIC_ROUTES } from '../src/data/routes.js';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', process.env.DIST || 'dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.txt': 'text/plain', '.xml': 'application/xml' };
const spa = fs.readFileSync(path.join(dist, 'index.html'));

const server = http.createServer((req, res) => {
  const file = path.join(dist, decodeURIComponent(req.url.split('?')[0]));
  if (file.startsWith(dist) && fs.existsSync(file) && fs.statSync(file).isFile() && !file.endsWith('index.html')) {
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  } else { res.writeHead(200, { 'content-type': 'text/html' }); res.end(spa); }
}).listen(0);
const port = server.address().port;

let chromium;
try { ({ chromium } = await import('playwright')); } catch { console.error('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium'); server.close(); process.exit(1); }

const browser = await chromium.launch();
const page = await browser.newPage();
for (const route of PUBLIC_ROUTES) {
  await page.goto(`http://127.0.0.1:${port}${route}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('main, h1');
  const html = '<!doctype html>\n' + (await page.evaluate(() => document.documentElement.outerHTML));
  const out = route === '/' ? path.join(dist, 'index.html') : path.join(dist, route, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('prerendered', route);
}
await browser.close(); server.close();
