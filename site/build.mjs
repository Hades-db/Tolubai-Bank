// Собирает сайт с отдельным адресом для каждого раздела и языка: node site/build.mjs
// Для запуска на домене банка, с разрешением поисковикам: node site/build.mjs --release https://www.tolubaybank.kg
import { readFileSync as read, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const dir = dirname(fileURLToPath(import.meta.url)), has = f => process.argv.includes(f);
// Основной стиль белый, папка dist. --style-a: запасной стиль с горами, папка dist-a. --brand: новый бренд «Толу», папка dist-brand. --forms: формы отправляют данные в server.mjs
const brand = has('--brand'), styleB = !has('--style-a'), forms = has('--forms'), name = brand ? 'dist-brand' : styleB ? 'dist' : 'dist-a', out = join(dir, name);
const at = process.argv.indexOf('--release'), base = at > 0 ? new URL(process.argv[at + 1]).href.replace(/\/$/, '') : null;
const LANGS = ['ru', 'ky', 'en'], scripts = ['data.js', 'content.js', 'en.js', 'app.js'];
const missing = new Set(), ctx = vm.createContext({ THEME: brand ? 'c' : styleB ? 'b' : undefined, STATIC: { api: forms ? 'api/' : undefined }, URLSearchParams, console: { warn: (_, s) => missing.add(s) } });
vm.runInContext(scripts.map(f => read(join(dir, f), 'utf8')).join('\n'), ctx);
const R = ctx.RENDER, esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
cpSync(join(dir, 'assets'), join(out, 'assets'), { recursive: true, filter: f => !/(old|new|start)-\w+\.jpg$/.test(f) });
for (const f of ['styles.css', 'style-b.css', 'brand.css', ...scripts]) cpSync(join(dir, f), join(out, f));

const write = (p, s) => { mkdirSync(dirname(join(out, p)), { recursive: true }); writeFileSync(join(out, p), s); };
const robots = base ? '' : '<meta name="robots" content="noindex, nofollow">\n';
const alternates = path => base ? LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${base}/${l}/${path}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${base}/ru/${path}">\n` : '';
const urls = [];
for (const lang of LANGS) for (const key of R.keys) {
  const path = R.path(key), up = '../'.repeat(1 + path.split('/').length - 1), p = R.page(key, lang, up);
  const faq = base && p.faq ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }).replace(/</g, '\\u003c')}</script>\n` : '';
  urls.push(`${lang}/${path}`);
  write(`${lang}/${path}index.html`, `<!DOCTYPE html>
<html lang="${lang}"${brand ? ' class="tb tc"' : styleB ? ' class="tb"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
${robots}${base ? `<link rel="canonical" href="${base}/${lang}/${path}">\n` : ''}${alternates(path)}<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<link rel="icon" href="${up}assets/${brand ? 'tolu-icon.svg' : 'emblem.png'}">
<link rel="stylesheet" href="${up}styles.css">
${styleB ? `<link rel="stylesheet" href="${up}style-b.css">\n` : ''}${brand ? `<link rel="stylesheet" href="${up}brand.css">\n` : ''}${faq}</head>
<body>
<a class="skip" href="#main" id="skip">${p.skip}</a>
<p class="concept" id="concept">${p.concept}</p>
<header id="header">${p.header}</header>
<main id="main" tabindex="-1">${p.main}</main>
<footer id="footer">${p.footer}</footer>
<dialog id="search"></dialog>
<script>${styleB ? `var THEME = '${brand ? 'c' : 'b'}'; ` : ''}var STATIC = ${JSON.stringify({ key, lang, up, ...(forms && { api: 'api/' }) })};</script>
${scripts.map(f => `<script src="${up}${f}"></script>`).join('\n')}
</body>
</html>
`);
}
// Корень ведёт на язык, который человек выбрал в прошлый раз
write('index.html', `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Толубай Банк, концепт сайта</title>${robots}<script>var l;try{l=localStorage.getItem('lang')}catch(e){}location.replace((/^(ru|ky|en)$/.test(l)?l:'ru')+'/')</script><noscript><meta http-equiv="refresh" content="0;url=ru/"></noscript></head><body><a href="ru/">Русский</a> <a href="ky/">Кыргызча</a> <a href="en/">English</a></body></html>`);
const nf = { ru: ['Такой страницы нет', 'На главную'], ky: ['Мындай барак жок', 'Башкы бетке'], en: ['Page not found', 'Home'] };
write('404.html', `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Страница не найдена | Толубай Банк, концепт сайта</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:28px;padding:24px;background:#1b5cab;color:#fff;font:18px/1.5 system-ui,sans-serif}h1{font-size:32px;line-height:1.15;margin:0}a{color:#fff}</style></head><body>${LANGS.map(l => `<div lang="${l}"><h1>${nf[l][0]}</h1><a href="/${l}/">${nf[l][1]}</a></div>`).join('')}</body></html>`);
if (base) {
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${base}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
}
if (missing.size) console.log('Нет английского перевода:', [...missing]);
console.log(`Страниц: ${urls.length}, папка site/${name}, ${base ? 'для запуска на ' + base : 'концепт, закрыт от поисковиков'}`);
