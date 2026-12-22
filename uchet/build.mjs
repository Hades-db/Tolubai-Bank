// Собирает прототип в один файл preview.html: открывается двойным щелчком, интернет не нужен
import { readFileSync as read, writeFileSync } from 'node:fs';
const at = f => new URL(f, import.meta.url);
const text = f => read(at(f), 'utf8');
const css = text('style.css').replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${read(at(f)).toString('base64')})`);
const html = text('index.html')
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${text(f)}</script>`);
writeFileSync(at('preview.html'), html);
console.log(`uchet/preview.html, ${Math.round(html.length / 1024)} КБ`);
