// 1. Ставит в index.html метки ?v= у стилей и скриптов, чтобы после правок браузер не брал старые файлы из кеша
// 2. Собирает макет в один файл preview.html: открывается двойным щелчком, интернет не нужен
import { readFileSync as read, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const at = f => new URL(f, import.meta.url);
const text = f => read(at(f), 'utf8');
const mark = f => createHash('sha256').update(read(at(f))).digest('hex').slice(0, 8);

const page = text('index.html').replace(/(href|src)="([\w.-]+\.(?:css|js))(?:\?v=\w+)?"/g, (_, a, f) => `${a}="${f}?v=${mark(f)}"`);
writeFileSync(at('index.html'), page);

const css = text('style.css').replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${read(at(f)).toString('base64')})`);
const html = page
  .replace(/<link rel="stylesheet" href="style\.css[^"]*">/, () => `<style>\n${css}</style>`)
  .replace(/<script src="([\w.-]+)\?v=\w+"><\/script>/g, (_, f) => `<script>\n${text(f)}</script>`);
writeFileSync(at('preview.html'), html);
console.log(`uchet/preview.html, ${Math.round(html.length / 1024)} КБ`);
