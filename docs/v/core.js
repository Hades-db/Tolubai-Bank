// Общий мотор всех вариантов: язык, адреса, модели расчётов и их связь со страницей.
// Вариант (t1.js … t13.js) решает только, как это выглядит. Элементы страницы связаны с моделью атрибутами:
//   data-in="dep.sum"   поле ввода, ползунок или список      data-out="dep.inc"  текст результата
//   data-seg="dep.cur"  ряд кнопок                          data-html="loan.rows"  таблица или список
//   data-if="dep.top"   показать, если значение не пустое    data-chart="fx.year"  график из chart.js
const TB = globalThis.TB = {};
(() => {
const SITE = globalThis.STATIC || (globalThis.STATIC = { lang: 'ru', key: 'home', up: '', v: 1 });
const SSR = typeof document === 'undefined';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };

/* Язык. Английский перевод третьим аргументом или в en.js по русскому тексту */
const LANGS = { ru: ['Рус', 'Русский'], ky: ['Кыр', 'Кыргызча'], en: ['Eng', 'English'] };
const L = (ru, ky, en) => (SITE.lang === 'ru' ? ru : SITE.lang === 'ky' ? ky : en ?? EN[ru] ?? (console.warn('Нет перевода:', ru), ru)).replace(/(\d) (?=\d)/g, '$1\u00a0');
const P = a => L(a[0], a[1], a[2]);
const TR = Object.fromEntries('а a б b в v г g д d е e ё yo ж zh з z и i й y к k л l м m н n о o п p р r с s т t у u ф f х kh ц ts ч ch ш sh щ shch ъ _ ы y ь _ э e ю yu я ya'.split(' ').reduce((r, x, i, a) => i % 2 ? r : [...r, [x, a[i + 1].replace('_', '')]], []));
const A = s => SITE.lang !== 'en' ? s : s.replace('ул. ', '').replace('Аптека', 'Pharmacy').replace('Магазин', 'Shop').replace('Медцентр', 'Clinic').replace('Западный вокзал', 'West bus station').replace(/[а-яё]/gi, c => { const x = TR[c.toLowerCase()]; return c === c.toLowerCase() ? x : x[0].toUpperCase() + x.slice(1); });
const loc = () => SITE.lang === 'en' ? 'en-US' : 'ru-RU', D = s => SITE.lang === 'en' ? String(s).replace(/(\d),(\d)/g, '$1.$2') : String(s);
const n = (v, d = 0) => v.toLocaleString(loc(), { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = v => v.toLocaleString(loc(), { maximumFractionDigits: 2 }) + '%';
const cur = c => c === 'KGS' ? L('сом', 'сом', 'som') : { USD: '$', EUR: '€', RUB: '₽', KZT: '₸', CNY: '¥' }[c];
const money = (v, c = 'KGS', d) => `${n(v, d ?? (['USD', 'EUR', 'CNY'].includes(c) ? 2 : 0))}\u00a0${cur(c)}`;
const plural = (m, a, b, c) => m % 10 === 1 && m % 100 !== 11 ? a : [2, 3, 4].includes(m % 10) && ![12, 13, 14].includes(m % 100) ? b : c;
const mon = m => L(`${m} ${plural(m, 'месяц', 'месяца', 'месяцев')}`, `${m} ай`, `${m} month${m === 1 ? '' : 's'}`).replace(' ', '\u00a0');
const span = m => m < 24 || m % 12 ? mon(m) : L(`${m / 12} ${plural(m / 12, 'год', 'года', 'лет')}`, `${m / 12} жыл`, `${m / 12} years`).replace(' ', '\u00a0');
const digits = s => Number(String(s).replace(/\D/g, '')) || 0;
const dec = s => parseFloat(SITE.lang === 'en' ? String(s).replace(/[\s,]/g, '') : String(s).replace(/\s/g, '').replace(',', '.')) || 0;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const MONTHS = () => L('январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь', 'январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь', 'January February March April May June July August September October November December').split(' ');
const OF = () => L('января февраля марта апреля мая июня июля августа сентября октября ноября декабря', 'январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь', 'January February March April May June July August September October November December').split(' ');
const DAYS = () => L('воскресенье понедельник вторник среда четверг пятница суббота', 'жекшемби дүйшөмбү шейшемби шаршемби бейшемби жума ишемби', 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday').split(' ');

/* Адреса: /вариант/язык/раздел/ */
const path = k => (k === 'home' ? '' : k.startsWith('novost-') ? `novosti/${k.slice(7)}/` : k + '/') + (SITE.file ? 'index.html' : ''); // SITE.file: сборка, которую открывают с диска
const u = (k, q, h) => `${SITE.up}${SITE.lang}/${path(k)}${q ? '?' + new URLSearchParams(q) : ''}${h ? '#' + h : ''}`;
const a = (k, q, h) => `href="${esc(u(k, q, h))}"`;
const img = f => `${SITE.up}../v/img/${f}`;

/* Время Бишкека, UTC+6 */
const bishkek = (t = Date.now()) => { const b = new Date(t + 6 * 36e5); return { d: b.getUTCDay(), t: b.getUTCHours() * 60 + b.getUTCMinutes(), y: b.getUTCFullYear(), m: b.getUTCMonth(), date: b.getUTCDate() }; };
const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const hours = o => `${L('Пн–Пт', 'Дш–Жм')} ${hm(o.week[0])}–${hm(o.week[1])}${o.week[2] ? L(', обед ', ', тыныгуу ') + hm(o.week[2]) + '–' + hm(o.week[3]) : ''}. ${L('Сб', 'Иш')} ${hm(o.sat[0])}–${hm(o.sat[1])}`;
// В последний рабочий день месяца банк работает с клиентами до 12:30. Праздники не учтены
const SHORT = 750, lastDay = b => { const e = new Date(Date.UTC(b.y, b.m + 1, 0)), d = e.getUTCDay(); return b.date === e.getUTCDate() - (d === 6 ? 1 : d === 0 ? 2 : 0); };
const status = o => statusAt(o, SSR ? null : bishkek());
function statusAt(o, b) { // [открыто, текст]
  if (!b) return [0, hours(o)];
  const h = b.d === 0 ? null : b.d === 6 ? o.sat : lastDay(b) ? [o.week[0], SHORT] : o.week;
  if (h && b.t < h[0]) return [0, L('Откроется в ', 'Ачылат: ') + hm(h[0])];
  if (h && b.t < h[1]) return h[2] && b.t >= h[2] && b.t < h[3] ? [0, L('Обед до ', 'Түшкү тыныгуу: ') + hm(h[3])] : [1, L('Открыто до ', 'Ачык: ') + hm(h[1])];
  const x = b.d === 6 ? [2, o.week] : b.d === 5 ? [1, o.sat] : [1, o.week];
  return [0, x[0] === 1 ? L('Откроется завтра в ', 'Эртең ачылат: ', 'Opens tomorrow at ') + hm(x[1][0]) : L('Откроется в понедельник в ', 'Дүйшөмбүдө ачылат: ', 'Opens on Monday at ') + hm(x[1][0])];
}
function pointStatus(h) {
  if (SSR) return [0, h];
  if (h === '24/7') return [1, L('Круглосуточно', 'Күнү-түнү')];
  const { t } = bishkek(), [x, y] = h.split('–').map(s => { const [H, M] = s.split(':').map(Number); return H * 60 + M; });
  return t >= x && t < y ? [1, L('Открыто до ', 'Ачык: ') + hm(y)] : [0, L('Сейчас закрыто', 'Азыр жабык')];
}

/* Модели */
const M = {}, hooks = {};
const def = (name, s, spec) => { M[name] = { name, s, spec }; };
const res = name => { const m = M[name]; return m.r ||= m.spec.calc(m.s); };
const val = id => { const [k, f] = id.split('.'); const m = M[k]; m.o ||= m.spec.out(res(k), m.s); return m.o[f]; };
const field = id => { const [k, f] = id.split('.'); const x = M[k].spec.fields[f]; return { m: M[k], f, x, v: M[k].s[f], opt: x.opt && x.opt(M[k].s, res(k)), min: x.min && x.min(M[k].s), max: x.max && x.max(M[k].s) }; };
const on = (name, fn) => { (hooks[name] ||= []).push(fn); if (!SSR) fn(res(name), M[name].s); };
function set(id, v, soft) {
  const { m, f, x, opt, min, max } = field(id);
  if (opt) { const o = opt.find(q => String(q[0]) === String(v)); if (!o) return; v = o[0]; }
  else { v = typeof v === 'number' ? v : x.dec ? dec(v) : digits(v); v = Math.min(v, 1e10); if (!soft) v = Math.min(Math.max(v, min ?? 0), max ?? 1e10); }
  if (m.s[f] === v) return refresh(m.name);
  m.s[f] = v; if (m.spec.fix) m.spec.fix(m.s, f); refresh(m.name);
}
// Ползунок суммы идёт не по прямой: маленькие суммы выбирать так же удобно, как большие
const nice = v => { const p = 10 ** Math.max(0, Math.floor(Math.log10(v || 1)) - 1); return Math.round(v / p) * p; };
const toPos = (v, a, b) => Math.round(1000 * ((Math.min(Math.max(v, a), b) - a) / (b - a)) ** (1 / 2.4)), fromPos = (p, a, b) => p >= 1000 ? b : p <= 0 ? a : Math.min(b, Math.max(a, nice(a + (b - a) * (p / 1000) ** 2.4)));

/* Разметка полей. Значения подставляются и при сборке, поэтому страница читается без скриптов */
const out = (id, cls = '', tag = 'output') => `<${tag} data-out="${id}"${cls ? ` class="${cls}"` : ''}>${val(id) ?? ''}</${tag}>`;
const show = (id, html, tag = 'div', cls = '') => `<${tag} data-if="${id}"${cls ? ` class="${cls}"` : ''}${val(id) ? '' : ' hidden'}>${html}</${tag}>`;
const inp = (id, label, extra = '') => { const x = field(id); return `<input id="${id.replace('.', '-')}" data-in="${id}" inputmode="${x.x.dec ? 'decimal' : 'numeric'}" autocomplete="off" value="${n(x.v, x.x.dec && x.v % 1 ? 2 : 0)}"${label ? ` aria-label="${label}"` : ''} ${extra}>`; };
const rng = (id, label) => { const x = field(id), i = x.opt && x.opt.findIndex(o => o[0] === x.v), p = x.opt ? i : toPos(x.v, x.min, x.max), top = x.opt ? x.opt.length - 1 : 1000; return `<input type="range" id="${id.replace('.', '-')}-r" data-in="${id}" min="0" max="${top}" step="1" value="${p}" style="--p:${top ? p / top * 100 : 100}%" aria-label="${label}">`; };
const seg = (id, label) => `<div class="seg" role="group" data-seg="${id}" aria-label="${label}">${segIn(id)}</div>`;
const segIn = id => { const x = field(id); return x.opt.map(o => `<button type="button" value="${o[0]}" aria-pressed="${o[0] === x.v}">${o[1]}</button>`).join(''); };
const sel = (id, label, cls = '') => `<select id="${id.replace('.', '-')}-s" data-in="${id}"${cls ? ` class="${cls}"` : ''} aria-label="${label}">${selIn(id)}</select>`;
const selIn = id => { const x = field(id); return x.opt.map(o => `<option value="${o[0]}"${o[0] === x.v ? ' selected' : ''}>${o[1]}</option>`).join(''); };
const html = (id, tag = 'div', cls = '') => { const [k, f] = id.split('.'); return `<${tag} data-html="${id}"${cls ? ` class="${cls}"` : ''}>${M[k].spec.html[f](res(k), M[k].s)}</${tag}>`; };
const chart = (id, label, cls = '') => `<figure class="chart ${cls}" data-chart="${id}" role="group" aria-label="${label}"></figure>`;

function refresh(k) {
  const m = M[k]; m.r = m.o = null; const r = res(k), o = (val(k + '.x'), m.o);
  $$(`[data-out^="${k}."]`).forEach(e => { const v = o[e.dataset.out.slice(k.length + 1)] ?? ''; if (e.textContent !== v) e.textContent = v; });
  $$(`[data-if^="${k}."]`).forEach(e => { e.hidden = !o[e.dataset.if.slice(k.length + 1)]; });
  $$(`[data-html^="${k}."]`).forEach(e => { e.innerHTML = m.spec.html[e.dataset.html.slice(k.length + 1)](r, m.s); });
  $$(`[data-seg^="${k}."]`).forEach(e => { const h = segIn(e.dataset.seg), was = document.activeElement?.value, inside = e.contains(document.activeElement); e.innerHTML = h; if (inside) $(`button[value="${CSS.escape(was)}"]`, e)?.focus(); });
  $$(`[data-in^="${k}."]`).forEach(e => {
    const x = field(e.dataset.in), f = x.f;
    if (e.type === 'range') { const top = x.opt ? x.opt.length - 1 : 1000, p = x.opt ? x.opt.findIndex(q => q[0] === x.v) : toPos(x.v, x.min, x.max); e.max = top; if (document.activeElement !== e || x.opt) e.value = p; e.disabled = !top; e.style.setProperty('--p', (top ? e.value / top * 100 : 100) + '%'); e.setAttribute('aria-valuetext', x.opt ? x.opt[p]?.[1] ?? '' : m.spec.say?.(f, x.v) ?? n(x.v)); }
    else if (e.tagName === 'SELECT') { const h = selIn(e.dataset.in); if (e.innerHTML !== h) e.innerHTML = h; e.value = x.v; }
    else { if (document.activeElement !== e) e.value = n(x.v, x.x.dec && x.v % 1 ? 2 : 0); const bad = !!r.bad?.[f]; e.setAttribute('aria-invalid', bad); }
    e.dispatchEvent(new CustomEvent('tb:sync'));
  });
  $$(`[data-chart^="${k}."]`).forEach(e => TB.draw?.(e));
  (hooks[k] || []).forEach(f => f(r, m.s)); TB.fit?.();
}
function bind() {
  document.addEventListener('input', e => { const id = e.target.dataset?.in; if (!id) return; const x = field(id); if (e.target.type === 'range') set(id, x.opt ? x.opt[e.target.value][0] : fromPos(+e.target.value, x.min, x.max)); else if (e.target.tagName !== 'SELECT') set(id, e.target.value, true); });
  document.addEventListener('change', e => { const id = e.target.dataset?.in; if (id && e.target.tagName === 'SELECT') set(id, e.target.value); });
  document.addEventListener('focusout', e => { const id = e.target.dataset?.in; if (id && e.target.tagName === 'INPUT' && e.target.type !== 'range') { const x = field(id); e.target.value = n(x.v, x.x.dec && x.v % 1 ? 2 : 0); } });
  document.addEventListener('focusin', e => { if (e.target.dataset?.in && e.target.tagName === 'INPUT' && e.target.type !== 'range') e.target.select(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-seg] button'); if (b) return set(b.closest('[data-seg]').dataset.seg, b.value);
    const s = e.target.closest('[data-set]'); if (s) { const i = s.dataset.set.indexOf('='); set(s.dataset.set.slice(0, i), s.dataset.set.slice(i + 1)); }
    const c = e.target.closest('[data-copy]'); if (c) copy(c);
    if (e.target.closest('[data-search]')) TB.openSearch(e.target.closest('[data-search]').dataset.search);
  });
}
// «Скопировать ссылку»: в адресе остаются все числа расчёта
async function copy(b) {
  const k = b.dataset.copy, link = k === 'text' ? null : new URL(u(SITE.key, M[k].spec.query(M[k].s)), location.href).href, text = link ?? $(b.dataset.from).innerText;
  const was = b.dataset.was ||= b.textContent;
  try { await navigator.clipboard.writeText(text); b.textContent = L('Скопировано', 'Көчүрүлдү', 'Copied'); }
  catch { let i = b.nextElementSibling; if (!i?.classList.contains('link')) { i = document.createElement('input'); i.className = 'link'; i.readOnly = true; i.setAttribute('aria-label', L('Ссылка на расчёт', 'Эсептөөгө шилтеме', 'Link to this calculation')); b.after(i); } i.value = text; i.focus(); i.select(); return; }
  setTimeout(() => { b.textContent = was; }, 2200);
}

/* Вклад */
const PLAN = { live: DATA.deposit, zlato: DATA.plans.zlato, kids: DATA.plans.kids };
const DEP = { live: DATA.deposits.find(d => d.id === 47), zlato: DATA.deposits.find(d => d.id === 46), kids: DATA.deposits.find(d => d.id === 48), vov: DATA.deposits.find(d => d.id === 51), moe: DATA.deposits.find(d => d.id === 49) };
const terms = (p, c) => { const d = PLAN[p][c]; return (d.terms || DATA.terms).map((m, i) => [m, d.rates[i]]).filter(x => x[1]); };
// Простые проценты: взнос в конце месяца k работает оставшиеся m − k месяцев
const income = (sum, add, r, m, stop) => { let w = sum * m; for (let k = 1; k <= m - stop; k++) w += add * (m - k); return w * r / 1200; };
const CURS = () => ({ KGS: L('Сомы', 'Сом'), USD: L('Доллары', 'Доллар'), EUR: L('Евро', 'Евро'), RUB: L('Рубли', 'Рубль'), KZT: L('Тенге', 'Теңге', 'Tenge'), CNY: L('Юани', 'Юань', 'Yuan') });
def('dep', { plan: 'live', cur: 'KGS', sum: 200000, add: 0, m: 72 }, {
  fields: { plan: { opt: () => ['live', 'zlato', 'kids'].map(k => [k, P(DEP[k].name)]) }, cur: { opt: s => Object.keys(PLAN[s.plan]).map(c => [c, CURS()[c]]) }, sum: { min: s => PLAN[s.plan][s.cur].min, max: s => PLAN[s.plan][s.cur].max }, add: { min: () => 0, max: s => PLAN[s.plan][s.cur].top?.[0] ?? 0 }, m: { opt: s => terms(s.plan, s.cur).map(x => [x[0], span(x[0])]) } },
  fix(s, f) { if (!PLAN[s.plan][s.cur]) { s.cur = 'KGS'; f = 'cur'; } const d = PLAN[s.plan][s.cur], t = terms(s.plan, s.cur).map(x => x[0]); if (f === 'cur' || f === 'plan') { s.sum = d.start; s.add = d.add || 0; } if (!t.includes(s.m)) s.m = t.reduce((a, b) => Math.abs(b - s.m) < Math.abs(a - s.m) ? b : a); },
  say: (f, v) => money(v, M.dep.s.cur, 0),
  calc(s) { const d = PLAN[s.plan][s.cur], list = terms(s.plan, s.cur), [rate, eff] = list.find(x => x[0] === s.m)[1], stop = d.top ? d.top[1] : s.m, add = d.top ? s.add : 0, bad = { sum: s.sum < d.min || d.cap && s.sum > d.max, add: d.top && s.add > d.top[0] }, inc = income(s.sum, add, rate, s.m, stop), paid = s.sum + add * (s.m - stop); return { d, list, rate, eff, inc, paid, bad, any: bad.sum || bad.add }; },
  out(r, s) { const c = s.cur, x = v => r.any ? '—' : money(v, c); return { rate: pct(r.rate), eff: pct(r.eff), inc: x(r.inc), incN: r.any ? '—' : n(r.inc, ['USD', 'EUR'].includes(c) ? 2 : 0), unit: cur(c), mon: r.d.top ? '' : x(r.inc / s.m), paid: r.d.top ? x(r.paid) : '', total: x(r.paid + r.inc), m: span(s.m), mm: mon(s.m), sum: money(s.sum, c, 0), name: P(DEP[s.plan].name), top: r.d.top ? `${L('не больше', 'эң көбү')} ${money(r.d.top[0], c, 0)}` : '', min: `${L('от', 'эң азы')} ${money(r.d.min, c, 0)}${r.d.cap ? `, ${L('не больше', 'эң көбү')} ${money(r.d.max, c, 0)}` : ''}`, note: s.plan === 'zlato' ? L('Пополнять можно до последних 6 месяцев срока.', 'Мөөнөттүн акыркы 6 айына чейин толуктоого болот.') : s.plan === 'kids' ? L('Проценты выплачиваются в конце срока.', 'Пайыздар мөөнөттүн аягында төлөнөт.') : '' }; },
  query: s => ({ p: s.plan, c: s.cur, s: s.sum, a: s.add, m: s.m }),
  html: { // все вклады с тем же сроком и суммой, самый выгодный сверху
    compare(r, s) { const V = r => [[6, 8], [9, 10], [12, 11], [15, 11.5], [18, 11.75], [24, 12]].map(x => [x[0], [x[1]]]), ALL = [['live', terms('live', 'KGS')], ['zlato', terms('zlato', 'KGS')], ['kids', terms('kids', 'KGS')], ['vov', V()], ['moe', [[3, [3]]]]];
      if (s.cur !== 'KGS') return `<li class="none">${L('Сравнение считается в сомах. Выберите сомы.', 'Салыштыруу сом менен эсептелет. Сомду тандаңыз.', 'The comparison works in som. Choose som.')}</li>`;
      // У вклада может не быть нужного срока: тогда берём ближайший и показываем бледнее
      const R = ALL.map(([k, l]) => { const q = l.reduce((a, b) => Math.abs(b[0] - s.m) < Math.abs(a[0] - s.m) ? b : a); return { k, m: q[0], rate: q[1][0], inc: k === 'moe' ? s.sum * ((1 + q[1][0] / 1200) ** q[0] - 1) : s.sum * q[1][0] / 100 * q[0] / 12 }; }).sort((a, b) => (b.m === s.m) - (a.m === s.m) || b.inc - a.inc), top = Math.max(...R.map(x => x.inc)) || 1;
      return R.map(x => `<li${x.m === s.m ? '' : ' class="off"'}><span class="cn">${P(DEP[x.k].name)}${x.m === s.m ? '' : `<small>${x.m > s.m ? L('от', 'эң азы', 'from') : L('не дольше', 'эң көбү', 'up to')} ${span(x.m)}</small>`}</span><span class="cb"><i style="width:${(x.inc / top * 100).toFixed(1)}%"></i></span><b>${money(x.inc)}</b><span class="cr">${pct(x.rate)}</span></li>`).join(''); } }
});

/* Кредит. График считается по верхней ставке, чтобы не обещать лишнего */
const annuity = (s, r, m) => { const i = r / 1200; return s * i / (1 - (1 + i) ** -m); };
const LOAN = k => DATA.loans.find(l => l.key === k);
function plan(sum, r, m, extra) { const pay = annuity(sum, r, m), rows = []; let left = sum; for (let k = 1; k <= m && left > .005; k++) { const int = left * r / 1200, main = Math.min(left, pay - int + extra); left -= main; rows.push({ k, int, main, left: Math.max(left, 0), pay: int + main }); } return rows; }
def('loan', { key: 'cash', sum: 100000, term: 12, extra: 0, keys: ['cash', 'secured', 'home', 'biz'] }, {
  fields: { key: { opt: s => s.keys.map(k => [k, P(LOAN(k).name)]) }, sum: { min: s => LOAN(s.key).sum[0], max: s => LOAN(s.key).sum[1] }, term: { opt: s => { const [a, b, , st] = LOAN(s.key).term, o = []; for (let m = a; m <= b; m += st) o.push([m, mon(m)]); return o; } }, extra: { min: () => 0, max: s => nice(annuity(s.sum, LOAN(s.key).rate[1], s.term)) * 2 } },
  fix(s, f) { const l = LOAN(s.key); if (f === 'key') { s.sum = l.sum[2]; s.term = l.term[2]; s.extra = 0; } s.term = Math.min(Math.max(s.term, l.term[0]), l.term[1]); },
  say: (f, v) => money(v),
  calc(s) { const l = LOAN(s.key), sum = Math.min(Math.max(s.sum, l.sum[0]), l.sum[1]), pay = l.rate.map(r => annuity(sum, r, s.term)), base = plan(sum, l.rate[1], s.term, 0), rows = s.extra ? plan(sum, l.rate[1], s.term, s.extra) : base, t = x => x.reduce((a, b) => a + b.int, 0); return { l, sum, pay, rows, over: t(rows), overLo: pay[0] * s.term - sum, saved: t(base) - t(rows), less: base.length - rows.length, bad: { sum: s.sum < l.sum[0] || s.sum > l.sum[1] } }; },
  out: (r, s) => ({ name: P(r.l.name), about: P(r.l.about), pay: `${n(r.pay[0])} – ${n(r.pay[1])}\u00a0${cur('KGS')}`, payHi: money(r.pay[1]), rate: `${r.l.rate[0]}–${r.l.rate[1]}%`, eff: D(r.l.eff) + '%', from: `${r.l.rate[0]}%`, m: mon(s.term), sum: money(r.sum), over: money(r.over), overR: `${n(r.overLo)} – ${money(r.pay[1] * s.term - r.sum)}`, total: money(r.sum + r.over), share: pct(Math.round(r.over / (r.sum + r.over) * 100)), min: `${money(r.l.sum[0])} – ${money(r.l.sum[1])}`, saved: r.saved > 1 ? !r.less ? L(`Срок не изменится, но последний платёж будет меньше. Экономия ${money(r.saved)}.`, `Мөөнөт өзгөрбөйт, бирок акыркы төлөм азаят. Үнөм: ${money(r.saved)}.`, `The term stays the same, but the last payment is smaller. You save ${money(r.saved)}.`) : L(`Закроете раньше на ${mon(r.less)} и сэкономите ${money(r.saved)}.`, `${mon(r.less)} эрте жабасыз жана ${money(r.saved)} үнөмдөйсүз.`, `You finish ${mon(r.less)} earlier and save ${money(r.saved)}.`) : '', hi: r.l.rate[1] + '%' }),
  query: s => ({ loan: s.key, sum: s.sum, term: s.term, ...(s.extra && { extra: s.extra }) }),
  html: { rows: r => r.rows.map(x => `<tr><td>${x.k}</td><td>${n(x.pay)}</td><td>${n(x.main)}</td><td>${n(x.int)}</td><td>${n(x.left)}</td></tr>`).join('') }
});

/* Обмен валюты и история курса */
const CC = ['USD', 'EUR', 'RUB', 'KZT', 'KGS'];
const swap = (v, f, t, k) => { const x = DATA.fx[k], som = f === 'KGS' ? v : v * x[f][0]; return f === t ? v : t === 'KGS' ? som : som / x[t][1]; }; // банк покупает валюту клиента
def('fx', { kind: 'cash', from: 'USD', to: 'KGS', v: 100, c: 'EUR' }, {
  fields: { kind: { opt: () => [['cash', L('Наличные', 'Накталай')], ['card', L('Безналичные', 'Накталай эмес')]] }, from: { opt: () => CC.map(c => [c, CURS()[c]]) }, to: { opt: () => CC.map(c => [c, CURS()[c]]) }, v: { dec: 1, min: () => 0, max: () => 1e9 }, c: { opt: () => CC.slice(0, 4).map(c => [c, CURS()[c]]) } },
  fix(s, f) { if (s.from === s.to) { if (f === 'from') s.to = s.from === 'KGS' ? 'USD' : 'KGS'; else s.from = s.to === 'KGS' ? 'USD' : 'KGS'; } },
  calc: s => ({ y: swap(s.v, s.from, s.to, s.kind), hist: DATA.year.filter(d => d[1 + CC.indexOf(s.c)]).map(d => [d[0], d[1 + CC.indexOf(s.c)][1]]) }),
  out(r, s) { const h = r.hist, a = h[0][1], b = h.at(-1)[1], ch = (b / a - 1) * 100, one = swap(1, s.from, s.to, s.kind); return { on: DATA.fxDate || DATA.date, y: `${n(r.y, 2)}\u00a0${cur(s.to)}`, one: `1 ${s.from} = ${n(one, one < .1 ? 4 : 2)} ${s.to}`, now: n(b, 2), change: Math.abs(ch) < .05 ? L('За год не изменился', 'Бир жылда өзгөргөн жок', 'Unchanged over the year') : `${L('За год', 'Бир жылда', 'Over the year')} ${ch > 0 ? '+' : '−'}${n(Math.abs(ch), 1)}%`, max: n(Math.max(...h.map(x => x[1])), 2), min: n(Math.min(...h.map(x => x[1])), 2), cname: CURS()[s.c] }; },
  query: s => ({ f: s.from, t: s.to, v: s.v, c: s.c }),
  html: { table: (r, s) => Object.entries(DATA.fx[s.kind]).map(([c, v]) => `<tr><th scope="row">${TB.curIc?.(c) ?? ''}${c}</th><td>${n(v[0], 2)}</td><td>${n(v[1], 2)}</td><td>${n(v[2], 4)}</td></tr>`).join(''), hist: r => [...r.hist].reverse().map(x => `<tr><td>${x[0].split('-').reverse().join('.')}</td><td>${n(x[1], 2)}</td></tr>`).join('') }
});

/* Перевод «Золотая Корона» */
def('send', { v: 10000, c: 'RUB' }, { fields: { v: { dec: 1, min: () => 0, max: () => 1e8 }, c: { opt: () => ['RUB', 'USD', 'EUR'].map(c => [c, CURS()[c]]) } }, calc: s => ({ fee: s.v * .015 }), out: (r, s) => ({ all: money(s.v + r.fee, s.c, 2), fee: money(r.fee, s.c, 2) }), html: {} });

/* Накопить на цель вкладом «Злато»: какой нужен взнос. Проценты приходят каждый месяц и считаются вместе со взносами */
def('goal', { aim: 500000, start: 50000, m: 24 }, {
  fields: { aim: { min: () => 20000, max: () => 5000000 }, start: { min: () => 5000, max: () => 2000000 }, m: { opt: () => [[12, mon(12)], [18, mon(18)], [24, mon(24)]] } }, say: (f, v) => money(v),
  calc(s) { const d = PLAN.zlato.KGS, rate = d.rates[d.terms.indexOf(s.m)][0], K = s.m - d.top[1]; let w = 0; for (let k = 1; k <= K; k++) w += 1 + rate / 1200 * (s.m - k); const need = (s.aim - s.start * (1 + rate * s.m / 1200)) / w, add = Math.max(0, Math.ceil(need / 100) * 100), path = []; let paid = s.start, got = 0; for (let k = 0; k <= s.m; k++) { if (k) { got += paid * rate / 1200; if (k <= K) paid += add; } path.push([k, paid + got, got]); } return { rate, K, add, path, paid, got, bad: { start: s.start < 5000 }, big: add > d.top[0] }; },
  out: (r, s) => ({ add: r.big ? '—' : money(r.add), addN: r.big ? '—' : n(r.add), rate: pct(r.rate), got: r.big ? '—' : money(r.got), paid: r.big ? '—' : money(r.paid), aim: money(s.aim), m: mon(s.m), k: String(r.K), warn: r.big ? L('Нужен взнос больше 350 000 сом в месяц, вклад столько не принимает. Увеличьте срок или первый взнос.', 'Айына 350 000 сомдон ашык керек, аманат мынчаны кабыл албайт. Мөөнөттү же биринчи төлөмдү көбөйтүңүз.', 'This needs more than 350,000 som a month, which the deposit does not accept. Choose a longer term or a bigger first payment.') : r.add === 0 ? L('Первого взноса уже достаточно, пополнять не нужно.', 'Биринчи төлөм жетиштүү, толуктоонун кереги жок.', 'The first payment is already enough, no top-ups needed.') : '' }),
  query: s => ({ aim: s.aim, start: s.start, m: s.m }), html: {}
});

/* Визит в банк: что взять и куда идти */
const PASS = ['Паспорт', 'Паспорт', 'Passport'];
const VISIT = [
  ['vklad', ['Открыть вклад', 'Аманат ачуу'], [PASS, ['Деньги на первый взнос', 'Биринчи төлөмгө акча', 'Money for the first payment']]],
  ...['cash', 'secured', 'home', 'biz'].map(k => [k, [`Кредит: ${LOAN(k).name[0].toLowerCase()}`, `Насыя: ${LOAN(k).name[1].toLowerCase()}`, `Loan: ${(EN[LOAN(k).name[0]] || '').toLowerCase()}`], LOAN(k).docs]),
  ['karta', ['Получить карту «Элкарт»', '«Элкарт» картасын алуу', 'Get an Elcart card'], [PASS, ['230 сом за карту с чипом', 'Чиптүү карта үчүн 230 сом', '230 som for a chip card']]],
  ['perevod', ['Отправить перевод', 'Акча которуу'], [PASS, ['Имя получателя, как в его паспорте', 'Алуучунун паспортундагы аты', "The recipient's name as in their passport"], ['Сумма перевода и комиссия 1,5%', 'Которуу суммасы жана 1,5% комиссия', 'The amount plus the 1.5% fee']]],
  ['ib', ['Подключить интернет-банкинг', 'Интернет-банкингди туташтыруу', 'Connect internet banking'], [PASS, ['Открытый счёт в банке, если есть', 'Банктагы ачык эсеп, болсо', 'Your account with the bank, if you have one']]],
  ['safe', ['Арендовать сейф', 'Сейф ижаралоо', 'Rent a safe'], [PASS, ['Оплата аренды', 'Ижара акысы', 'Rental payment'], ['Залог 1 500 сом за замок', 'Кулпу үчүн 1 500 сом күрөө', '1,500 som lock deposit']]]
];
def('visit', { what: 'vklad' }, { fields: { what: { opt: () => VISIT.map(v => [v[0], P(v[1])]) } }, calc: s => ({ v: VISIT.find(v => v[0] === s.what) }), out: r => ({ what: P(r.v[1]) }), query: s => ({ what: s.what }),
  html: { docs: r => r.v[2].map((d, i) => `<li><label class="chk"><input type="checkbox" id="doc${i}"><span>${P(d)}</span></label></li>`).join(''), where: () => DATA.offices.map(o => [o, status(o)]).sort((x, y) => y[1][0] - x[1][0]).map(([o, st]) => `<li><strong>${P(o.name)}</strong><span>${A(o.at)}</span><span class="st${st[0] ? ' on' : ''}">${st[1]}</span></li>`).join('') } });

/* Числа из адреса. Чужие значения отбрасываем */
function readQuery() {
  const q = new URLSearchParams(location.search), g = k => q.get(k), num = k => /^\d{1,10}$/.test(g(k) || '') ? +g(k) : null, take = (id, v) => { if (v === null || v === undefined) return; const { m, f, x, opt, min, max } = field(id); if (opt) { const o = opt.find(z => String(z[0]) === String(v)); if (o) { m.s[f] = o[0]; m.spec.fix?.(m.s, f); } } else m.s[f] = Math.min(Math.max(v, min ?? 0), max ?? 1e10); m.r = m.o = null; };
  if (g('p') || g('c') && SITE.key !== 'kursy') { take('dep.plan', g('p')); take('dep.cur', g('c')); take('dep.m', num('m')); take('dep.sum', num('s')); take('dep.add', num('a')); }
  if (g('loan')) { take('loan.key', g('loan')); if (M.loan.spec.fields.how) { take('loan.cur', g('cur')); take('loan.how', g('how')); } take('loan.term', num('term')); take('loan.sum', num('sum')); take('loan.extra', num('extra')); }
  if (g('aim')) { take('goal.aim', num('aim')); take('goal.start', num('start')); take('goal.m', num('m')); }
  if (SITE.key === 'kursy') { take('fx.from', g('f')); take('fx.to', g('t')); take('fx.v', num('v')); take('fx.c', g('c')); }
  take('visit.what', g('what'));
}

Object.assign(TB, { SITE, SSR, $, $$, store, LANGS, L, P, A, D, n, pct, cur, money, mon, span, plural, esc, MONTHS, OF, DAYS, path, u, a, img, bishkek, lastDay, hm, hours, status, statusAt, pointStatus, M, def, res, val, field, on, set, out, show, inp, rng, seg, sel, html, chart, refresh, bind, DEP, PLAN, LOAN, terms, income, annuity, swap, digits, dec, CURS, VISIT, readQuery, reset() { for (const k in M) M[k].r = M[k].o = null; } });
})();
