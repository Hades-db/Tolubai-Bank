// Курсы валют для версии 2 с открытой страницы tolubaybank.kg: node site/kursy.mjs [сохранённая страница.html]
// Запускается по расписанию из .github/workflows/kursy.yml. Пишет site/five/kursy.js и docs/v/kursy.js.
// Если банк данных не дал, файл не меняется. Если числа выглядят ошибочно, работа падает и сайт остаётся на прежних курсах.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const URL_ = 'https://tolubaybank.kg/index.php?option=com_nbrates&view=default&Itemid=131&lang=ru', C = ['USD', 'EUR', 'RUB', 'KZT'];
const dir = dirname(fileURLToPath(import.meta.url)), OUT = [join(dir, 'five', 'kursy.js'), join(dir, '..', 'docs', 'v', 'kursy.js')];
const MON = 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' ');
const today = new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10), next = d => new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10);

// Разбор страницы: в каждой таблице может быть несколько строк времени, берём последнюю
export function parse(html) {
  const s = html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
  const d = s.match(/Валютные курсы на (\d{1,2}) ([а-яё]+) (\d{4})/i), m = d && MON.indexOf(d[2].toLowerCase());
  if (!d || m < 0) throw new Error('На странице нет даты курсов: банк мог поменять вёрстку');
  const from = d.index + d[0].length, at = t => { const i = s.indexOf(t, from); if (i < 0) throw new Error(`Нет раздела «${t}»`); return i; };
  const [a, b, c] = ['Наличные курсы', 'Безналичные курсы', 'Курсы НБКР'].map(at), part = [s.slice(a, b), s.slice(b, c), s.slice(c, c + 700)];
  const iso = `${d[3]}-${String(m + 1).padStart(2, '0')}-${d[1].padStart(2, '0')}`;
  const block = p => { const t = [...p.matchAll(/(?:^| )(\d\d:\d\d) /g)].map(x => [x[1], x.index]); if (!t.length) return null; const i = t.reduce((q, x, k) => x[0] >= t[q][0] ? k : q, 0); return [t[i][0], p.slice(t[i][1], t[i + 1]?.[1])]; };
  const read = (p, k) => Object.fromEntries(C.map(cur => { const x = p.match(new RegExp(`${cur}((?: \\d+[.,]\\d+){${k}})`)); if (!x) throw new Error(`Нет курса ${cur}`); return [cur, x[1].trim().split(' ').map(v => +v.replace(',', '.'))]; }));
  const B = part.map(block); if (B.some(x => !x)) return { iso, empty: true };
  const nb = read(B[2][1], 1); return { iso, time: B[0][0], cash: read(B[0][1], 2), card: read(B[1][1], 2), nb: Object.fromEntries(C.map(x => [x, nb[x][0]])) };
}

// Похоже ли на правду: покупка не дороже продажи, за день курс не прыгает на треть
export function check(r, prev) {
  if (r.iso > today) throw new Error(`Дата из будущего: ${r.iso}`);
  if (prev && r.iso < prev.iso) throw new Error(`Дата ${r.iso} раньше сохранённой ${prev.iso}`);
  for (const k of ['cash', 'card']) for (const c of C) {
    const [b, s] = r[k][c], p = prev?.[k]?.[c], t = `${k} ${c}: ${b} / ${s}`;
    if (!(b > 0 && s >= b && s < b * 2.5)) throw new Error('Странный курс ' + t);
    if (p && (Math.abs(b / p[0] - 1) > .35 || Math.abs(s / p[1] - 1) > .35)) throw new Error(`Слишком резкое изменение ${t}, было ${p.join(' / ')}`);
    if (Math.abs(r.nb[c] / ((b + s) / 2) - 1) > .5) throw new Error(`Курс НБКР далеко от банковского ${t}, НБКР ${r.nb[c]}`);
  }
}

const rowOf = r => [r.iso, C.map(c => r.cash[c]), C.map(c => r.card[c]), C.map(c => r.nb[c])], same = (a, b) => a && b && JSON.stringify(a.slice(1)) === JSON.stringify(b.slice(1));
const load = (f, name) => existsSync(f) ? vm.runInNewContext(`var DATA = {};${readFileSync(f, 'utf8')};${name}`) : null;

// В days попадают только дни, когда что-то поменялось. Строка из одной даты значит, что с этого дня данных нет
export function merge(prev, r, base) {
  const days = (prev?.days || []).filter(x => x[0] < r.iso), was = prev?.iso || base.end, row = rowOf(r);
  if (next(was) < r.iso) days.push([next(was)]);
  if (!same(days.at(-1) || base.last, row)) days.push(row);
  return { ...r, days };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = process.argv[2] ? readFileSync(process.argv[2], 'utf8') : execFileSync('curl', ['-sSL', '--fail', '-m', '45', '--retry', '4', '--retry-delay', '15', '--retry-all-errors', URL_], { encoding: 'utf8', maxBuffer: 2e7 });
  const prev = load(OUT[0], 'KURSY'), D = load(join(dir, 'five', 'days.js'), 'DATA'), r = parse(html);
  if (r.empty) { console.log(`${r.iso}: банк пока не дал курсов, оставляем прежние`); process.exit(0); }
  check(r, prev); const x = merge(prev, r, { end: D.daysEnd, last: D.days.at(-1) }), { days, ...head } = x;
  const text = `// Создаёт site/kursy.mjs, руками не менять. Источник: открытая страница курсов tolubaybank.kg\nvar KURSY = {\n${Object.entries(head).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')},\n  "days": [${days.map(d => `\n    ${JSON.stringify(d)}`).join(',')}${days.length ? '\n  ' : ''}]\n};\n`;
  for (const f of OUT) writeFileSync(f, text);
  console.log(`${x.iso} ${x.time}: ${C.map(c => `${c} ${x.cash[c].join('/')}`).join(', ')}; записей в архиве ${days.length}`);
}
