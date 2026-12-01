// Zero-dependency server: serves the built site (dist/) + saves admin changes to data/store.json
import http from 'http'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const PORT = process.env.PORT || 3000, DIR = path.resolve('dist'), DB = path.resolve('data/store.json');
const EMAIL = (process.env.ADMIN_EMAIL || 'zulfiqardte@gmail.com').toLowerCase(), PASS = process.env.ADMIN_PASSWORD || 'noir@2026';
if (!process.env.ADMIN_PASSWORD) console.warn('⚠  Using the default admin password. Set ADMIN_PASSWORD before going live.');
const tokens = new Set(), mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.json': 'application/json' };
const h = s => crypto.createHash('sha256').update(String(s)).digest();
const same = (a, b) => crypto.timingSafeEqual(h(a), h(b));
const read = req => new Promise((ok, no) => { let b = '', n = 0; req.on('data', c => { n += c.length; if (n > 30e6) { no(new Error('too large')); req.destroy(); } else b += c; }); req.on('end', () => ok(b)); });
const json = (res, code, o) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
http.createServer(async (req, res) => {
 try {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/api/store' && req.method === 'GET') return json(res, 200, fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, 'utf8')) : null);
  if (url === '/api/login' && req.method === 'POST') {
   const { email = '', password = '' } = JSON.parse(await read(req) || '{}');
   if (same(email.trim().toLowerCase(), EMAIL) && same(password, PASS)) { const t = crypto.randomBytes(24).toString('hex'); tokens.add(t); return json(res, 200, { token: t }); }
   await new Promise(r => setTimeout(r, 800)); return json(res, 401, { error: 'Invalid login' });
  }
  if (url === '/api/store' && req.method === 'PUT') {
   if (!tokens.has((req.headers.authorization || '').replace('Bearer ', ''))) return json(res, 401, { error: 'Unauthorized' });
   const s = JSON.parse(await read(req));
   if (!Array.isArray(s.products) || typeof s.settings !== 'object') return json(res, 400, { error: 'Bad data' });
   fs.mkdirSync(path.dirname(DB), { recursive: true }); fs.writeFileSync(DB, JSON.stringify(s)); return json(res, 200, { ok: true });
  }
  let f = path.join(DIR, url === '/' ? 'index.html' : url);
  if (!f.startsWith(DIR) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIR, 'index.html');
  res.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
 } catch (e) { json(res, 500, { error: 'Server error' }); }
}).listen(PORT, () => console.log('NOIR running on http://localhost:' + PORT + '  (admin: /#admin)'));
