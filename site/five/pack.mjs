// Отложенные варианты одним файлом: node site/five/pack.mjs 3,5,6,12
// Сохранённая версия сборного: node site/five/pack.mjs v1
// Архив открывается с диска двойным щелчком по START.html, интернет не нужен
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
const dir = dirname(fileURLToPath(import.meta.url)), site = join(dir, '..'), ver = /^v\d+$/.test(process.argv[2] || '') && process.argv[2], list = ver ? [] : (process.argv[2] || '3,5,6,12').split(',').map(Number), root = mkdtempSync(join(tmpdir(), 'pack-')), name = ver ? `tolubay-versiya-${ver.slice(1)}` : `tolubay-varianty-${list.join('-')}`, out = join(root, name);
mkdirSync(out);
if (ver) packVersion(); else packList();
const zip = join(site, '..', 'docs', 'arhiv', `${name}.zip`); mkdirSync(dirname(zip), { recursive: true }); rmSync(zip, { force: true });
execFileSync('zip', ['-qr9', zip, name], { cwd: root }); rmSync(root, { recursive: true, force: true }); console.log('Готово:', zip);

function packList() {
execFileSync(process.execPath, [join(dir, 'build.mjs'), '--file', list.join(','), out], { stdio: 'inherit' });
// Картинки и шрифты остальных вариантов в архив не нужны
const PRE = { 3: ['h-', 'hero-', 'tall-'], 5: ['e-'], 6: [], 12: [] }, keep = ['emblem', 'ornament', ...list.flatMap(v => PRE[v] || [''])], im = join(out, 'v', 'img');
for (const f of readdirSync(im)) if (f !== 'f' && (!keep.some(k => f.startsWith(k)) || f.startsWith('h-c-') && !list.includes(11))) rmSync(join(im, f));
const css = list.map(v => readFileSync(join(out, 'v', `t${v}.css`), 'utf8')).join(''); for (const f of readdirSync(join(im, 'f'))) if (!css.includes(f) && !f.startsWith('onest-')) rmSync(join(im, 'f', f));
// Стартовая страница: те же карточки, что на сайте
const src = readFileSync(join(site, 'start.html'), 'utf8'), cards = list.map(v => src.match(new RegExp(`<a class="v" href="${v}/"[\\s\\S]*?</a>`))[0].replace(`href="${v}/"`, `href="${v}/index.html"`)).join('');
mkdirSync(join(out, 'assets')); for (const f of ['emblem.png', ...list.flatMap(v => [`p${v}.webp`, `m${v}.webp`])]) cpSync(join(site, 'assets', f), join(out, 'assets', f));
writeFileSync(join(out, 'START.html'), src.replace(/<title>.*?<\/title>/, '<title>Отложенные варианты сайта Толубай Банка</title>').replace(/<header>[\s\S]*?<\/header>/, '<header><h1>Отложенные варианты</h1><p>Сайты открываются прямо из этой папки, без интернета. Ссылки на интернет-банкинг, отчёты и карты ведут на внешние сайты.</p></header>').replace(/<main>[\s\S]*?<\/main>/, `<main><section>${cards}</section></main>`).replace(/<a href="(b|pokaz)\/">.*?<\/a>/g, ''));
}
// Ссылки на разделы ведут прямо на файлы: без сервера папка сама не откроется
function packVersion() {
cpSync(join(site, 'versions', ver), out, { recursive: true });
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []);
for (const f of walk(out)) writeFileSync(f, readFileSync(f, 'utf8').replace(/<nav aria-label="(Версия сайта|Сайттын версиясы|Site version)">.*?<\/nav>/, '').replace(/<link rel="preload".*?>\n?/g, '').replace(/href="((?:\.\.\/)+(?:[\w-]+\/)*)(\?[^"]*)?(#[^"]*)?"/g, 'href="$1index.html$2$3"').replace('var STATIC={', 'var STATIC={"file":1,').replace("+'/')</script>", "+'/index.html')</script>").replace(/(url=|href=")(ru|ky|en)\/"/g, '$1$2/index.html"'));
writeFileSync(join(out, 'START.html'), '<!DOCTYPE html><meta charset="utf-8"><title>Толубай Банк, версия 1</title><meta http-equiv="refresh" content="0;url=ru/index.html"><a href="ru/index.html">Открыть сайт</a>');
}
