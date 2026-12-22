// Собирает варианты в docs/1 … docs/12: node site/five/build.mjs [номер]
import { readFileSync as read, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const dir = dirname(fileURLToPath(import.meta.url)), up1 = join(dir, '..'), docs = join(dir, '..', '..', 'docs'), only = process.argv[2] ? [+process.argv[2]] : Array.from({ length: 12 }, (_, i) => i + 1);
const DATAJS = ['data.js', 'content.js', 'en.js'], CORE = ['year.js', 'core.js', 'chart.js', 'widgets.js', 'pages.js'], LANG = ['ru', 'ky', 'en'], missing = new Set();
const LIBS = { 2: ['uzor.js'], 6: ['flaps.js'], 7: ['nota.js'], 10: ['mosaic.js'], 12: ['dots.js'] }, FONTS = JSON.parse(read(join(dir, 'fonts.json'), 'utf8'));
mkdirSync(join(docs, 'v'), { recursive: true });
for (const f of DATAJS) cpSync(join(up1, f), join(docs, 'v', f));
for (const f of [...CORE, 'base.css']) cpSync(join(dir, f), join(docs, 'v', f));
if (!process.argv[2]) rmSync(join(docs, 'v', 'img'), { recursive: true, force: true }); cpSync(join(dir, 'img'), join(docs, 'v', 'img'), { recursive: true });
const esc = s => s.replace(/<[^>]+>/g, '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
for (const v of only) {
  if (!existsSync(join(dir, `t${v}.js`))) continue;
  const ctx = vm.createContext({ STATIC: { lang: 'ru', key: 'home', up: '', v }, URLSearchParams, URL, console: { warn: (_, s) => missing.add(s), log: console.log } });
  vm.runInContext([...DATAJS.map(f => read(join(up1, f), 'utf8')), ...CORE.map(f => read(join(dir, f), 'utf8')), ...(LIBS[v] || []).map(f => read(join(dir, f), 'utf8')), read(join(dir, `t${v}.js`), 'utf8')].join('\n;'), ctx);
  const TB = vm.runInContext('TB', ctx), extra = TB.theme.files || [], st = JSON.stringify(Object.fromEntries(Object.entries(TB.M).map(([k, m]) => [k, m.s])));
  for (const f of [`t${v}.js`, ...(LIBS[v] || []), ...extra]) cpSync(join(dir, f), join(docs, 'v', f));
  writeFileSync(join(docs, 'v', `t${v}.css`), FONTS[v] + '\n' + read(join(dir, `t${v}.css`), 'utf8'));
  const out = join(docs, String(v)); rmSync(out, { recursive: true, force: true });
  const write = (p, s) => { mkdirSync(dirname(join(out, p)), { recursive: true }); writeFileSync(join(out, p), s); };
  let k = 0;
  for (const lang of LANG) for (const key of Object.keys(TB.pages)) {
    const p = TB.path(key), up = '../'.repeat(p.split('/').length); Object.assign(ctx.STATIC, { lang, key, up });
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
${(TB.theme.preload || []).map(x => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${up}../v/img/${x}">`).join('\n')}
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
<script>var STATIC=${JSON.stringify({ key, lang, up, v })};</script>
${[...DATAJS, ...CORE, ...(LIBS[v] || []), `t${v}.js`].map(x => `<script src="${up}../v/${x}"></script>`).join('\n')}
<script>TB.boot()</script>
</body>
</html>
`); k++; }
  write('index.html', `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>${esc(TB.title('home'))}</title><script>var l;try{l=localStorage.getItem('lang')}catch(e){}location.replace((/^(ru|ky|en)$/.test(l)?l:'ru')+'/')</script><noscript><meta http-equiv="refresh" content="0;url=ru/"></noscript></head><body><a href="ru/">Русский</a> <a href="ky/">Кыргызча</a> <a href="en/">English</a></body></html>`);
  console.log(`Вариант ${v}: ${k} страниц`);
}
if (missing.size) console.log('Нет английского перевода:', [...missing]);
