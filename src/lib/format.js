export const money = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
export const fdate = (iso) => { if (!iso) return ''; const x = new Date(iso); return isNaN(x) ? iso : x.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); };
export const fdt = (iso) => { if (!iso) return ''; const x = new Date(iso); return isNaN(x) ? iso : x.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); };
export const today = () => new Date().toISOString().slice(0, 10);
export const phoneDigits = (v) => String(v || '').replace(/\D/g, '').slice(-10);
export function downloadFile(name, text, type = 'application/json') {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}
export function downloadCsv(name, head, rows) {
  const esc = (v) => { v = String(v ?? ''); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  downloadFile(name + '.csv', [head, ...rows].map((r) => r.map(esc).join(',')).join('\n'), 'text/csv');
}
const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Opens a printable receipt in a new window. */
export function printReceipt(b) {
  const e = b.estimate, f = b.finance, w = window.open('', '_blank');
  if (!w) return false;
  const rows = [['Visit / inspection fee', e.visit], ['Labour', e.labour], ['Materials', e.materials], ...e.extras.map((x) => ['Extra: ' + x.desc, x.amount])];
  w.document.write('<!doctype html><title>Receipt ' + escHtml(b.payment.receiptNo) + '</title><style>body{font:14px/1.5 system-ui,sans-serif;max-width:560px;margin:2rem auto;padding:0 1rem;color:#142D4E}h1{margin:0}table{width:100%;border-collapse:collapse;margin-top:1rem}td{padding:.45rem 0;border-bottom:1px solid #ddd}td:last-child{text-align:right}.t td{font-weight:700;border:0}small{color:#666}</style><h1>ILLAM<span style="color:#F39A28">360</span></h1><small>Your Home. Our Responsibility.</small><p><b>Receipt ' + escHtml(b.payment.receiptNo) + '</b><br>Booking ' + escHtml(b.id) + ' · ' + fdate(b.payment.at) + '<br>' + escHtml(b.customerName) + ', ' + escHtml(b.area) + '<br>' + escHtml(b.service) + '</p><table>' +
    rows.map((r) => '<tr><td>' + escHtml(r[0]) + '</td><td>' + money(r[1]) + '</td></tr>').join('') + (f.discount ? '<tr><td>Discount</td><td>- ' + money(f.discount) + '</td></tr>' : '') +
    '<tr class="t"><td>Amount paid (' + escHtml(b.payment.method) + ')</td><td>' + money(f.collected) + '</td></tr></table><p><small>Thank you for choosing ILLAM360.</small></p><script>setTimeout(function(){print()},300)<\/script>');
  w.document.close(); return true;
}
