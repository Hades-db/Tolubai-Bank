// Тестовый сервер: сайт с работающими формами и список заявок для сотрудника.
//   node site/server.mjs            белый стиль
//   node site/server.mjs --style-a  стиль с горами
// Сайт: http://localhost:8080/   Список: http://localhost:8080/admin/
// Пароль задаёт ADMIN_PASSWORD, иначе он создаётся при запуске и печатается в консоль.
// Это демонстрация. Для настоящих клиентов банку нужны HTTPS, своя авторизация, журнал доступа и шифрование.
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { dirname, join, normalize, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url)), styleA = process.argv.includes('--style-a');
execFileSync(process.execPath, [join(dir, 'build.mjs'), '--forms', ...(styleA ? ['--style-a'] : [])], { stdio: 'inherit' });
const root = join(dir, styleA ? 'dist-a' : 'dist'), box = process.env.INBOX_DIR || join(dir, 'inbox'), file = join(box, 'inbox.json');
const port = Number(process.env.PORT ?? 8080), host = process.env.HOST || '127.0.0.1';
const password = process.env.ADMIN_PASSWORD || randomBytes(9).toString('base64url'), salt = randomBytes(16), hash = scryptSync(password, salt, 32);

// Хранилище: один файл, доступный только владельцу. Запись через временный файл, чтобы сбой не испортил список
mkdirSync(box, { recursive: true, mode: 0o700 });
const db = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { next: 1, items: [] };
const save = () => { writeFileSync(file + '.tmp', JSON.stringify(db, null, 1), { mode: 0o600 }); renameSync(file + '.tmp', file); };

const LOANS = { cash: [20000, 200000, 3, 24], secured: [100000, 5000000, 6, 60], home: [300000, 10000000, 60, 84], biz: [100000, 10000000, 6, 60] };
const REGIONS = ['Бишкек', 'Ош', 'Чуйская область', 'Таласская область', 'Иссык-Кульская область', 'Нарынская область', 'Джалал-Абадская область', 'Ошская область', 'Баткенская область'];
const text = (v, min, max) => typeof v === 'string' && (v = v.trim().replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')).length >= min && v.length <= max ? v : null;
const phone = v => { const d = String(v ?? '').replace(/\D/g, ''); return /^996\d{9}$/.test(d) ? '+' + d : /^0\d{9}$/.test(d) ? '+996' + d.slice(1) : null; };
const adult = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); if (!m) return false; const d = new Date(s + 'T00:00:00Z'); if (isNaN(d) || d.toISOString().slice(0, 10) !== s) return false; const now = new Date(Date.now() + 6 * 36e5), a = now.getUTCFullYear() - m[1] - (now.toISOString().slice(5, 10) < s.slice(5) ? 1 : 0); return a >= 18 && a <= 110; };
const CHECK = {
  apply(b) {
    const l = Object.hasOwn(LOANS, b.loan) ? LOANS[b.loan] : null, name = text(b.name, 3, 120), tel = phone(b.phone);
    if (!l || !Number.isInteger(b.sum) || b.sum < l[0] || b.sum > l[1] || !Number.isInteger(b.term) || b.term < l[2] || b.term > l[3]) return null;
    if (!name || name.split(/\s+/).length < 2 || !tel || !adult(b.born) || !REGIONS.includes(b.region) || b.agree !== true) return null;
    return { loan: b.loan, sum: b.sum, term: b.term, name, born: b.born, contact: tel, region: b.region, agreed: new Date().toISOString() };
  },
  feedback(b) {
    const message = text(b.message, 10, 4000), name = text(b.name, 3, 120), mail = text(b.contact, 5, 120), contact = mail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail) ? mail : phone(b.contact);
    return message && name && name.split(/\s+/).length > 1 && contact && ['complaint', 'idea', 'thanks'].includes(b.type) ? { type: b.type, message, name, contact } : null;
  }
};

// Не больше limit попыток с одного адреса за 10 минут
const hits = new Map();
const over = (key, limit) => { const now = Date.now(), a = (hits.get(key) || []).filter(t => now - t < 6e5); a.push(now); hits.set(key, a); if (hits.size > 5000) for (const [k, v] of hits) if (now - v.at(-1) > 6e5) hits.delete(k); return a.length > limit; };
const sessions = new Map(), HOURS8 = 288e5;
const session = q => { const t = /(?:^|;\s*)sid=([\w-]+)/.exec(q.headers.cookie || '')?.[1], end = sessions.get(t); if (!end || end < Date.now()) { sessions.delete(t); return null; } return t; };
const own = q => { try { return new URL(q.headers.origin).host === q.headers.host; } catch { return false; } };
const body = (q, max = 20000) => new Promise((ok, no) => { let s = 0; const a = []; q.on('data', c => { s += c.length; if (s > max) { no(Object.assign(new Error('large'), { code: 413 })); q.pause(); } else a.push(c); }); q.on('end', () => { try { const v = JSON.parse(Buffer.concat(a).toString('utf8')); v && typeof v === 'object' && !Array.isArray(v) ? ok(v) : no(Object.assign(new Error('json'), { code: 400 })); } catch { no(Object.assign(new Error('json'), { code: 400 })); } }); q.on('error', no); });

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };
const SAFE = { 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'same-origin' };
const send = (r, code, v, h = {}) => { r.writeHead(code, { ...SAFE, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h }); r.end(v === undefined ? '' : JSON.stringify(v)); };
// Значения, которые Excel принял бы за формулу, начинаем с апострофа
const cell = v => `"${String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;

async function api(q, r, path) {
  const ip = q.socket.remoteAddress, kind = path === '/api/apply' ? 'apply' : path === '/api/feedback' ? 'feedback' : null;
  if (kind) {
    if (q.method !== 'POST') return send(r, 405, { error: 'method' });
    if (!own(q) || !/^application\/json/.test(q.headers['content-type'] || '')) return send(r, 403, { error: 'origin' });
    if (over('form' + ip, 10)) return send(r, 429, { error: 'limit' });
    const b = await body(q);
    if (b.website) return send(r, 200, { id: db.next }); // скрытое поле заполняют только роботы: не сохраняем
    const data = CHECK[kind](b); if (!data) return send(r, 422, { error: 'fields' });
    const id = db.next++; db.items.push({ id, kind, at: new Date().toISOString(), status: 'new', lang: ['ru', 'ky', 'en'].includes(b.lang) ? b.lang : 'ru', ...data }); save();
    return send(r, 201, { id });
  }
  if (path === '/api/login' && q.method === 'POST') {
    if (!own(q)) return send(r, 403, { error: 'origin' });
    if (over('login' + ip, 8)) return send(r, 429, { error: 'limit' });
    const b = await body(q, 1000);
    if (!timingSafeEqual(scryptSync(String(b.password ?? '').slice(0, 200), salt, 32), hash)) return send(r, 401, { error: 'password' });
    const t = randomBytes(24).toString('base64url'); sessions.set(t, Date.now() + HOURS8);
    return send(r, 200, { ok: true }, { 'set-cookie': `sid=${t}; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800` });
  }
  const s = session(q); if (!s) return send(r, 401, { error: 'login' });
  if (q.method !== 'GET' && !own(q)) return send(r, 403, { error: 'origin' });
  if (path === '/api/logout' && q.method === 'POST') { sessions.delete(s); return send(r, 200, { ok: true }, { 'set-cookie': 'sid=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0' }); }
  if (path === '/api/items' && q.method === 'GET') return send(r, 200, [...db.items].reverse());
  if (path === '/api/items.csv' && q.method === 'GET') {
    const cols = ['id', 'kind', 'at', 'status', 'name', 'contact', 'loan', 'sum', 'term', 'born', 'region', 'type', 'message', 'lang'];
    r.writeHead(200, { ...SAFE, 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store', 'content-disposition': 'attachment; filename="tolubay-inbox.csv"' });
    return r.end('\ufeff' + [cols, ...db.items.map(x => cols.map(c => x[c]))].map(a => a.map(cell).join(';')).join('\r\n'));
  }
  const m = /^\/api\/items\/(\d+)$/.exec(path), i = m ? db.items.findIndex(x => x.id === +m[1]) : -1;
  if (i < 0) return send(r, 404, { error: 'none' });
  if (q.method === 'PATCH') { const b = await body(q, 1000); if (!['new', 'work', 'done'].includes(b.status)) return send(r, 422, { error: 'status' }); db.items[i].status = b.status; save(); return send(r, 200, db.items[i]); }
  if (q.method === 'DELETE') { db.items.splice(i, 1); save(); return send(r, 200, { ok: true }); }
  send(r, 405, { error: 'method' });
}

function page(q, r, path) {
  if (!['GET', 'HEAD'].includes(q.method)) return send(r, 405, { error: 'method' });
  let f = /^\/admin(\/|\/index\.html)?$/.test(path) ? join(dir, 'admin.html') : normalize(join(root, path)), code = 200;
  if (path === '/admin') { r.writeHead(301, { location: '/admin/' }); return r.end(); }
  if (!f.startsWith(root + sep) && f !== root && f !== join(dir, 'admin.html')) f = '';
  if (f && existsSync(f) && statSync(f).isDirectory()) { if (!path.endsWith('/')) { r.writeHead(301, { location: path.replace(/^\/+/, '/') + '/' }); return r.end(); } f = join(f, 'index.html'); }
  if (!f || !existsSync(f)) { f = join(root, '404.html'); code = 404; }
  const adm = f.endsWith('admin.html');
  r.writeHead(code, { ...SAFE, 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache', ...(adm && { 'cache-control': 'no-store', 'x-robots-tag': 'noindex', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; base-uri 'none'" }) });
  r.end(q.method === 'HEAD' ? '' : readFileSync(f));
}

createServer(async (q, r) => {
  try {
    const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (path.includes('\0')) return send(r, 400, { error: 'path' });
    await (path.startsWith('/api/') ? api(q, r, path) : page(q, r, path));
  } catch (e) { if (!r.headersSent) send(r, e.code === 413 ? 413 : e.code === 400 || e instanceof URIError || e.code === 'ERR_INVALID_URL' ? 400 : 500, { error: 'request' }, { connection: 'close' }); else r.end(); if (![400, 413, 'ERR_INVALID_URL'].includes(e.code) && !(e instanceof URIError)) console.error(e); }
}).listen(port, host, function () {
  const a = `http://${host === '127.0.0.1' ? 'localhost' : host}:${this.address().port}`;
  console.log(`Сайт:   ${a}/\nЗаявки: ${a}/admin/\n${process.env.ADMIN_PASSWORD ? 'Пароль: из ADMIN_PASSWORD' : 'Пароль: ' + password}`);
});
