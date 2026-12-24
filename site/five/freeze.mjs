// Замораживает собранный вариант как отдельную версию: node site/five/freeze.mjs <папка в docs> <имя версии>
// Копия хранит свои скрипты, стили и картинки, поэтому дальнейшие правки в site/five её не меняют
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const [, , from, name] = process.argv, dir = dirname(fileURLToPath(import.meta.url)), docs = join(dir, '..', '..', 'docs'), out = join(dir, '..', 'versions', name);
if (existsSync(out)) { console.error(`Версия ${name} уже сохранена, не перезаписываю`); process.exit(1); }
mkdirSync(join(out, 'v', 'img', 'f'), { recursive: true });
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]), own = s => s.replaceAll('../v/', 'v/');
const pages = walk(join(docs, from)), need = new Set(['img/emblem.png', 'img/ornament.svg', 'img/e-gory.webp', 'qr.js']);
for (const f of readdirSync(join(docs, 'v', 'img'))) if (f.startsWith('o-')) need.add('img/' + f);
for (const f of pages) { const s = readFileSync(f, 'utf8'), to = join(out, f.slice(join(docs, from).length)); for (const m of s.matchAll(/\.\.\/v\/([\w./-]+)/g)) need.add(m[1]); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, own(s)); }
for (const f of [...need].filter(x => x.endsWith('.css'))) for (const m of readFileSync(join(docs, 'v', f), 'utf8').matchAll(/url\((img\/[^)]+)\)/g)) need.add(m[1]);
for (const f of need) { const a = join(docs, 'v', f), b = join(out, 'v', f); if (/\.(js|css)$/.test(f)) writeFileSync(b, own(readFileSync(a, 'utf8'))); else cpSync(a, b); }
console.log(`Версия ${name}: ${pages.length} страниц, ${need.size} файлов`);
