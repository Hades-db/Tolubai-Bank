// Готовит папку docs для GitHub Pages: node site/pages.mjs
// 1…12: варианты, v2: текущая версия сборного (исходники в site/five), v1: сохранённая версия (site/versions), arhiv: архивы для работы без сети, b: прежний белый стиль, a: запасной с горами, pokaz: сравнение для банка
import { execFileSync } from 'node:child_process';
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url)), docs = join(dir, '..', 'docs');
rmSync(docs, { recursive: true, force: true }); mkdirSync(join(docs, 'pokaz'), { recursive: true });
for (const [to, from, flags] of [['b', 'dist', []], ['a', 'dist-a', ['--style-a']]]) {
  execFileSync(process.execPath, [join(dir, 'build.mjs'), ...flags], { stdio: 'inherit' });
  cpSync(join(dir, from), join(docs, to), { recursive: true });
  rmSync(join(docs, to, '404.html'));
}
cpSync(join(dir, 'assets'), join(docs, 'assets'), { recursive: true });
for (const f of ['styles.css', 'style-b.css', 'pokaz.css']) cpSync(join(dir, f), join(docs, f));
cpSync(join(dir, 'start.html'), join(docs, 'index.html'));
writeFileSync(join(docs, 'pokaz', 'index.html'), readFileSync(join(dir, 'pokaz.html'), 'utf8').replace(/(href|src)="(assets\/|styles\.css|style-b\.css|pokaz\.css)/g, '$1="../$2'));
writeFileSync(join(docs, '.nojekyll'), '');
// Страница 404 открывается по любому адресу, поэтому сама находит корень сайта: /имя-репозитория/
writeFileSync(join(docs, '404.html'), `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Страница не найдена</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:16px;padding:24px;background:#1b5cab;color:#fff;font:18px/1.5 system-ui,sans-serif}h1{font-size:34px;line-height:1.15;margin:0}a{color:#fff}</style></head><body><h1>Такой страницы нет</h1><a id="h" href="/">К началу</a><script>if(/\\.github\\.io$/.test(location.hostname))document.getElementById('h').href='/'+location.pathname.split('/')[1]+'/'</script></body></html>`);
execFileSync(process.execPath, [join(dir, 'five', 'build.mjs')], { stdio: 'inherit' });
cpSync(join(dir, 'versions'), docs, { recursive: true });
for (const x of ['3,5,6,12', 'v1']) execFileSync(process.execPath, [join(dir, 'five', 'pack.mjs'), x], { stdio: 'inherit' });
console.log('Готово: папка docs');
