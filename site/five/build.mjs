// Собирает варианты в docs/1 … docs/12 и сборный в docs/v2: node site/five/build.mjs [номер]
// Поверх прежних файлов, без очистки папки: node site/five/build.mjs 13 --keep
// С диска, без сервера: node site/five/build.mjs --file 3,5,6,12 <папка>
import { readFileSync as read, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const dir = dirname(fileURLToPath(import.meta.url)), up1 = join(dir, '..'), keep = process.argv.includes('--keep'), file = process.argv[2] === '--file', arg = process.argv[file ? 3 : 2], docs = file ? process.argv[4] : join(dir, '..', '..', 'docs'), only = arg ? arg.split(',').map(Number) : Array.from({ length: 13 }, (_, i) => i + 1);
const DATAJS = ['data.js', 'content.js', 'en.js'], CORE = ['year.js', 'core.js', 'chart.js', 'widgets.js', 'pages.js'], LANG = ['ru', 'ky', 'en'], missing = new Set(), ix = process.argv[2] === '--file' ? 'index.html' : '';
const LIBS = { 1: ['cur.js'], 2: ['uzor.js'], 6: ['flaps.js'], 7: ['nota.js'], 10: ['mosaic.js'], 12: ['dots.js'], 13: ['uzor.js', 'nota.js', 'bill.js', 'cur.js', 'kursy.js', 'full.js', 'fullp.js'] }, FONTS = JSON.parse(read(join(dir, 'fonts.json'), 'utf8'));
mkdirSync(join(docs, 'v'), { recursive: true });
for (const f of DATAJS) cpSync(join(up1, f), join(docs, 'v', f));
for (const f of [...CORE, 'base.css']) cpSync(join(dir, f), join(docs, 'v', f));
if (!arg) rmSync(join(docs, 'v', 'img'), { recursive: true, force: true }); cpSync(join(dir, 'img'), join(docs, 'v', 'img'), { recursive: true });
const esc = s => s.replace(/<[^>]+>/g, '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
for (const v of only) {
  if (!existsSync(join(dir, `t${v}.js`))) continue;
  const ctx = vm.createContext({ STATIC: { lang: 'ru', key: 'home', up: '', v, ...(file && { file: 1, only }) }, URLSearchParams, URL, console: { warn: (_, s) => missing.add(s), log: console.log } });
  vm.runInContext([...DATAJS.map(f => read(join(up1, f), 'utf8')), ...CORE.map(f => read(join(dir, f), 'utf8')), ...(LIBS[v] || []).map(f => read(join(dir, f), 'utf8')), read(join(dir, `t${v}.js`), 'utf8')].join('\n;'), ctx);
  const TB = vm.runInContext('TB', ctx), extra = TB.theme.files || [], st = JSON.stringify(Object.fromEntries(Object.entries(TB.M).map(([k, m]) => [k, m.s])));
  for (const f of [`t${v}.js`, ...(LIBS[v] || []), ...extra]) cpSync(join(dir, f), join(docs, 'v', f));
  writeFileSync(join(docs, 'v', `t${v}.css`), FONTS[v] + '\n' + read(join(dir, `t${v}.css`), 'utf8'));
  const out = join(docs, TB.DIR(v)); if (!keep) rmSync(out, { recursive: true, force: true });
  const write = (p, s) => { mkdirSync(dirname(join(out, p)), { recursive: true }); writeFileSync(join(out, p), s); };
  let k = 0;
  for (const lang of LANG) for (const key of Object.keys(TB.pages)) {
    const p = TB.path(key).replace('index.html', ''), up = '../'.repeat(p.split('/').length); Object.assign(ctx.STATIC, { lang, key, up });
    for (const [n, s] of Object.entries(JSON.parse(st))) Object.assign(TB.M[n].s, s); TB.reset(); TB.preset(key);
    const main = TB.main(key), h = TB.theme.header(key), f = TB.theme.footer(key);
    write(`${lang}/${p}index.html`, `<!DOCTYPE html>
<html lang="${lang}" class="var${v}" data-key="${key.startsWith('novost-') ? 'novost' : key}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(TB.title(key))}</title>
<meta name="description" content="${esc(TB.desc(key))}">
<link rel="icon" href="${up}../v/img/emblem.png">
${(file ? [] : TB.theme.preload || []).map(x => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${up}../v/img/${x}">`).join('\n')}
<link rel="stylesheet" href="${up}../v/base.css">
<link rel="stylesheet" href="${up}../v/t${v}.css">
</head>
<body>
<a class="skip" href="#main">${TB.L('К содержанию', 'Мазмунга өтүү')}</a>
${TB.strip()}
<header class="hdr">${h}</header>
<main id="main" tabindex="-1">${main}</main>
<footer class="ftr">${f}</footer>
<dialog id="search" aria-label="${TB.L('Поиск и расчёты', 'Издөө жана эсептөө', 'Search and calculate')}"></dialog>
<script>var STATIC=${JSON.stringify({ key, lang, up, v, ...(file && { file: 1, only }) })};</script>
${[...DATAJS, ...CORE, ...(LIBS[v] || []), `t${v}.js`].map(x => `<script src="${up}../v/${x}"></script>`).join('\n')}
<script>TB.boot()</script>
</body>
</html>
`); k++; }
  write('index.html', `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>${esc(TB.title('home'))}</title><script>var l;try{l=localStorage.getItem('lang')}catch(e){}location.replace((/^(ru|ky|en)$/.test(l)?l:'ru')+'/${ix}')</script><noscript><meta http-equiv="refresh" content="0;url=ru/${ix}"></noscript></head><body><a href="ru/${ix}">Русский</a> <a href="ky/${ix}">Кыргызча</a> <a href="en/${ix}">English</a></body></html>`);
  // Старый адрес сборного варианта ведёт на сохранённую первую версию
  if (v === 13 && !file) { const old = join(docs, '13'); if (!keep) rmSync(old, { recursive: true, force: true }); for (const p of ['', ...LANG.flatMap(l => { Object.assign(ctx.STATIC, { lang: l }); return Object.keys(TB.pages).filter(q => !TB.fresh?.includes(q)).map(q => `${l}/${TB.path(q)}`); })]) { const to = `${'../'.repeat(p.split('/').length)}v1/${p}`; mkdirSync(join(old, p), { recursive: true }); writeFileSync(join(old, p, 'index.html'), `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Толубай Банк, версия 1</title><meta http-equiv="refresh" content="0;url=${to}"><script>location.replace('${to}'+location.search+location.hash)</script></head><body><a href="${to}">Версия 1</a></body></html>`); } }
  console.log(`Вариант ${v}: ${k} страниц`);
}
if (missing.size) console.log('Нет английского перевода:', [...missing]);
