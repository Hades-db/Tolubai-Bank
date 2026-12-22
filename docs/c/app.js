{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LANGS = { ru: 'Рус', ky: 'Кыр', en: 'Eng' };
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
let lang = globalThis.STATIC?.lang || (Object.hasOwn(LANGS, store('lang')) ? store('lang') : 'ru'), vis = store('vis') === '1';
// Русский и кыргызский текст стоят рядом, английский берётся из en.js по русскому ключу
// и числа вида «1 000» не разрываются между строками
const L = (ru, ky, en) => rename(lang === 'ru' ? ru : lang === 'ky' ? ky : en ?? EN[ru] ?? (console.warn('Нет перевода:', ru), ru)).replace(/(\d) (?=\d)/g, '$1\u00a0');
const TR = Object.fromEntries('а a б b в v г g д d е e ё yo ж zh з z и i й y к k л l м m н n о o п p р r с s т t у u ф f х kh ц ts ч ch ш sh щ shch ъ _ ы y ь _ э e ю yu я ya'.split(' ').reduce((r, x, i, a) => i % 2 ? r : [...r, [x, a[i + 1].replace('_', '')]], []));
// Имена и адреса: латиницей для английской версии
const A = s => lang !== 'en' ? s : s.replace('ул. ', '').replace('Аптека', 'Pharmacy').replace('Магазин', 'Shop').replace('Медцентр', 'Clinic').replace('Западный вокзал', 'West bus station').replace(/[а-яё]/gi, c => { const x = TR[c.toLowerCase()]; return c === c.toLowerCase() ? x : x[0].toUpperCase() + x.slice(1); });
const P = a => L(a[0], a[1], a[2]);
// Две сборки одного сайта. preview.html: одна страница, адреса вида #vklady.
// build.mjs: отдельный файл на раздел и язык, он задаёт STATIC = { key, lang, up } и адреса /ru/vklady/
// THEME 'b': основной белый стиль из style-b.css, без него запасной с горами
// THEME 'c': новый бренд «Толу», стили в brand.css поверх белого
const C = globalThis.THEME === 'c', B = globalThis.THEME === 'b';
const WORDS = {"KY": "<svg class=\"word\" viewBox=\"0 -4 417 140\" role=\"img\" aria-label=\"Толу\"><g transform=\"translate(0 0)\"><path d=\"M0 12.5H84\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"25\"/><path d=\"M42 12.5V100\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"25\"/></g><circle cx=\"150\" cy=\"50\" r=\"52\" fill=\"var(--disc,currentColor)\"/><circle cx=\"168.7\" cy=\"31.3\" r=\"10.9\" fill=\"var(--eye,#fff)\"/><g transform=\"translate(212 0)\"><path d=\"M0 100V75H4C10 75 12 62 12 40V0H92V100H67V25H37V42C37 84 27 100 9 100z\" fill=\"currentColor\"/></g><g transform=\"translate(318 0)\"><path d=\"M0 0H28L58 68L45 98z\" fill=\"currentColor\"/><path d=\"M71 0H99L55 102Q44 128 19 128H7V103H17Q28 103 32 94z\" fill=\"currentColor\"/></g></svg>", "LA": "<svg class=\"word\" viewBox=\"0 -46 336 150\" role=\"img\" aria-label=\"Tolu\"><g transform=\"translate(0 0)\"><path d=\"M27 -30V58Q27 87.5 55 87.5H68\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"25\"/><path d=\"M0 12.5H66\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"25\"/></g><circle cx=\"132\" cy=\"50\" r=\"52\" fill=\"var(--disc,currentColor)\"/><circle cx=\"150.7\" cy=\"31.3\" r=\"10.9\" fill=\"var(--eye,#fff)\"/><g transform=\"translate(203 0)\"><path d=\"M12.5 -42V100\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"25\"/></g><g transform=\"translate(246 0)\"><path d=\"M12.5 0V52Q12.5 87.5 45 87.5T77.5 52V0\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"25\"/><path d=\"M77.5 40V100\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"25\"/></g></svg>"};
const word = () => lang === 'en' ? WORDS.LA : WORDS.KY;
// Имена в новом бренде. Юридическое название ЗАО АКБ «Толубай» не меняется
const NAMES = [['Толубай Банкта', 'Толуда'], ['Толубай Банке', 'Толу'], ['Толубай Банка', 'Толу'], ['Толубай Банктын', 'Толунун'], ['Толубай Банк', 'Толу'], ['«Толубай-Запад»', '«Толу Запад»'], ['Tolubay Bank', 'Tolu'], ['Tolubay-West', 'Tolu West'], ['Живите богато', 'Толук'], ['Live Rich', 'Toluk'], ['Моему богатству', 'Кыска'], ['Мое богатство', 'Кыска'], ['My Wealth', 'Kyska'], ['Злато', 'Тамчы'], ['Детскому', 'Кулуну'], ['Детский', 'Кулун'], ['Балдар үчүн', 'Кулун'], ['Children’s', 'Kulun'], ["Children's", 'Kulun'], [/\bGold\b/g, 'Tamchy']];
const rename = s => C ? NAMES.reduce((x, [a, b]) => x.replaceAll(a, b), s) : s;
const site = globalThis.STATIC, SSR = typeof document === 'undefined';
const path = k => k === 'home' ? '' : k.startsWith('novost-') ? `novosti/${k.slice(7)}/` : k + '/';
const url = (k, q) => site ? `${site.up}${lang}/${path(k)}${q ? '?' + new URLSearchParams(q) : ''}` : '#' + k;
const rel = h => site ? h.replace(/href="#([\w-]+)"( data-go="(\w+)")?/g, (m, k, _, go) => Object.hasOwn(PAGES, k) ? `href="${url(k, go && { loan: go })}"` : m).replace(/src="assets\//g, `src="${site.up}assets/`) : h;
const loc = () => lang === 'en' ? 'en-US' : 'ru-RU', D = s => lang === 'en' ? s.replace(/,/g, '.') : s;
const n = (v, d = 0) => v.toLocaleString(loc(), { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = v => v.toLocaleString(loc(), { maximumFractionDigits: 2 }) + '%';
const cur = c => c === 'KGS' ? L('сом', 'сом') : { USD: '$', EUR: '€', RUB: '₽', KZT: '₸' }[c];
const mon = m => lang === 'en' ? `${m} month${m === 1 ? '' : 's'}` : L(m + ' ' + (m % 10 === 1 && m % 100 !== 11 ? 'месяц' : [2,3,4].includes(m % 10) && ![12,13,14].includes(m % 100) ? 'месяца' : 'месяцев'), m + ' ай');
const digits = s => Number(String(s).replace(/\D/g, '')) || 0;
const fill = e => e.style.setProperty('--p', (e.value - e.min) / (e.max - e.min) * 100 + '%');
const S = { map: 'all', place: 0, faq: null, plan: 'live', cur: 'KGS', sum: null, add: 0, ti: 10, loan: 'cash', fx: 'cash', apply: null };
const src = dep => `<p class="small note">${L('Условия с сайта банка на', 'Шарттар банктын сайтынан,')} ${DATA.date}. ${dep ? L('Расчёт предварительный, без учёта налогов.', 'Эсептөө болжолдуу, салыктар эске алынган эмес.') : L('Расчёт предварительный.', 'Эсептөө болжолдуу.')}</p>`;

/* Калькулятор вклада. full: выбор из трёх вкладов, иначе только «Живите богато» */
const plan = () => S.plan === 'live' ? DATA.deposit : DATA.plans[S.plan];
const curBtns = () => Object.keys(plan()).map(c => `<button type="button" data-c="${c}" aria-pressed="${c === S.cur}">${{ KGS: L('Сомы', 'Сом'), USD: L('Доллары', 'Доллар'), EUR: L('Евро', 'Евро'), RUB: L('Рубли', 'Рубль') }[c]}</button>`).join('');
const depCalc = full => { if (!full) S.plan = 'live'; if (!plan()[S.cur]) S.cur = 'KGS'; return `<form class="panel" id="dep" style="display:block" aria-label="${L('Калькулятор вклада', 'Аманат калькулятору')}">
  ${full ? `<div class="f" style="margin:0 0 16px"><label for="dplan">${L('Вклад', 'Аманат')}</label><select id="dplan">${[['live', L('Живите богато', 'Живите богато')], ['zlato', L('Злато, с пополнением', 'Злато, толуктоо менен')], ['kids', L('Детский, с пополнением', 'Балдар үчүн, толуктоо менен')]].map(([k, v]) => `<option value="${k}"${k === S.plan ? ' selected' : ''}>${v}`).join('')}</select></div>` : ''}
  <div class="seg" id="dcurs" role="group" aria-label="${L('Валюта', 'Валюта')}">${curBtns()}</div>
  <div class="f"><label for="dsum">${L('Сумма вклада', 'Аманаттын суммасы')}, <span id="dcur"></span></label><input class="num" id="dsum" inputmode="numeric" autocomplete="off"><input type="range" id="dsumr" aria-label="${L('Сумма вклада', 'Аманаттын суммасы')}"></div>
  <div class="f" id="daddw"><label for="dadd">${L('Пополнение в месяц', 'Айлык толуктоо')}, <span id="daddl"></span></label><input class="num" id="dadd" inputmode="numeric" autocomplete="off"></div>
  <div class="f"><div class="top"><label for="dterm">${L('Срок', 'Мөөнөтү')}</label><output id="dto"></output></div><input type="range" id="dterm" min="0" step="1"></div>
  <dl class="res" aria-live="polite"><div><dt>${L('Доход за срок', 'Мөөнөт ичиндеги киреше')}</dt><dd class="big" id="dinc"></dd></div><div><dt>${L('Ставка', 'Чен')}</dt><dd class="big" id="drate"></dd></div><div><dt id="dml"></dt><dd id="dmon"></dd></div><div><dt>${L('Эффективная', 'Эффективдүү')}</dt><dd id="deff"></dd></div></dl>
  <p class="small" id="dnote" style="margin:-8px 0 16px"></p>
  <a class="btn" href="#otdeleniya">${L('Открыть в отделении', 'Бөлүмдөн ачуу')}</a>${src(true)}</form>`; };
// Простые проценты: взнос в конце месяца k работает оставшиеся m − k месяцев
const depIncome = (sum, add, r, m, stop) => { let w = sum * m; for (let k = 1; k <= m - stop; k++) w += add * (m - k); return w * r / 1200; };
function bindDep() {
  const f = $('#dep'); if (!f) return;
  const sum = $('#dsum'), sr = $('#dsumr'), tr = $('#dterm'), ad = $('#dadd');
  const list = () => { const d = plan()[S.cur]; return (d.terms || DATA.terms).map((m, i) => [m, d.rates[i]]).filter(x => x[1]); };
  const set = () => {
    const d = plan()[S.cur]; sr.min = d.min; sr.max = d.max; sr.step = d.step; tr.max = list().length - 1; tr.disabled = tr.max === '0';
    if (S.sum === null) { S.sum = d.start; S.add = d.add || 0; }
    tr.value = Math.min(S.ti, tr.max); sum.value = n(S.sum); ad.value = n(S.add); $('#daddw').hidden = !d.top;
    $('#dcurs').innerHTML = curBtns(); $$('[data-c]', f).forEach(b => b.onclick = () => { S.cur = b.dataset.c; S.sum = null; set(); $(`[data-c=${S.cur}]`, f).focus(); }); draw();
  };
  const draw = () => {
    const d = plan()[S.cur], [m, [r, e]] = list()[tr.value], c = cur(S.cur), stop = d.top ? d.top[1] : m;
    const badSum = S.sum < d.min || d.cap && S.sum > d.max, badAdd = !!d.top && S.add > d.top[0], bad = badSum || badAdd;
    S.ti = +tr.value; sr.value = S.sum; const add = d.top ? S.add : 0, inc = depIncome(S.sum, add, r, m, stop), dp = S.cur === 'KGS' || S.cur === 'RUB' ? 0 : 2;
    $('#dcur').textContent = `${L('от', 'эң азы')} ${n(d.min)}${d.cap ? `, ${L('не больше', 'эң көбү')} ${n(d.max)}` : ''} ${c}`;
    if (d.top) $('#daddl').textContent = `${L('не больше', 'эң көбү')} ${n(d.top[0])} ${c}`;
    $('#dto').textContent = mon(m); tr.setAttribute('aria-valuetext', mon(m)); sr.setAttribute('aria-valuetext', n(S.sum) + ' ' + c);
    sum.setAttribute('aria-invalid', badSum); ad.setAttribute('aria-invalid', badAdd);
    $('#dml').textContent = d.top ? L('Внесёте всего', 'Жалпы салымыңыз') : L('Каждый месяц', 'Ай сайын');
    $('#dinc').textContent = bad ? '—' : `${n(inc, dp)} ${c}`; $('#dmon').textContent = bad ? '—' : `${n(d.top ? S.sum + add * (m - stop) : inc / m, dp)} ${c}`;
    $('#dnote').textContent = S.plan === 'zlato' ? L('Пополнять можно до последних 6 месяцев срока.', 'Мөөнөттүн акыркы 6 айына чейин толуктоого болот.') : S.plan === 'kids' ? L('Проценты выплачиваются в конце срока.', 'Пайыздар мөөнөттүн аягында төлөнөт.') : '';
    $('#drate').textContent = pct(r); if ($('#bigrate')) $('#bigrate').textContent = pct(r); if ($('#level')) $('#level').style.height = (+tr.value + 1) / list().length * 100 + '%'; $('#deff').textContent = pct(e); fill(sr); fill(tr);
  };
  if ($('#dplan')) $('#dplan').onchange = e => { S.plan = e.target.value; if (!plan()[S.cur]) S.cur = 'KGS'; S.sum = null; S.ti = 99; set(); };
  sum.oninput = () => { S.sum = Math.min(digits(sum.value), 1e9); draw(); }; sum.onblur = () => sum.value = n(S.sum);
  ad.oninput = () => { S.add = Math.min(digits(ad.value), 1e9); draw(); }; ad.onblur = () => ad.value = n(S.add);
  sr.oninput = () => { S.sum = +sr.value; sum.value = n(S.sum); draw(); }; tr.oninput = draw; f.onsubmit = e => e.preventDefault(); set();
}

/* Калькулятор кредита */
const annuity = (s, r, m) => { const i = r / 1200; return s * i / (1 - (1 + i) ** -m); };
const loanCalc = keys => `<form class="panel" id="loan" style="display:block" aria-label="${L('Калькулятор кредита', 'Насыя калькулятору')}">
  ${keys.length > 1 ? `<div class="seg" role="group" aria-label="${L('Вид кредита', 'Насыянын түрү')}">${keys.map(k => `<button type="button" data-l="${k}">${P(DATA.loans.find(l => l.key === k).name)}</button>`).join('')}</div>` : ''}
  <div class="f"><label for="lsum">${L('Сумма, сом', 'Суммасы, сом')}</label><input class="num" id="lsum" inputmode="numeric" autocomplete="off"><input type="range" id="lsumr" aria-label="${L('Сумма кредита', 'Насыянын суммасы')}"></div>
  <div class="f"><div class="top"><label for="lterm">${L('Срок', 'Мөөнөтү')}</label><output id="lto"></output></div><input type="range" id="lterm"></div>
  <dl class="res" aria-live="polite" style="grid-template-columns:1fr"><div><dt>${L('Платёж в месяц', 'Айлык төлөм')}</dt><dd class="big" id="lpay"></dd></div><div><dt>${L('Ставка / эффективная', 'Чен / эффективдүү')}</dt><dd id="lrate"></dd></div></dl>
  <a class="btn" href="#zayavka" id="lgo">${L('Оформить заявку', 'Арыз берүү')}</a>${src()}</form>`;
function bindLoan(keys) {
  const f = $('#loan'); if (!f) return;
  if (!keys.includes(S.loan)) S.loan = keys[0];
  const sum = $('#lsum'), sr = $('#lsumr'), tr = $('#lterm'); let l, v;
  const draw = () => {
    const m = +tr.value, x = Math.min(Math.max(v, l.sum[0]), l.sum[1]); sr.value = x;
    const [a, b] = l.rate.map(r => annuity(x, r, m));
    $('#lpay').textContent = `${n(a)} – ${n(b)} ${L('сом', 'сом')}`; $('#lto').textContent = mon(m); $('#lrate').textContent = `${l.rate[0]}–${l.rate[1]}% / ${D(l.eff)}%`;
    tr.setAttribute('aria-valuetext', mon(m)); sr.setAttribute('aria-valuetext', n(x)); fill(sr); fill(tr); S.apply = { loan: l.key, sum: x, term: m }; if (site) $('#lgo').href = url('zayavka', S.apply);
  };
  const set = () => { l = DATA.loans.find(x => x.key === S.loan); [sr.min, sr.max, , sr.step] = l.sum; [tr.min, tr.max, , tr.step] = l.term; tr.value = l.term[2]; v = l.sum[2]; sum.value = n(v); $$('[data-l]', f).forEach(b => b.setAttribute('aria-pressed', b.dataset.l === S.loan)); draw(); const i = $('#linfo'); if (i) i.innerHTML = rel(loanInfo(l)); };
  $$('[data-l]', f).forEach(b => b.onclick = () => { S.loan = b.dataset.l; set(); });
  sum.oninput = () => { v = digits(sum.value); draw(); }; sum.onblur = () => { v = +sr.value; sum.value = n(v); };
  sr.oninput = () => { v = +sr.value; sum.value = n(v); draw(); }; tr.oninput = draw; f.onsubmit = e => e.preventDefault(); set();
}
const loanInfo = l => `<div class="two top"><div>${ART[l.key] ? `<div class="lart">${art(l.key)}</div>` : ''}<h2>${P(l.name)}</h2><p class="lead" style="margin:16px 0 26px">${P(l.about)}</p><dl class="facts"><div><dt>${l.rate[0]}–${l.rate[1]}%</dt><dd>${L('годовых в сомах', 'жылдык, сом менен')}</dd></div><div><dt>${l.sum[1] === 200000 ? L('до 200 000', '200 000ге чейин') : l.key === 'home' ? L('5–7 лет', '5–7 жыл') : L('от 100 000', '100 000ден')}</dt><dd>${l.key === 'home' ? L('срок кредита', 'насыянын мөөнөтү') : `${L('сом, до', 'сом, эң узагы')} ${mon(l.term[1])}`}</dd></div></dl></div><div><h3>${L('Что принести', 'Эмне алып келүү керек')}</h3><ul class="ticks" style="margin:14px 0">${l.docs.map(d => `<li>${P(d)}</li>`).join('')}</ul><a href="#tarify">${L('Все ставки и тарифы', 'Бардык чендер жана тарифтер', 'All rates and fees')}</a></div></div>`;

const num = e => parseFloat(lang === 'en' ? e.value.replace(/[\s,]/g, '') : e.value.replace(/\s/g, '').replace(',', '.')) || 0;
function bindZk() {
  if (!$('#zk')) return;
  const go = () => { const a = num($('#za')), c = cur($('#zc').value); $('#zt').textContent = `${n(a * 1.015, 2)} ${c}`; $('#zf').textContent = `${n(a * .015, 2)} ${c}`; };
  $('#za').oninput = $('#zc').oninput = go; $('#zk').onsubmit = e => e.preventDefault(); go();
}

/* Курсы */
const fxBlock = () => `<section class="band sky" id="fx"><div class="head"><h2>${L('Курсы валют', 'Валюта курстары')}</h2><div class="seg" role="group" aria-label="${L('Вид курса', 'Курстун түрү')}"><button data-x="cash">${L('Наличные', 'Накталай')}</button><button data-x="card">${L('Безналичные', 'Накталай эмес')}</button></div></div>
  <div class="two top"><div><table><thead><tr><th>${L('Валюта', 'Валюта')}</th><th>${L('Покупка', 'Сатып алуу')}</th><th>${L('Продажа', 'Сатуу')}</th><th>${L('НБКР', 'КРУБ')}</th></tr></thead><tbody id="fxt"></tbody></table><p class="small" style="margin-top:14px">${L('Курсы на', 'Курстар,')} ${DATA.date}. ${L('Свыше 1 000 $ курс по договорённости.', '1 000 $дан жогору курс макулдашуу боюнча.')}</p></div>
  <div class="panel"><h3 style="margin-bottom:18px">${L('Сколько получится', 'Канча болот')}</h3><div class="conv"><div><label class="lab" for="xa">${L('Отдаёте', 'Бересиз')}</label><input class="num" id="xa" inputmode="decimal" value="100" autocomplete="off"></div><select id="xf" aria-label="${L('Валюта, которую отдаёте', 'Берген валюта')}">${['USD','EUR','RUB','KZT','KGS'].map(c => `<option>${c}`).join('')}</select><div><span class="lab">${L('Получаете', 'Аласыз')}</span><output class="num" id="xo" style="display:block;border:0;color:var(--blue)" for="xa xf xt"></output></div><select id="xt" aria-label="${L('Валюта, которую получаете', 'Алган валюта')}">${['KGS','USD','EUR','RUB','KZT'].map(c => `<option>${c}`).join('')}</select></div></div></div></section>`;
function bindFx() {
  if (!$('#fxt')) return;
  const go = () => {
    const t = DATA.fx[S.fx]; $$('[data-x]').forEach(b => b.setAttribute('aria-pressed', b.dataset.x === S.fx));
    $('#fxt').innerHTML = Object.entries(t).map(([c, r]) => `<tr><td>${c}</td><td>${n(r[0], 2)}</td><td>${n(r[1], 2)}</td><td>${n(r[2], 4)}</td></tr>`).join('');
    const a = num($('#xa')), f = $('#xf').value, to = $('#xt').value;
    const som = f === 'KGS' ? a : a * t[f][0];   // банк покупает валюту клиента
    $('#xo').textContent = n(f === to ? a : to === 'KGS' ? som : som / t[to][1], 2);
  };
  $$('[data-x]').forEach(b => b.onclick = () => { S.fx = b.dataset.x; go(); }); ['xa', 'xf', 'xt'].forEach(i => $('#' + i).oninput = go); go();
}

/* Отделения: время Бишкека, UTC+6 */
const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function status(o, now = new Date()) {
  if (SSR) return [0, hours(o)];
  const b = new Date(now.getTime() + 6 * 36e5), d = b.getUTCDay(), t = b.getUTCHours() * 60 + b.getUTCMinutes(), h = d === 0 ? null : d === 6 ? o.sat : o.week;
  if (!h || t < h[0] || t >= h[1]) return [0, h && t < h[0] ? L('Откроется в ', 'Ачылат: ') + hm(h[0]) : L('Сейчас закрыто', 'Азыр жабык')];
  if (h[2] && t >= h[2] && t < h[3]) return [0, L('Обед до ', 'Түшкү тыныгуу: ') + hm(h[3])];
  return [1, L('Открыто до ', 'Ачык: ') + hm(h[1])];
}
const hours = o => `${L('Пн–Пт', 'Дш–Жм')} ${hm(o.week[0])}–${hm(o.week[1])}${o.week[2] ? L(', обед ', ', тыныгуу ') + hm(o.week[2]) + '–' + hm(o.week[3]) : ''}. ${L('Сб', 'Иш')} ${hm(o.sat[0])}–${hm(o.sat[1])}`;
// Терминалы работают в часы точки, где стоят; по дням недели банк данных не даёт
function pointStatus(h, now = new Date()) {
  if (SSR) return [0, h];
  if (h === '24/7') return [1, L('Круглосуточно', 'Күнү-түнү')];
  const b = new Date(now.getTime() + 6 * 36e5), t = b.getUTCHours() * 60 + b.getUTCMinutes(), [x, y] = h.split('–').map(s => { const [H, M] = s.split(':').map(Number); return H * 60 + M; });
  return t >= x && t < y ? [1, L('Открыто до ', 'Ачык: ') + hm(y)] : [0, L('Сейчас закрыто', 'Азыр жабык')];
}
const places = () => [...DATA.offices.map(o => ({ type: 'office', name: P(o.name), at: A(o.at), geo: o.geo, st: status(o), h: hours(o) })), ...DATA.points.map(p => ({ type: 'point', name: A(p[0]), at: A(p[1]), geo: p[3], st: pointStatus(p[2]), h: p[2] }))];
// Границы схемы, градусы. Точки за ними показаны стрелкой у края
const BOX = { w: 74.548, e: 74.676, n: 42.899, s: 42.812 };
const km = (a, b) => { const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos((a[0] + b[0]) / 2 * r), y = (b[0] - a[0]) * r; return Math.hypot(x, y) * 6371; };
const osm = g => `https://www.openstreetmap.org/?mlat=${g[0]}&mlon=${g[1]}#map=17/${g[0]}/${g[1]}`;
const mapBlock = () => `<div class="mapw"><div><div class="seg" role="group" aria-label="${L('Что показать', 'Эмнени көрсөтүү')}">${[['all', L('Все', 'Баары')], ['office', L('Отделения', 'Бөлүмдөр')], ['point', L('Банкоматы и терминалы', 'Банкоматтар жана терминалдар')]].map(x => `<button data-m="${x[0]}">${x[1]}</button>`).join('')}</div><label class="ok mapc"><input type="checkbox" id="mo"><span>${L('Только открытые сейчас', 'Азыр ачыктары гана')}</span></label>
  <div class="map" id="map"><i class="n">${L('Север', 'Түндүк')}</i><i class="km">1 ${L('км', 'км')}</i><div id="pins"></div></div><p class="small" style="margin-top:10px">${L('Схема по координатам с сайта банка, улицы не показаны.', 'Банктын сайтындагы координаттар боюнча схема, көчөлөр көрсөтүлгөн эмес.')}</p></div>
  <div class="panel sel" id="sel" aria-live="polite"></div></div>`;
function bindMap() {
  if (!$('#map')) return;
  const all = places(); let me = null;
  const show = i => { S.place = i; const p = all[i]; $$('.pin').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
    $('#sel').innerHTML = `<h3>${p.name}</h3><p>${p.at}</p><p class="st ${p.st[0] ? 'on' : ''}">${p.st[1]}</p><p class="small">${p.h}</p>${me && p.geo ? `<p><strong>${n(km(me, p.geo), 1)} ${L('км от вас по прямой', 'км, түз сызык менен')}</strong></p>` : ''}${p.geo ? `<a class="btn" target="_blank" rel="noopener" href="${osm(p.geo)}">${L('Открыть карту', 'Картаны ачуу')}</a>` : ''}<button class="btn line" id="near">${L('Найти ближайшую открытую', 'Жакынкы ачык жерди табуу')}</button><p class="err" id="nerr" role="status"></p>`;
    $('#near').onclick = near; };
  const near = () => {
    const fail = () => { $('#nerr').textContent = L('Не удалось узнать, где вы. Выберите точку на схеме.', 'Кайда экениңизди билүү мүмкүн болбоду. Схемадан тандаңыз.'); };
    if (!navigator.geolocation) return fail();
    navigator.geolocation.getCurrentPosition(g => { me = [g.coords.latitude, g.coords.longitude]; const c = all.map((p, i) => [i, p]).filter(([, p]) => p.geo && p.st[0] && (S.map === 'all' || p.type === S.map)).sort((a, b) => km(me, a[1].geo) - km(me, b[1].geo)); if (c.length) show(c[0][0]); else $('#nerr').textContent = L('Сейчас всё закрыто.', 'Азыр баары жабык.'); }, fail, { timeout: 8000 });
  };
  const draw = () => {
    $$('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.map));
    const vis = all.map((p, i) => [p, i]).filter(([p]) => p.geo && (S.map === 'all' || p.type === S.map) && (!$('#mo').checked || p.st[0]));
    $('#pins').innerHTML = vis.map(([p, i]) => { let x = (p.geo[1] - BOX.w) / (BOX.e - BOX.w) * 100, y = (BOX.n - p.geo[0]) / (BOX.n - BOX.s) * 100, out = x < 0 ? 'l' : x > 100 ? 'r' : ''; if (out) x = out === 'l' ? 0 : 100;
      return `<button class="pin ${p.type} ${out}" style="left:${x.toFixed(2)}%;top:${(out ? (y > 50 ? 94 : 6) : Math.min(Math.max(y, 6), 86)).toFixed(2)}%" data-i="${i}" aria-label="${p.name.replace(/"/g, '')}, ${p.at}">${out ? `${out === 'l' ? '← ' : ''}${p.at.split(',')[0]}, ${Math.round(km(DATA.offices[0].geo, p.geo))} ${L('км', 'км')}${out === 'r' ? ' →' : ''}` : ''}</button>`; }).join('');
    $$('.pin').forEach(b => b.onclick = () => show(+b.dataset.i));
    show(vis.some(([, i]) => i === S.place) ? S.place : vis.length ? vis[0][1] : S.place);
  };
  $$('[data-m]').forEach(b => b.onclick = () => { S.map = b.dataset.m; draw(); }); $('#mo').onchange = draw; draw();
}
const offices = () => `<ul class="list off">${DATA.offices.map(o => { const [on, s] = status(o); return `<li><div><h3>${P(o.name)}</h3><p>${A(o.at)}</p></div><p><span class="st ${on ? 'on' : ''}">${s}</span><br><span class="small">${hours(o)}</span></p><a class="btn line" href="${osm(o.geo)}" target="_blank" rel="noopener">${L('На карте', 'Картадан')}</a></li>`; }).join('')}</ul>`;

/* Поиск по сайту: ищет в текущем языке и в русском */
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[«»"?!.,:;()]/g, ' ');
const KEYS = { vklady: 'депозит накопления проценты аманат deposit savings', kredity: 'займ ссуда деньги рассрочка loan насыя', karta: 'elcart элкарт visa карточка пенсия card', perevody: 'swift золотая корона сейф ячейка отправить transfer safe', onlayn: 'приложение интернет-банкинг мобильный qr app', biznes: 'ип счет юрлицо компания зарплатный business', otdeleniya: 'филиал банкомат терминал адрес часы работы atm branch', bank: 'отчетность реквизиты руководство жалоба лицензия report', zayavka: 'оформить кредит онлайн apply', voprosy: 'помощь faq help', tarify: 'ставки комиссия цена стоимость rates fees', dokumenty: 'отчет реквизиты баланс pdf report', vakansii: 'работа карьера стажер практика jobs', imushchestvo: 'недвижимость залоговое property', obrashchenie: 'жалоба отзыв предложение complaint' };
const index = () => [
  ...Object.entries(PAGES).filter(([k]) => k !== 'home').map(([k, p]) => ({ k, h: P(p.t), s: k.startsWith('novost-') ? L('Новость', 'Жаңылык', 'News') : L('Раздел', 'Бөлүк'), x: p.t[0] + ' ' + (KEYS[k] || '') })),
  { k: 'home', h: L('Курсы валют', 'Валюта курстары'), s: L('Главная', 'Башкы бет'), x: 'курс доллар евро рубль тенге обмен конвертер rates валюта', to: 'fx' },
  ...DATA.deposits.map(d => ({ k: 'vklady', h: P(d.name), s: `${L('Вклад', 'Аманат')}, ${d.fixed ? '' : L('до ', '')}${D(d.rate)}%`, x: d.name[0] + ' вклад депозит ' + d.for[0] })),
  ...DATA.loans.map(l => ({ k: l.key === 'biz' ? 'biznes' : 'kredity', h: P(l.name), s: `${L('Кредит', 'Насыя')}, ${l.rate[0]}–${l.rate[1]}%`, x: l.name[0] + ' кредит ' + l.about[0], loan: l.key })),
  ...DATA.faq.map((f, i) => ({ k: 'voprosy', h: P(f[1]), s: L('Вопрос', 'Суроо'), x: f[1][0] + ' ' + f[2][0] + ' ' + P(f[2]), faq: i })),
  ...places().map((p, i) => ({ k: 'otdeleniya', h: p.name, s: p.at, x: (DATA.offices[i]?.at || DATA.points[i - DATA.offices.length]?.join(' ')) + (p.type === 'office' ? ' отделение филиал касса' : ' банкомат терминал'), place: i }))
];
// Все слова запроса должны встретиться; совпадение в заголовке выше
function bindFeedback() {
  const f = $('#fb'); if (!f) return;
  f.onsubmit = async e => { e.preventDefault(); const v = i => $('#' + i).value.trim(), bad = {};
    if (v('fm').length < 10) bad.fm = L('Опишите ситуацию подробнее', 'Кырдаалды толугураак жазыңыз', 'Please describe the situation in more detail');
    if (v('fn').split(/\s+/).length < 2) bad.fn = L('Напишите фамилию и имя', 'Фамилияңызды жана атыңызды жазыңыз');
    if (!/^\S+@\S+\.\S+$/.test(v('fc')) && !/^(996\d{9}|0\d{9})$/.test(v('fc').replace(/\D/g, ''))) bad.fc = L('Укажите телефон или почту', 'Телефон же почта көрсөтүңүз', 'Enter a phone number or email');
    ['fm', 'fn', 'fc'].forEach(i => { $('#' + i + '-e').textContent = bad[i] || ''; $('#' + i).setAttribute('aria-invalid', !!bad[i]); $('#' + i).setAttribute('aria-describedby', i + '-e'); });
    const first = Object.keys(bad)[0]; if (first) return $('#' + first).focus();
    const ok = await send(f, 'feedback', { type: ['complaint', 'idea', 'thanks'][$('#ft').selectedIndex], message: v('fm'), name: v('fn'), contact: v('fc') }); if (!ok) return;
    if (ok.id) { accepted(f, ok.id, L('Сотрудник увидит его в списке обращений.', 'Кызматкер аны кайрылуулардын тизмесинен көрөт.', 'Staff will see it in their list.')); return; }
    f.parentNode.innerHTML = `<div class="panel" style="background:var(--sky);box-shadow:none" tabindex="-1" id="done"><h2>${L('Так выглядит принятое обращение', 'Кабыл алынган кайрылуу ушундай көрүнөт', 'This is what an accepted message looks like')}</h2><p class="lead" style="margin-top:14px">${L('Это концепт, поэтому в банк ничего не ушло. Позвоните:', 'Бул концепт, банкка эч нерсе жөнөтүлгөн жок. Чалыңыз:', 'This is a concept, so nothing was sent. Please call')} ${DATA.phones[0]}</p></div>`; $('#done').focus();
  };
}
function find(q) {
  const w = norm(q).split(/\s+/).filter(Boolean).map(x => x.length > 5 ? x.slice(0, -2) : x.length > 4 ? x.slice(0, -1) : x); if (!w.length) return [];
  return index().map(e => { const h = norm(e.h), all = h + ' ' + norm(e.s) + ' ' + norm(e.x); return [w.every(x => all.includes(x)) ? 1 + w.filter(x => h.includes(x)).length * 2 + (e.s === L('Раздел', 'Бөлүк') ? 1 : 0) : 0, e]; }).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 8).map(x => x[1]);
}
function openSearch() {
  const d = $('#search');
  d.innerHTML = `<form method="dialog"><label for="q">${L('Поиск по сайту', 'Сайттан издөө')}</label><div class="qrow"><input class="inp" id="q" type="text" enterkeyhint="search" autocomplete="off" placeholder="${L('Например, вклад с пополнением', 'Мисалы, аманат')}"><button class="btn line" type="button" id="qx">${L('Закрыть', 'Жабуу')}</button></div></form><p class="small" id="qn" role="status"></p><ul id="qr"></ul>`;
  const go = () => { const v = $('#q').value, r = v.trim() ? find(v) : ['vklady', 'kredity', 'otdeleniya', 'voprosy'].map(k => index().find(e => e.k === k));
    $('#qn').textContent = !v.trim() ? L('Часто ищут', 'Көп изделет') : r.length ? L('Найдено:', 'Табылды:') + ' ' + r.length : L('Ничего не нашли. Попробуйте другое слово или позвоните:', 'Эч нерсе табылган жок. Башка сөз жазыңыз же чалыңыз:') + ' ' + DATA.phones[0];
    $('#qr').innerHTML = r.map((e, i) => `<li><a href="${url(e.k)}" data-r="${i}"><strong>${esc(e.h)}</strong><span>${esc(e.s)}</span></a></li>`).join('');
    $$('[data-r]', d).forEach(a => a.onclick = ev => { ev.preventDefault(); const e = r[a.dataset.r]; if (e.loan) S.loan = e.loan; if (e.place !== undefined) { S.place = e.place; S.map = 'all'; } S.faq = e.faq ?? null; if (site) { const q = {}; for (const x of ['loan', 'place', 'faq']) if (e[x] !== undefined) q[x] = e[x]; location.href = url(e.k, Object.keys(q).length ? q : null) + (e.to ? '#' + e.to : ''); return; } d.close(); if (location.hash === '#' + e.k) page(); else location.hash = e.k; setTimeout(() => { const el = e.to ? $('#' + e.to) : e.faq !== undefined ? $('#faq' + e.faq) : null; if (el) el.scrollIntoView({ block: 'center' }); }, 60); }); };
  $('#q').oninput = go; $('form', d).onsubmit = e => { e.preventDefault(); const a = $('[data-r]', d); if (a && $('#q').value.trim()) a.click(); }; $('#qx').onclick = () => d.close(); go(); d.showModal(); $('#q').focus();
}
const faqList = (k, open) => DATA.faq.map((f, i) => [f, i]).filter(([f]) => !k || f[0] === k).map(([f, i]) => `<details id="faq${i}"${open === i ? ' open' : ''}><summary>${P(f[1])}</summary><p>${P(f[2])}</p>${k ? '' : `<p><a href="#${f[0]}">${P(PAGES[f[0]].t)}</a></p>`}</details>`).join('');
const faqBand = k => `<section class="band"><div class="two top"><div><h2>${L('Частые вопросы', 'Көп берилүүчү суроолор')}</h2><p style="margin-top:18px"><a href="#voprosy">${L('Все вопросы', 'Бардык суроолор')}</a></p></div><div class="faq">${faqList(k)}</div></div></section>`;

// Отправка форм. API есть только в сборке для server.mjs, иначе данные никуда не уходят
const API = site?.api;
const formNote = () => API ? L('Демонстрация: запись сохранится на тестовом сервере и в банк не попадёт. Не вводите настоящие данные.', 'Демонстрация: жазуу тесттик серверде сакталат, банкка жетпейт. Чыныгы маалымат киргизбеңиз.', 'Demo: the entry is saved on a test server and does not reach the bank. Do not enter real data.') : L('Это концепт: введённые данные никуда не отправляются.', 'Бул концепт: киргизилген маалымат эч жакка жөнөтүлбөйт.');
async function send(f, kind, data) {
  if (!API) return { id: null };
  const b = $('button.btn', f), e = $('.sent-e', f); b.disabled = true; e.textContent = '';
  try {
    const x = await fetch(site.up + API + kind, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...data, lang, website: $('[name=website]', f).value }) });
    if (x.ok) return await x.json();
    e.textContent = x.status === 429 ? L('Слишком много попыток. Попробуйте через несколько минут.', 'Өтө көп аракет. Бир нече мүнөттөн кийин кайталаңыз.', 'Too many attempts. Try again in a few minutes.') : L('Проверьте поля и отправьте ещё раз.', 'Талааларды текшерип, кайра жөнөтүңүз.', 'Check the fields and send again.');
  } catch { e.textContent = L('Нет связи с сервером. Данные остались в форме, попробуйте ещё раз.', 'Сервер менен байланыш жок. Маалымат формада калды, кайра аракет кылыңыз.', 'No connection to the server. Your data is still in the form, try again.'); }
  b.disabled = false; return null;
}
function accepted(f, id, text) { f.parentNode.innerHTML = rel(`<div class="panel done" tabindex="-1" id="done"><h2>${L('Принято, номер', 'Кабыл алынды, номери', 'Received, number')} ${+id}</h2><p class="lead" style="margin:14px 0 22px">${text} ${L('Это демонстрация, в банк запись не попала.', 'Бул демонстрация, жазуу банкка жеткен жок.', 'This is a demo, the bank did not receive it.')}</p><a class="btn" href="#home">${L('На главную', 'Башкы бетке')}</a></div>`); $('#done').focus(); }
const formEnd = () => `<p class="err sent-e" role="alert"></p><label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label><p class="small">${formNote()}</p>`;

/* Заявка */
const REG = [['Бишкек', 'Бишкек'], ['Ош', 'Ош'], ['Чуйская область', 'Чүй облусу'], ['Таласская область', 'Талас облусу'], ['Иссык-Кульская область', 'Ысык-Көл облусу'], ['Нарынская область', 'Нарын облусу'], ['Джалал-Абадская область', 'Жалал-Абад облусу'], ['Ошская область', 'Ош облусу'], ['Баткенская область', 'Баткен облусу']];
function applyPage() {
  const a = S.apply || { loan: 'cash', sum: 100000, term: 12 }, l = DATA.loans.find(x => x.key === a.loan);
  return `<section class="band"><div class="two top"><div>${ART[l.key] ? `<div class="lart">${art(l.key)}</div>` : ''}<h1>${L('Заявка на кредит', 'Насыяга арыз')}</h1><p class="lead" style="margin:20px 0 30px">${P(l.name)}: ${n(a.sum)} ${L('сом на', 'сом,')} ${mon(a.term)}. <a href="#kredity">${L('Изменить', 'Өзгөртүү')}</a></p><ol class="steps" style="padding:0"><li>${L('Вы оставляете контакты', 'Байланыш маалыматыңызды калтырасыз')}</li><li>${L('Сотрудник звонит и называет список документов', 'Кызматкер чалып, документтердин тизмесин айтат')}</li><li>${L('Банк рассматривает заявку 1–3 рабочих дня', 'Банк арызды 1–3 жумуш күнүндө карайт')}</li></ol></div>
  <div><form id="ap" novalidate>
  <div><label for="fio">${L('Фамилия, имя, отчество', 'Фамилиясы, аты, атасынын аты')}</label><input class="inp" id="fio" autocomplete="name"><p class="err" id="fio-e"></p></div>
  <div class="pair"><div><label for="dob">${L('Дата рождения', 'Туулган күнү')}</label><input class="inp" id="dob" type="date" autocomplete="bday"><p class="err" id="dob-e"></p></div><div><label for="tel">${L('Телефон', 'Телефон')}</label><input class="inp" id="tel" type="tel" autocomplete="tel" placeholder="+996 ___ ______"><p class="err" id="tel-e"></p></div></div>
  <div><label for="reg">${L('Где вы живёте', 'Кайда жашайсыз')}</label><select id="reg">${REG.map(r => `<option value="${r[0]}">${P(r)}`).join('')}</select></div>
  <div><label class="ok"><input type="checkbox" id="agree"><span>${L('Согласен на обработку персональных данных', 'Жеке маалыматтарымды иштетүүгө макулмун')}</span></label><p class="err" id="agree-e"></p></div>
  <button class="btn">${L('Отправить заявку', 'Арызды жөнөтүү')}</button>${formEnd()}</form></div></div></section>`;
}
function age(s, now = new Date()) { const [y, m, d] = s.split('-').map(Number); return now.getFullYear() - y - (now.getMonth() + 1 < m || now.getMonth() + 1 === m && now.getDate() < d ? 1 : 0); }
function bindApply() {
  const f = $('#ap'); if (!f) return;
  f.onsubmit = async e => {
    e.preventDefault(); const v = i => $('#' + i).value.trim(), tel = v('tel').replace(/\D/g, ''), bad = {};
    if (v('fio').split(/\s+/).length < 2) bad.fio = L('Напишите фамилию и имя', 'Фамилияңызды жана атыңызды жазыңыз');
    if (!v('dob') || age(v('dob')) > 110) bad.dob = L('Укажите дату рождения', 'Туулган күнүңүздү көрсөтүңүз'); else if (age(v('dob')) < 18) bad.dob = L('Заявку можно подать с 18 лет', 'Арызды 18 жаштан берүүгө болот');
    if (!/^(996\d{9}|0\d{9})$/.test(tel)) bad.tel = L('Номер в формате +996 и 9 цифр', 'Номер: +996 жана 9 сан');
    if (!$('#agree').checked) bad.agree = L('Без согласия банк не сможет вам позвонить', 'Макулдугуңузсуз банк чала албайт');
    ['fio', 'dob', 'tel', 'agree'].forEach(i => { $('#' + i + '-e').textContent = bad[i] || ''; $('#' + i).setAttribute('aria-invalid', !!bad[i]); $('#' + i).setAttribute('aria-describedby', i + '-e'); });
    const first = Object.keys(bad)[0]; if (first) return $('#' + first).focus();
    const a = S.apply || { loan: 'cash', sum: 100000, term: 12 }, ok = await send(f, 'apply', { ...a, name: v('fio'), born: v('dob'), phone: tel, region: v('reg'), agree: true }); if (!ok) return;
    if (ok.id) { accepted(f, ok.id, L('Сотрудник увидит её в списке заявок.', 'Кызматкер аны арыздардын тизмесинен көрөт.', 'Staff will see it in their list.')); return; }
    f.parentNode.innerHTML = rel(`<div class="panel" style="background:var(--sky);box-shadow:none" tabindex="-1" id="done"><h2>${L('Так выглядит принятая заявка', 'Кабыл алынган арыз ушундай көрүнөт')}</h2><p class="lead" style="margin:16px 0 24px">${L('Это концепт, поэтому в банк ничего не ушло. Настоящую заявку можно оставить по телефону ', 'Бул концепт, банкка эч нерсе жөнөтүлгөн жок. Чыныгы арызды телефон аркылуу бериңиз: ')}${DATA.phones[0]}.</p><a class="btn" href="#home">${L('На главную', 'Башкы бетке')}</a></div>`); $('#done').focus();
  };
}

const safe = () => `<section class="band safe"><div class="two"><div><h2>${L('Банк никогда не спросит код из SMS', 'Банк SMSтеги кодду эч качан сурабайт')}</h2><p class="lead" style="margin:18px 0 0">${L('Если просят код, пароль или перевод на «безопасный счёт», положите трубку и перезвоните нам.', 'Код, сырсөз же «коопсуз эсепке» которууну сурашса, трубканы коюп, бизге кайра чалыңыз.')}</p></div><ul class="ticks"><li>${L('Не называйте код из SMS и CVV карты', 'SMSтеги кодду жана картанын CVV кодун айтпаңыз')}</li><li>${L('Не ставьте приложения по просьбе звонящего', 'Чалган адамдын өтүнүчү менен тиркеме орнотпоңуз')}</li><li>${L('Звоните сами:', 'Өзүңүз чалыңыз:')} <a href="tel:+996312902902">${DATA.phones[0]}</a></li></ul></div></section>`;

const newsLi = x => `<li><time datetime="${x.id}">${x.date}</time><a href="#novost-${x.id}">${P(x.t)}</a></li>`;const bankCard = () => `<div class="card" role="img" aria-label="${L('Концепт дизайна карты «Элкарт»', '«Элкарт» картасынын дизайн концепти')}"><div class="row">${C ? word() : `<strong>${L('Толубай Банк', 'Толубай Банк')}</strong>`}</div><div class="chip"></div><div class="row"><span>9417 •••• •••• 0000</span><strong>${L('Элкарт', 'Элкарт')}</strong></div></div>`;
const cardFacts = () => `<dl class="facts"><div><dt>3%</dt><dd>${L('годовых на остаток, каждый месяц', 'калдыкка жылдык, ай сайын')}</dd></div><div><dt>230 ${L('сом', 'сом')}</dt><dd>${L('выпуск карты с чипом', 'чиптүү картаны чыгаруу')}</dd></div><div><dt>${D('0,4')}%</dt><dd>${L('снятие в сети банка, 0,6% в других', 'банктын тармагында накталай алуу, башкаларда 0,6%')}</dd></div></dl>`;

const phone = () => `<div><div class="phone" role="img" aria-label="${L('Концепт главного экрана приложения', 'Тиркеменин башкы экранынын концепти')}"><div class="scr"><p class="pt">${L('Главная', 'Башкы бет')}</p><div class="bal"><span>${L('Элкарт', 'Элкарт')} •• 0000</span><b>${n(48250)} ${L('сом', 'сом')}</b></div><div class="acts">${[['M4 12h15M13 6l6 6-6 6', L('Перевод', 'Которуу')], ['M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2z', 'QR'], ['M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', L('Платежи', 'Төлөмдөр')]].map(x => `<div><svg viewBox="0 0 24 24"><path d="${x[0]}"/></svg>${x[1]}</div>`).join('')}</div><ul>${[[L('Вклад «Живите богато»', '«Живите богато» аманаты'), 200000], [L('Счёт в долларах', 'Доллардагы эсеп'), 1200, '$'], [L('Кредит, платёж 15 января', 'Насыя, төлөм 15-январь'), 9408]].map(x => `<li><span>${x[0]}</span><b>${n(x[1])} ${x[2] || L('сом', 'сом')}</b></li>`).join('')}</ul></div></div><p class="small" style="text-align:center;margin-top:16px">${L('Концепт нового приложения, суммы для примера', 'Жаңы тиркеменин концепти, суммалар мисал үчүн')}</p></div>`;

// Рисунки продуктов, 200×130, цвет задаёт плитка
const ART = {
  home: '<path fill="var(--a)" d="M28 62L100 14l72 48v68H28z"/><path fill="var(--b)" d="M100 14l72 48v68h-72z"/><path fill="var(--c)" d="M14 66L100 6l86 60-9 12-77-53-77 53z"/><path fill="var(--w)" d="M46 72h30v28H46zM124 72h30v28h-30z"/><path fill="var(--c)" d="M86 84h28v46H86z"/><circle cx="107" cy="108" r="2.6" fill="var(--w)"/>',
  secured: '<path fill="var(--a)" d="M8 84q2-18 26-21l24-3 22-26q6-7 16-7h40q12 0 18 9l14 24q24 4 26 22v24H8z"/><path fill="var(--b)" d="M8 92h186v14H8z"/><path fill="var(--w)" d="M76 60l15-18q3-4 9-4h14v22zM122 38h14q7 0 10 5l9 17h-33z"/><circle cx="52" cy="106" r="20" fill="var(--c)"/><circle cx="150" cy="106" r="20" fill="var(--c)"/><circle cx="52" cy="106" r="8" fill="var(--w)"/><circle cx="150" cy="106" r="8" fill="var(--w)"/>',
  cash: '<path fill="var(--b)" d="M42 34q0-18 18-18h80q18 0 18 18v52H42z"/><path fill="var(--a)" d="M20 62q0-13 13-13t13 13v20h108V62q0-13 13-13t13 13v44q0 8-8 8H28q-8 0-8-8z"/><path fill="var(--w)" d="M46 74h53v18H46zM101 74h53v18h-53z"/><path fill="var(--c)" d="M34 114h8v14h-8zM158 114h8v14h-8z"/>'
};
const art = k => `<svg class="art" viewBox="0 0 200 130" aria-hidden="true">${ART[k]}</svg>`;
// Четыре главных дела клиента, сразу под первым экраном
const tasks = () => { const [on, s] = status(DATA.offices[0]); return `<section class="tasks" aria-label="${L('Главные дела', 'Негизги иштер')}">${[
  ['#vklady', L('Открыть вклад', 'Аманат ачуу'), L('до 14,5% годовых', 'жылдык 14,5%га чейин')], ['#kredity', L('Взять кредит', 'Насыя алуу'), L('от 16% годовых', 'жылдык 16%дан')],
  ['#perevody', L('Отправить перевод', 'Акча которуу'), L('комиссия 1,5%', 'комиссия 1,5%')], ['#otdeleniya', L('Прийти в банк', 'Банкка келүү'), `<span class="dot${on ? ' on' : ''}"></span>${s}`]
].map(x => `<a href="${x[0]}"><strong>${x[1]}</strong><span>${x[2]}</span></a>`).join('')}</section>`; };

const term = () => `<svg class="term" viewBox="0 0 220 330" aria-hidden="true"><path fill="#fff" d="M52 8h116l-6 74H58z"/><path fill="#c9dcf0" d="M70 26h70v7H70zM70 42h50v7H70zM70 58h80v7H70z"/><rect x="24" y="74" width="172" height="250" rx="26" fill="#071a36"/><rect x="42" y="94" width="136" height="84" rx="10" fill="#d9e9f8"/><path fill="none" stroke="#1b5cab" stroke-width="7" stroke-linecap="round" d="M92 120q14 16 0 32M108 112q24 24 0 48M124 104q34 32 0 64"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<rect x="${46 + i % 3 * 46}" y="${194 + (i / 3 | 0) * 28}" width="36" height="20" rx="6" fill="#335b8c"/>`).join('')}<rect x="46" y="284" width="60" height="22" rx="7" fill="#d8321f"/><rect x="114" y="284" width="60" height="22" rx="7" fill="#2a9d6c"/></svg>`;
const howLoan = () => `<section class="band sky"><div class="two top"><h2>${L('Как получить кредит', 'Насыяны кантип алса болот')}</h2><ol class="steps" style="padding:0"><li>${L('Рассчитайте платёж и оставьте заявку', 'Төлөмдү эсептеп, арыз калтырыңыз')}</li><li>${L('Принесите документы в отделение', 'Документтерди бөлүмгө алып келиңиз')}</li><li>${L('Через 1–3 рабочих дня банк назовёт решение и точную ставку', '1–3 жумуш күнүндө банк чечимин жана так ченди айтат')}</li></ol></div></section>`;

const MON = () => L('январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь', 'январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь', 'January February March April May June July August September October November December').split(' ');
const pdf = (u, x) => `<a class="pdf" href="${DATA.files}financial-reports/${u}">${x}</a>`;
const byTerm = a => a.map(([m, r]) => `<span class="nb">${m} ${L('мес.', 'ай', 'mo.')} ${pct(r)}</span>`).join(', ');
const tab = (h, rows) => `<div class="wrap"><table class="tf">${h.length ? `<thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(x => `<tr>${x.map(y => `<td>${y}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
// Сводная таблица ставок «Живите богато» по всем валютам
const depTable = () => { const all = { ...Object.fromEntries(Object.entries(DATA.deposit).map(([c, d]) => [c, Object.fromEntries(DATA.terms.map((m, i) => [m, d.rates[i]?.[0]]))])), ...Object.fromEntries(Object.entries(DATA.depMore).map(([c, a]) => [c, Object.fromEntries(a)])) };
return tab([L('Срок', 'Мөөнөтү'), ...Object.keys(all)], DATA.terms.map(m => [m, ...Object.values(all).map(a => a[m] === undefined ? '—' : n(a[m], a[m] % 1 ? (a[m] * 10 % 1 ? 2 : 1) : 0))])).replace('class="tf"', 'class="tf dt"'); };
const newsPage = x => `<section class="band"><article class="art-n"><p><a href="#novosti">${L('Все новости', 'Бардык жаңылыктар', 'All news')}</a></p><h1>${P(x.t)}</h1><p class="small"><time datetime="${x.id}">${x.date}</time></p>${x.b.map(b => b[0] === 'p' ? `<p>${P(b[1])}</p>` : b[0] === 'h' ? `<h2>${P(b[1])}</h2>` : b[0] === 'l' ? `<ul class="ticks">${b[1].map(y => `<li>${P(y)}</li>`).join('')}</ul>` : `<p><a class="pdf" href="${DATA.files}${b[1]}">${P(b[2])}</a></p>`).join('')}</article></section>`;

const heroA = () => `<section class="band blue hero scene"><div><h1>${L('Вклад до 14,5% годовых в сомах', 'Жылдык 14,5%га чейинки аманат, сом менен')}</h1><p class="lead">${L('Проценты можно получать каждый месяц. Открыть вклад можно от 1 000 сом.', 'Пайыздарды ай сайын алсаңыз болот. Аманатты 1 000 сомдон ачууга болот.')}</p><div class="row"><a class="btn alt" href="#vklady">${L('Сравнить вклады', 'Аманаттарды салыштыруу')}</a></div></div>${depCalc()}</section>`;
// Ставка в заголовке меняется вместе со сроком в калькуляторе
const heroB = () => `<section class="band heroB"><h1><span>${L('Вклад в сомах, годовых', 'Сом менен аманат, жылдык', 'Som deposit, a year')}</span><b id="bigrate">${pct(14.5)}</b></h1>${depCalc()}</section>`;

// Круг наполняется вместе со сроком. Полный круг и есть логотип
const heroC = () => `<section class="band heroC"><div class="hc"><h1>${L('Вклад «Толук» в сомах, годовых', 'Сом менен «Толук» аманаты, жылдык', 'Toluk deposit in som, a year')}<b id="bigrate">${pct(14.5)}</b></h1><div class="disc" aria-hidden="true"><i id="level"></i></div><p class="lead">${L('Чем дольше срок, тем полнее круг. Проценты можно получать каждый месяц.', 'Мөөнөт узарган сайын тегерек толот. Пайыздарды ай сайын алсаңыз болот.', 'The longer the term, the fuller the circle. Interest can be paid monthly.')}</p></div>${depCalc()}</section>`;

const PAGES = {
  home: { nav: null, t: ['Главная', 'Башкы бет'], calc: ['cash'], html: () => `${C ? heroC() : B ? heroB() : heroA()}
    ${tasks()}
    ${fxBlock()}
    <section class="band"><div class="head"><h2>${L('Кредит с решением за 1–3 дня', 'Чечими 1–3 күндө чыккан насыя')}</h2><p class="lead">${L('Дни рабочие. Комиссии за рассмотрение и выдачу нет.', 'Жумуш күндөрү. Кароо жана берүү комиссиясы жок.')}</p></div><div class="tiles">${[['home','dk'],['secured',''],['cash','rd']].map(([k, c]) => { const l = DATA.loans.find(x => x.key === k); return `<a class="tile ${c}" href="#kredity" data-go="${k}"><h3>${P(l.name)}</h3>${art(k)}<p>${P(l.about)}</p><b>${L('от', '')} ${l.rate[0]}%${L('', 'дан')}</b></a>`; }).join('')}</div></section>
    <section class="band blue cardband"><div class="two"><div>${bankCard()}</div><div><h2>${L('Карта «Элкарт» с процентом на остаток', 'Калдыгына пайыз кошулган «Элкарт» картасы')}</h2><div style="margin:28px 0">${cardFacts()}</div><a class="btn alt" href="#karta">${L('Подробнее о карте', 'Карта тууралуу')}</a></div></div></section>
    <section class="band sky"><div class="two"><div><h2>${L('Платежи, QR и кредит в телефоне', 'Телефондогу төлөмдөр, QR жана насыя')}</h2><p class="lead" style="margin:18px 0 26px">${L('Подключение и обслуживание бесплатно.', 'Туташуу жана тейлөө акысыз.')}</p><a class="btn line" href="#onlayn">${L('Как подключить', 'Кантип туташса болот')}</a></div>${phone()}</div></section>
    ${safe()}
    <section class="band"><div class="two top"><div><h2>${L('Свой банк в Бишкеке с 1996 года', '1996-жылдан бери Бишкектеги өз банкыңыз')}</h2><p class="lead" style="margin:18px 0 26px">${L('Банк основали 14 человек. Сегодня у него пять отделений в городе и лицензия Национального банка № 032.', 'Банкты 14 адам негиздеген. Бүгүн шаарда беш бөлүмү жана Улуттук банктын № 032 лицензиясы бар.')}</p><a class="btn line" href="#bank">${L('О банке', 'Банк жөнүндө')}</a></div><div><h3 style="margin-bottom:12px">${L('Новости', 'Жаңылыктар')}</h3><ul class="news">${DATA.news.slice(0, 3).map(newsLi).join('')}</ul><p style="margin-top:16px"><a href="#novosti">${L('Все новости', 'Бардык жаңылыктар', 'All news')}</a></p></div></div></section>` },
  vklady: { t: ['Вклады', 'Аманаттар'], html: () => `
    <section class="band blue hero scene p-vk"><div><h1>${L('Вклады', 'Аманаттар')}</h1><p class="lead">${L('Выберите валюту, сумму и срок. Ставка в расчёте меняется вместе со сроком, как в тарифах банка.', 'Валютаны, сумманы жана мөөнөттү тандаңыз. Чен банктын тарифиндей мөөнөткө жараша өзгөрөт.')}</p></div>${depCalc(true)}</section>
    <section class="band"><h2 style="margin-bottom:28px">${L('Все вклады в сомах', 'Сом менен бардык аманаттар')}</h2><ul class="list dep">${DATA.deposits.map(d => `<li><b>${d.fixed ? '' : `<small>${L('до ', '')}</small>`}${D(d.rate)}%</b><div><h3>${P(d.name)}</h3><p>${P(d.for)}</p></div><p class="small">${P(d.term)}, ${P(d.min)}<br>${P(d.top)}</p><a href="#tarify">${L('Ставки по срокам', 'Мөөнөт боюнча чендер', 'Rates by term')}</a></li>`).join('')}</ul></section>${faqBand('vklady')}${safe()}` },
  kredity: { t: ['Кредиты', 'Насыялар'], calc: ['cash', 'secured', 'home'], html: () => `
    <section class="band blue hero scene p-kr"><div><h1>${L('Кредит с понятным платежом', 'Төлөмү түшүнүктүү насыя')}</h1><p class="lead">${L('Показываем платёж по нижней и верхней ставке. Точную ставку банк назовёт после рассмотрения.', 'Төлөмдү эң төмөнкү жана эң жогорку чен менен көрсөтөбүз. Так ченди банк карап чыккандан кийин айтат.')}</p></div>${loanCalc(['cash', 'secured', 'home'])}</section><section class="band" id="linfo"></section>${howLoan()}${faqBand('kredity')}${safe()}` },
  karta: { t: ['Карта', 'Карта'], html: () => `
    <section class="band blue"><div class="two"><div><h1>${L('Карта «Элкарт»', '«Элкарт» картасы')}</h1><p class="lead" style="margin:20px 0 32px">${L('Платите в магазинах, переводите на карты других банков и получайте 3% годовых на остаток.', 'Дүкөндөрдө төлөңүз, башка банктардын карталарына которуңуз жана калдыкка жылдык 3% алыңыз.')}</p>${cardFacts()}</div><div class="pay">${term()}${bankCard()}</div></div></section>
    <section class="band"><div class="two top"><div><h2 style="margin-bottom:24px">${L('Как получить', 'Кантип алса болот')}</h2><ol class="steps" style="padding:0"><li>${L('Придите в отдел платёжных карт с паспортом', 'Паспорт менен төлөм карталар бөлүмүнө келиңиз')}</li><li>${L('Заполните анкету и подпишите договор', 'Анкетаны толтуруп, келишимге кол коюңуз')}</li><li>${L('Оплатите выпуск карты', 'Картаны чыгаруу акысын төлөңүз')}</li></ol></div><div><h2 style="margin-bottom:18px">${L('Тарифы', 'Тарифтер')}</h2><table><tbody>${[[L('Карта с чипом', 'Чиптүү карта'), `230 ${L('сом', 'сом')}`], [L('Карта с магнитной полосой', 'Магниттик тилкелүү карта'), `120 ${L('сом', 'сом')}`], [L('Ведение счёта в год', 'Эсепти жылдык тейлөө'), `100 ${L('сом', 'сом')}`], [L('Пополнение', 'Толуктоо'), L('бесплатно', 'акысыз')], [L('Выписка до 3 месяцев', '3 айга чейинки көчүрмө'), `5 ${L('сом', 'сом')}`]].map(r => `<tr><td style="font-weight:400">${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table><p class="small" style="margin-top:14px">${L('Тарифы с сайта банка на', 'Банктын сайтындагы тарифтер,')} ${DATA.date}</p></div></div></section>${faqBand('karta')}${safe()}` },
  perevody: { t: ['Переводы', 'Которуулар'], html: () => `
    <section class="band blue hero scene p-pe"><div><h1>${L('Перевод за границу без счёта в банке', 'Банктагы эсепсиз чет өлкөгө которуу')}</h1><p class="lead">${L('«Золотая Корона» работает в 70+ странах. Для отправки приходите в отделение с паспортом.', '«Золотая Корона» 70тен ашык өлкөдө иштейт. Жөнөтүү үчүн бөлүмгө паспорт менен келиңиз.')}</p></div>
    <form class="panel" id="zk" style="display:block"><h3>${L('Сколько стоит перевод', 'Которуу канча турат')}</h3><div class="conv" style="margin-top:20px"><div><label class="lab" for="za">${L('Получатель получит', 'Алуучу алат')}</label><input class="num" id="za" inputmode="decimal" value="10 000" autocomplete="off"></div><select id="zc" aria-label="${L('Валюта', 'Валюта')}"><option value="RUB">RUB<option value="USD">USD<option value="EUR">EUR</select></div>
    <dl class="res" aria-live="polite"><div><dt>${L('Вы заплатите', 'Сиз төлөйсүз')}</dt><dd class="big" id="zt"></dd></div><div><dt>${L('Комиссия 1,5%', 'Комиссия 1,5%')}</dt><dd id="zf"></dd></div></dl><a class="btn" href="#otdeleniya">${L('Найти отделение', 'Бөлүмдү табуу')}</a><p class="small note">${L('Комиссия с сайта банка. Окончательную сумму назовёт кассир.', 'Комиссия банктын сайтынан. Акыркы сумманы кассир айтат.')}</p></form></section>
    <section class="band"><h2 style="margin-bottom:24px">${L('Другие способы', 'Башка жолдор')}</h2><ul class="list off">${[
      [L('На карту «Элкарт»', '«Элкарт» картасына'), L('В приложении, на карты любых банков Кыргызстана', 'Тиркемеде, Кыргызстандын бардык банктарынын карталарына'), '#onlayn', L('Онлайн-банк', 'Онлайн-банк')],
      [L('На счёт в другом банке КР', 'КРдеги башка банктын эсебине'), L('Клиринг 10 сом, срочный гросс 130 сом', 'Клиринг 10 сом, шашылыш гросс 130 сом'), '#onlayn', L('Онлайн-банк', 'Онлайн-банк')],
      ['SWIFT', L('До 20 000 $: 20 $ и 0,1% за обналичивание. До 5 млн ₽: 450 сом', '20 000 $га чейин: 20 $ жана накталай үчүн 0,1%. 5 млн ₽га чейин: 450 сом'), '#tarify', L('Все тарифы', 'Бардык тарифтер')]
    ].map(r => `<li><h3>${r[0]}</h3><p>${r[1]}</p><a href="${r[2]}">${r[3]}</a></li>`).join('')}</ul></section>
    <section class="band sky"><div class="two top"><div><h2>${L('Сейф для документов и ценностей', 'Документтер жана баалуу буюмдар үчүн сейф')}</h2><p class="lead" style="margin-top:16px">${L('Чем дольше срок, тем дешевле сутки. Есть и ячейки крупнее, до 300 мм в высоту.', 'Мөөнөт узарган сайын суткасы арзандайт. Бийиктиги 300 ммге чейинки чоң ячейкалар да бар.')}</p><p style="margin-top:16px"><a href="#tarify">${L('Все размеры и цены', 'Бардык өлчөмдөр жана баалар')}</a></p></div><div><table><thead><tr><th>${L('Высота', 'Бийиктиги')}</th><th>${L('до 30 дней', '30 күнгө чейин')}</th><th>31–90</th><th>91–180</th><th>181+</th></tr></thead><tbody>${DATA.safes.map(r => `<tr><td>${r[0]} ${L('мм', 'мм')}</td>${r.slice(1).map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="small" style="margin-top:12px">${L('Сом за сутки', 'Суткасына сом')}</p></div></div></section>${faqBand('perevody')}${safe()}` },
  onlayn: { t: ['Онлайн-банк', 'Онлайн-банк'], html: () => `
    <section class="band blue scene p-on"><div class="two"><div><h1>${L('Банк в телефоне и на компьютере', 'Телефондогу жана компьютердеги банк')}</h1><p class="lead" style="margin:20px 0 28px">${L('Подключение и обслуживание бесплатно.', 'Туташуу жана тейлөө акысыз.')}</p><div class="row"><a class="btn alt" href="${DATA.bank}">${L('Войти в интернет-банкинг', 'Интернет-банкингге кирүү')}</a><a class="btn" href="${DATA.appStore}">${L('Приложение для iPhone', 'iPhone үчүн тиркеме')}</a></div></div>${phone()}</div></section>
    <section class="band"><div class="two top"><div><h2 style="margin-bottom:20px">${L('Что можно сделать', 'Эмне кылса болот')}</h2><ul class="ticks">${[L('Перевести на карту «Элкарт» любого банка', 'Каалаган банктын «Элкарт» картасына которуу'), L('Оплатить по QR-коду', 'QR-код менен төлөө'), L('Погасить кредит и посмотреть график', 'Насыяны төлөө жана графикти көрүү'), L('Оплатить коммунальные услуги, налоги и штрафы', 'Коммуналдык кызматтарды, салыктарды жана айыптарды төлөө'), L('Обменять валюту', 'Валюта алмаштыруу'), L('Получить выписку', 'Көчүрмө алуу')].map(x => `<li>${x}</li>`).join('')}</ul></div>
    <div><h2 style="margin-bottom:24px">${L('Как подключить', 'Кантип туташса болот')}</h2><ol class="steps" style="padding:0"><li>${L('Откройте счёт в отделении', 'Бөлүмдөн эсеп ачыңыз')}</li><li>${L('Подайте заявку на интернет-банкинг', 'Интернет-банкингге арыз бериңиз')}</li><li>${L('Подпишите договор и получите доступ', 'Келишимге кол коюп, мүмкүнчүлүк алыңыз')}</li></ol><a class="btn line" style="margin-top:28px" href="#otdeleniya">${L('Найти отделение', 'Бөлүмдү табуу')}</a></div></div></section>${faqBand('onlayn')}${safe()}` },
  bank: { nav: 0, t: ['О банке', 'Банк жөнүндө'], html: () => `
    <section class="band blue scene p-ba"><h1>${L('Толубай Банк: работаем с 1996 года', 'Толубай Банк: 1996-жылдан бери иштейбиз')}</h1><p class="lead" style="margin:20px 0 40px">${L('24 января 1996 года четырнадцать единомышленников создали «Толубай» с капиталом 5 млн сом.', '1996-жылдын 24-январында он төрт пикирлеш 5 млн сом капитал менен «Толубайды» түзгөн.')}</p><dl class="facts"><div><dt>${n(DATA.report.assets, 2)} ${L('млрд сом', 'млрд сом')}</dt><dd>${L('активы', 'активдер')}</dd></div><div><dt>${n(DATA.report.equity, 2)} ${L('млрд сом', 'млрд сом')}</dt><dd>${L('собственный капитал', 'өздүк капитал')}</dd></div><div><dt>№ 032</dt><dd>${L('лицензия Национального банка', 'Улуттук банктын лицензиясы')}</dd></div></dl><p class="small" style="margin-top:22px">${L('Отчётность на', 'Отчёттуулук,')} ${DATA.report.date}</p></section>
    <section class="band"><div class="two top"><div><h2 style="margin-bottom:20px">${L('Отчёты и документы', 'Отчёттор жана документтер')}</h2><ul class="ticks">${[['#dokumenty', L('Отчёты с 2018 года', '2018-жылдан берки отчёттор', 'Reports since 2018')], ['#tarify', L('Тарифы', 'Тарифтер')], ['#novosti', L('Новости', 'Жаңылыктар')], ['#vakansii', L('Вакансии', 'Бош орундар', 'Vacancies')], ['#imushchestvo', L('Имущество на продажу', 'Сатылуучу мүлк', 'Property for sale')]].map(x => `<li><a href="${x[0]}">${x[1]}</a></li>`).join('')}</ul></div><div><h2 style="margin-bottom:20px">${L('Жалоба, вопрос или благодарность', 'Арыз, суроо же ыраазычылык')}</h2><p class="lead">${L('Напишите банку или придите на личный приём к руководству.', 'Банкка жазыңыз же жетекчиликтин жеке кабылдоосуна келиңиз.')}</p><div class="row" style="margin-top:22px"><a class="btn" href="#obrashchenie">${L('Написать обращение', 'Кайрылуу жазуу')}</a><a href="${DATA.files}procedurajalobiobrashenii.pdf">${L('Как рассматривают обращения, PDF', 'Кайрылуулар кантип каралат, PDF')}</a></div></div></div></section>
    <section class="band sky"><h2 style="margin-bottom:24px">${L('Личный приём', 'Жеке кабылдоо')}</h2><ul class="list off">${DATA.reception.map(r => `<li><h3>${A(r[1])}</h3><p>${P(r[0])}</p><p><strong>${P(r[2])}</strong>, ${r[3]}</p></li>`).join('')}</ul></section>` },
  biznes: { t: ['Бизнесу', 'Бизнеске'], calc: ['biz'], html: () => `
    <section class="band blue hero scene p-bi"><div><h1>${L('Счёт для бизнеса без платы за ведение', 'Бизнес үчүн акысыз тейленген эсеп')}</h1><p class="lead">${L('Открытие и обслуживание расчётного счёта бесплатно, для ИП и компаний.', 'ЖИ жана компаниялар үчүн эсеп ачуу жана тейлөө акысыз.')}</p><dl class="facts"><div><dt>10 ${L('сом', 'сом')}</dt><dd>${L('платёж по клирингу', 'клиринг төлөмү')}</dd></div><div><dt>130 ${L('сом', 'сом')}</dt><dd>${L('срочный платёж по гроссу', 'гросс боюнча шашылыш төлөм')}</dd></div></dl></div>${loanCalc(['biz'])}</section><section class="band" id="linfo"></section>
    <section class="band sky"><div class="two top"><h2>${L('Что ещё делает банк для компаний', 'Банк компаниялар үчүн дагы эмне кылат')}</h2><ul class="ticks"><li>${L('Международные платежи SWIFT', 'SWIFT эл аралык төлөмдөрү')}</li><li>${L('Обмен валюты и документарные операции', 'Валюта алмаштыруу жана документардык операциялар')}</li><li>${L('Зарплатный проект на картах «Элкарт»', '«Элкарт» карталарында эмгек акы долбоору')}</li><li>${L('Интернет-банкинг без абонентской платы', 'Абоненттик төлөмсүз интернет-банкинг')}</li></ul></div></section>` },
  otdeleniya: { t: ['Отделения', 'Бөлүмдөр'], html: () => `
    <section class="band blue mapband"><div class="head"><h1>${L('Пять отделений в Бишкеке', 'Бишкектеги беш бөлүм')}</h1></div>${mapBlock()}</section>
    <section class="band"><h2 style="margin-bottom:24px">${L('Отделения', 'Бөлүмдөр')}</h2>${offices()}<p class="small" style="margin-top:16px">${L('Статус считается по времени Бишкека, праздники не учтены. Воскресенье выходной.', 'Абал Бишкек убактысы менен эсептелет, майрамдар эске алынган эмес. Жекшемби дем алыш.')}</p></section>
    <section class="band sky"><h2 style="margin-bottom:24px">${L('Банкоматы и терминалы', 'Банкоматтар жана терминалдар')}</h2><ul class="pts">${DATA.points.map(p => `<li><span><strong>${A(p[0])}</strong><br>${A(p[1])}</span><span>${p[2]}</span></li>`).join('')}</ul></section>` },
  voprosy: { nav: 0, t: ['Вопросы', 'Суроолор'], html: () => `
    <section class="band blue"><h1>${L('Вопросы и ответы', 'Суроолор жана жооптор')}</h1><p class="lead" style="margin:18px 0 28px">${L('Ответы составлены по условиям с сайта банка.', 'Жооптор банктын сайтындагы шарттар боюнча түзүлдү.')}</p><button class="btn alt" data-search>${L('Поиск по сайту', 'Сайттан издөө')}</button></section>
    <section class="band"><div class="faq wide">${faqList('', S.faq)}</div></section>${safe()}` },
  novosti: { nav: 0, t: ['Новости', 'Жаңылыктар'], html: () => `
    <section class="band blue"><h1>${L('Новости банка', 'Банктын жаңылыктары', 'Bank news')}</h1></section>
    <section class="band"><ul class="news big">${DATA.news.map(newsLi).join('')}</ul><p class="small" style="margin-top:20px">${L('Новости коротко пересказаны по сайту банка, с 2024 года.', 'Жаңылыктар банктын сайты боюнча кыскача берилди, 2024-жылдан тарта.', "News since 2024, summarised from the bank's website.")}</p></section>${safe()}` },
  tarify: { nav: 0, t: ['Тарифы', 'Тарифтер'], html: () => `
    <section class="band blue"><h1>${L('Ставки и тарифы', 'Чендер жана тарифтер', 'Rates and fees')}</h1><p class="lead" style="margin-top:16px">${L('Все цифры на одной странице, по данным сайта банка на', 'Бардык сандар бир бетте, банктын сайты боюнча,', "All figures on one page, from the bank's website as of")} ${DATA.date}.</p></section>
    <section class="band"><h2>${L('Вклад «Живите богато»', '«Живите богато» аманаты')}</h2><p style="margin:12px 0 22px">${L('Ставка, % годовых. Срок в месяцах.', 'Чен, жылдык %. Мөөнөт ай менен.', 'Rate, % a year. Term in months.')}</p><div class="wrap">${depTable()}</div>
      <h3 style="margin:40px 0 14px">${L('Другие вклады в сомах', 'Сом менен башка аманаттар', 'Other deposits in som')}</h3>${tab([], [[L('Злато', 'Злато'), [[12, 12], [18, 12.5], [24, 13.25]]], [L('Детский', 'Балдар үчүн'), [[24, 12.75]]], [L('Для участников ВОВ и тружеников тыла', 'УАСтын катышуучулары жана тыл эмгекчилери үчүн'), [[6, 8], [9, 10], [12, 11], [15, 11.5], [18, 11.75], [24, 12]]], [L('Мое богатство', 'Мое богатство'), [[3, 3]]]].map(x => [x[0], byTerm(x[1])]))}</section>
    <section class="band sky"><h2 style="margin-bottom:22px">${L('Кредиты', 'Насыялар')}</h2>${tab([L('Кредит', 'Насыя'), L('Валюта', 'Валюта'), L('Ставка', 'Чен'), L('Эффективная', 'Эффективдүү')], [...DATA.loans.map(l => [P(l.name), 'KGS', l.rate.join('–') + '%', D(l.eff) + '%']), ...DATA.loanFx.map(x => [P(DATA.loans.find(l => l.key === x[0]).name), x[1], x[2] + '%', D(x[3]) + '%'])])}</section>
    <section class="band"><div class="two top"><div><h2 style="margin-bottom:22px">${L('Платежи со счёта', 'Эсептен төлөмдөр', 'Payments from an account')}</h2>${tab([], DATA.payFees.map(x => [P(x[0]), P(x[1])]))}</div><div><h2 style="margin-bottom:22px">${L('Карта «Элкарт»', '«Элкарт» картасы')}</h2>${tab([], [[L('Карта с чипом', 'Чиптүү карта'), `230 ${L('сом', 'сом')}`], [L('Карта с магнитной полосой', 'Магниттик тилкелүү карта'), `120 ${L('сом', 'сом')}`], [L('Ведение счёта в год', 'Эсепти жылдык тейлөө'), `100 ${L('сом', 'сом')}`], [L('Снятие в банкоматах банка', 'Банктын банкоматтарынан алуу', "Cash at the bank's ATMs"), D('0,4%')], [L('Снятие в других банках', 'Башка банктардан алуу', 'Cash at other banks'), D('0,6%')], [L('Пенсионерам: снятие в банке и в других банках', 'Пенсионерлерге: банктан жана башка банктардан алуу', 'Pensioners: cash here and at other banks'), D('0% / 0,3%')], [L('Выписка до 3 месяцев и до 12 месяцев', '3 айга жана 12 айга чейинки көчүрмө', 'Statement up to 3 and up to 12 months'), `5 / 15 ${L('сом', 'сом')}`]])}</div></div></section>
    <section class="band sky"><div class="two top"><div><h2>${L('Сейфовые ячейки', 'Сейф ячейкалары', 'Safe deposit boxes')}</h2><p style="margin:12px 0 22px">${L('Сом за сутки по сроку аренды в днях. Ширина и глубина 220 × 330 мм.', 'Ижара мөөнөтү (күн) боюнча суткасына сом. Туурасы жана тереңдиги 220 × 330 мм.', 'Som per day by rental term in days. Width and depth 220 × 330 mm.')}</p>${tab([L('Высота', 'Бийиктиги'), '0–30', '31–90', '91–180', '181+'], DATA.safesAll.map(x => [x[0] + ' ' + L('мм', 'мм'), ...x.slice(1)]))}<p class="small" style="margin-top:12px">${L('Залог за замок при утере ключа: 1 500 сом.', 'Ачкыч жоголсо, кулпу үчүн күрөө: 1 500 сом.', 'Lock deposit in case of a lost key: 1,500 som.')}</p></div>
      <div><h2>${L('Аккредитивы', 'Аккредитивдер', 'Letters of credit')}</h2><p style="margin:12px 0 22px">${L('Процент от суммы и минимум, как указано на сайте банка.', 'Суммадан пайыз жана минимум, банктын сайтында көрсөтүлгөндөй.', "Percentage of the amount and minimum, as listed on the bank's website.")}</p>${tab([L('Операция', 'Операция', 'Operation'), '%', L('Минимум', 'Минимум', 'Minimum')], DATA.lcFees.map(x => [P(x[0]), D(x[1]), lang === 'en' ? x[2].replace(' ', ',') : x[2]]))}</div></div></section>` },
  dokumenty: { nav: 0, foot: 1, t: ['Документы', 'Документтер', 'Documents'], html: () => `
    <section class="band blue"><h1>${L('Отчёты и документы', 'Отчёттор жана документтер')}</h1></section>
    <section class="band"><h2 style="margin-bottom:22px">${L('Годовые отчёты', 'Жылдык отчёттор', 'Annual reports')}</h2><div class="row">${Object.keys(DATA.reports.year).sort().reverse().map(y => pdf(DATA.reports.year[y], y)).join('')}</div>
      <h2 style="margin:56px 0 10px">${L('Отчёты по месяцам и кварталам', 'Айлар жана кварталдар боюнча отчёттор', 'Monthly and quarterly reports')}</h2><div class="faq wide">${Object.keys(DATA.reports.month).sort().reverse().map((y, i) => `<details${i ? '' : ' open'}><summary>${y}</summary><div class="row" style="margin-bottom:12px">${Object.entries(DATA.reports.quarter[y] || {}).map(([q, u]) => pdf(u, `${q} ${L('квартал', 'квартал', 'quarter')}`)).join('')}</div><div class="row" style="padding-bottom:20px">${Object.entries(DATA.reports.month[y]).map(([m, u]) => pdf(u, MON()[m - 1])).join('')}</div></details>`).join('')}</div><p class="small" style="margin-top:16px">${L('Файлы PDF открываются с сервера банка.', 'PDF файлдар банктын серверинен ачылат.', "PDF files open from the bank's server.")}</p></section>
    <section class="band sky"><div class="two top"><div><h2 style="margin-bottom:18px">${L('Реквизиты', 'Реквизиттер')}</h2>${tab([], [[L('Название', 'Аталышы', 'Name'), L('ЗАО АКБ «Толубай»', '«Толубай» ЖАК АКБ', 'CJSC JSCB Tolubay')], [L('Лицензия', 'Лицензия', 'Licence'), L('НБКР № 032', 'КРУБ № 032', 'NBKR No. 032')], [L('Адрес', 'Дареги', 'Address'), L('Бишкек, ул. Уметалиева, 105', 'Бишкек, Үмөталиев көчөсү, 105')], [L('Телефон', 'Телефон'), DATA.phones[0]]])}<p class="small" style="margin-top:14px">${L('Реквизиты для перечисления уточняйте по телефону.', 'Акча которуу реквизиттерин телефон аркылуу тактаңыз.', 'Call the bank for payment details.')}</p></div>
      <div><h2 style="margin-bottom:18px">${L('Обращения клиентов', 'Кардарлардын кайрылуулары', 'Customer messages')}</h2><p>${L('Процедура описывает, как банк рассматривает жалобы и запросы.', 'Тартип банк арыздарды жана суроо-талаптарды кантип караарын сүрөттөйт.', 'The procedure explains how the bank handles complaints and requests.')}</p><div class="row" style="margin-top:18px"><a class="btn" href="#obrashchenie">${L('Написать обращение', 'Кайрылуу жазуу')}</a><a href="${DATA.files}procedurajalobiobrashenii.pdf">${L('Процедура, PDF', 'Тартип, PDF', 'Procedure, PDF')}</a></div></div></div></section>` },
  vakansii: { nav: 0, foot: 1, t: ['Вакансии', 'Бош орундар', 'Vacancies'], html: () => `
    <section class="band blue"><h1>${L('Работа в Толубай Банке', 'Толубай Банкта иштөө', 'Work at Tolubay Bank')}</h1><p class="lead" style="margin-top:16px">${L('Отбор проходит в три тура собеседований. Банк оформляет по Трудовому кодексу и даёт полный соцпакет.', 'Тандоо үч турдан турган аңгемелешүү менен өтөт. Банк Эмгек кодексине ылайык жумушка алып, толук соцпакет берет.', 'Selection is three rounds of interviews. The bank employs you under the Labour Code with full social benefits.')}</p></section>
    <section class="band"><div class="faq wide">${DATA.jobs.map((x, i) => `<details${i ? '' : ' open'}><summary>${P(x.t)}</summary><div class="two top" style="padding-bottom:26px"><div><h3>${L('Что нужно', 'Талаптар', 'What you need')}</h3><ul class="ticks">${x.need.map(y => `<li>${P(y)}</li>`).join('')}</ul></div><div><h3>${L('Что делать', 'Милдеттер', 'What you will do')}</h3><ul class="ticks">${x.do.map(y => `<li>${P(y)}</li>`).join('')}</ul></div></div></details>`).join('')}</div>
      <div class="two top" style="margin-top:48px"><div><h2>${L('Практика для студентов', 'Студенттер үчүн практика', 'Internships for students')}</h2><p style="margin-top:14px">${L('Банк принимает студентов вузов на учебную, производственную и преддипломную практику и назначает руководителя.', 'Банк жогорку окуу жайлардын студенттерин окуу, өндүрүштүк жана диплом алдындагы практикага алып, жетекчи дайындайт.', 'The bank takes university students for academic, work and pre-diploma placements and assigns a supervisor.')}</p></div><div><h2>${L('Откликнуться', 'Кайрылуу', 'Apply')}</h2><p style="margin-top:14px">${L('Позвоните в банк:', 'Банкка чалыңыз:', 'Call the bank:')} <a href="tel:+996312902902">${DATA.phones[0]}</a></p></div></div></section>` },
  imushchestvo: { nav: 0, foot: 1, t: ['Имущество на продажу', 'Сатылуучу мүлк', 'Property for sale'], html: () => `
    <section class="band"><div class="two"><div><h1>${L('Сейчас объектов на продажу нет', 'Азыр сатылуучу объект жок', 'No property for sale right now')}</h1><p class="lead" style="margin:18px 0 26px">${L('Когда они появятся, здесь будут фото, адрес и цена. Спросить о ближайших продажах можно по телефону', 'Объект пайда болгондо, бул жерде сүрөтү, дареги жана баасы болот. Жакынкы сатуулар жөнүндө телефондон сураңыз:', 'When something comes up, photos, address and price will be here. Ask about upcoming sales on')} <a href="tel:+996312902902">${DATA.phones[0]}</a>.</p><a class="btn line" href="#kredity">${L('Посмотреть ипотеку', 'Ипотеканы көрүү', 'See mortgages')}</a></div><div class="lart">${art('home')}</div></div></section>` },
  obrashchenie: { nav: 0, foot: 1, t: ['Написать в банк', 'Банкка жазуу', 'Write to the bank'], html: () => `
    <section class="band"><div class="two top"><div><h1>${L('Написать в банк', 'Банкка жазуу', 'Write to the bank')}</h1><p class="lead" style="margin:18px 0 22px">${L('Жалоба, предложение или благодарность. Опишите, что случилось, где и когда.', 'Арыз, сунуш же ыраазычылык. Эмне, кайда жана качан болгонун жазыңыз.', 'A complaint, a suggestion or thanks. Say what happened, where and when.')}</p><p>${L('Анонимные обращения банк не рассматривает.', 'Анонимдүү кайрылууларды банк карабайт.', 'The bank does not review anonymous messages.')} <a href="${DATA.files}procedurajalobiobrashenii.pdf">${L('Процедура, PDF', 'Тартип, PDF', 'Procedure, PDF')}</a></p></div>
    <div><form id="fb" novalidate><div><label for="ft">${L('Тип обращения', 'Кайрылуунун түрү', 'Type of message')}</label><select id="ft"><option>${L('Жалоба', 'Арыз', 'Complaint')}<option>${L('Предложение', 'Сунуш', 'Suggestion')}<option>${L('Благодарность', 'Ыраазычылык', 'Thanks')}</select></div>
    <div><label for="fm">${L('Сообщение', 'Билдирүү', 'Message')}</label><textarea class="inp" id="fm" rows="5"></textarea><p class="err" id="fm-e"></p></div><div><label for="fn">${L('Фамилия, имя, отчество', 'Фамилиясы, аты, атасынын аты')}</label><input class="inp" id="fn" autocomplete="name"><p class="err" id="fn-e"></p></div><div><label for="fc">${L('Телефон или почта для ответа', 'Жооп үчүн телефон же почта', 'Phone or email for the reply')}</label><input class="inp" id="fc"><p class="err" id="fc-e"></p></div>
    <button class="btn">${L('Отправить', 'Жөнөтүү', 'Send')}</button>${formEnd()}</form></div></div></section>` },
  zayavka: { hide: 1, t: ['Заявка', 'Арыз'], html: applyPage }
};

for (const x of DATA.news) PAGES['novost-' + x.id] = { hide: 1, t: x.t, html: () => newsPage(x), d: x.b.find(b => b[0] === 'p')?.[1] || x.t };

const CONCEPT = () => C ? { ru: 'Концепт ребрендинга Толубай Банка. Это не официальный сайт.', ky: 'Толубай Банктын ребрендинг концепти. Бул расмий сайт эмес.', en: 'Rebranding concept for Tolubay Bank. This is not an official website.' }[lang] : L('Концепт редизайна. Это не официальный сайт банка.', 'Редизайн концепти. Бул банктын расмий сайты эмес.');
const pageTitle = p => `${P(p.t)} | ${L('Толубай Банк, концепт сайта', 'Толубай Банк, сайттын концепти')}`;
const navA = (k, c) => `<a data-k="${k}"${c ? ` class="${c}"` : ''} href="#${k}">${P(PAGES[k].t)}</a>`;
const keys = f => Object.keys(PAGES).filter(k => k !== 'home' && !PAGES[k].hide && f(PAGES[k]));
const headerHtml = () => `<a class="logo" href="#home">${C ? word() : `<img src="assets/emblem.png" alt="">${L('Толубай Банк', 'Толубай Банк')}`}</a><nav id="nav" aria-label="${L('Разделы', 'Бөлүктөр')}">${keys(p => !p.foot).map(k => navA(k, PAGES[k].nav === 0 ? 'more' : '')).join('')}<button class="in" id="eye2">${L('Версия для слабовидящих', 'Начар көргөндөр үчүн версия')}</button><a class="in" href="${DATA.bank}">${L('Войти', 'Кирүү')}</a></nav><button class="eye" data-search aria-label="${L('Поиск по сайту', 'Сайттан издөө')}"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg></button><button class="eye" id="eye" aria-pressed="${vis}" aria-label="${L('Версия для слабовидящих', 'Начар көргөндөр үчүн версия')}"><svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button><select class="lang" id="lang" aria-label="${L('Язык', 'Тил')}">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}"${k === lang ? ' selected' : ''}>${v}`).join('')}</select><a class="btn enter" href="${DATA.bank}">${L('Войти', 'Кирүү')}</a><button id="menu" aria-expanded="false" aria-controls="nav" aria-label="${L('Меню', 'Меню')}"><i></i><i></i><i></i></button>`;
const footerHtml = key => `<div>${DATA.phones.map(p => `<a class="tel" href="tel:${p.replace(/ /g, '')}">${p}</a>`).join('')}<p style="margin-top:12px">${L('Бишкек, ул. Уметалиева, 105', 'Бишкек, Үмөталиев көчөсү, 105')}</p></div><div>${keys(p => p.nav !== 0).map(k => navA(k)).join('<br>')}</div><div>${keys(p => p.nav === 0).map(k => navA(k)).join('<br>')}</div><div><a href="${DATA.bank}">${L('Интернет-банкинг', 'Интернет-банкинг')}</a><br><a href="${DATA.appStore}">${L('Приложение для iPhone', 'iPhone үчүн тиркеме')}</a><br><a href="https://www.tolubaybank.kg">${L('Действующий сайт банка', 'Банктын азыркы сайты')}</a>${site ? '<p style="margin-top:16px">' + [['ru', 'Русский'], ['ky', 'Кыргызча'], ['en', 'English']].map(([l, x]) => `<a lang="${l}" hreflang="${l}" href="${site.up}${l}/${path(key)}">${x}</a>`).join('<br>') + '</p>' : ''}</div><p class="end">${L('ЗАО АКБ «Толубай», лицензия НБКР № 032. Эта страница сделана как концепт и банку не принадлежит.', '«Толубай» ЖАК АКБ, КРУБ лицензиясы № 032. Бул барак концепт катары жасалган жана банкка таандык эмес.')}</p>`;
const mark = (h, key) => h.replace(`data-k="${key.startsWith('novost-') ? 'novosti' : key}"`, m => m + ' aria-current="page"');

// Описания для поисковиков, остальные страницы берут первый абзац новости или заголовок
const DESC = {
  home: ['Вклады до 14,5% годовых в сомах, кредиты, карта «Элкарт», переводы и курсы валют Толубай Банка.', 'Толубай Банк: сом менен жылдык 14,5%га чейинки аманаттар, насыялар, «Элкарт» картасы, которуулар жана валюта курстары.', 'Tolubay Bank: som deposits up to 14.5% a year, loans, the Elcart card, transfers and exchange rates.'],
  vklady: ['Калькулятор и ставки вкладов: «Живите богато» до 14,5%, «Злато» до 13,25%, «Детский» 12,75%.', 'Аманаттардын калькулятору жана чендери: «Живите богато» 14,5%га чейин, «Злато» 13,25%га чейин.', 'Deposit calculator and rates: Live Rich up to 14.5%, Gold up to 13.25%, Children’s 12.75%.'],
  kredity: ['Кредит без залога до 200 000 сом, под залог от 16% и ипотека от 17%. Рассчитайте платёж.', 'Күрөөсүз 200 000 сомго чейин, күрөө менен 16%дан, ипотека 17%дан. Төлөмдү эсептеңиз.', 'Unsecured loans up to 200,000 som, secured from 16%, mortgages from 17%. Work out your payment.'],
  karta: ['Карта «Элкарт»: 3% годовых на остаток, выпуск с чипом 230 сом, тарифы.', '«Элкарт» картасы: калдыкка жылдык 3%, чиптүү карта 230 сом, тарифтер.', 'Elcart card: 3% a year on the balance, 230 som with a chip, fees.'],
  perevody: ['Переводы «Золотая Корона» с комиссией 1,5%, SWIFT, клиринг и сейфовые ячейки.', '«Золотая Корона» которуулары 1,5% комиссия менен, SWIFT, клиринг жана сейф ячейкалары.', 'Zolotaya Korona transfers with a 1.5% fee, SWIFT, clearing and safe deposit boxes.'],
  onlayn: ['Интернет-банкинг и приложение: что умеют и как подключить бесплатно.', 'Интернет-банкинг жана тиркеме: мүмкүнчүлүктөрү жана акысыз туташуу.', 'Internet banking and app: what they do and how to connect for free.'],
  biznes: ['Расчётный счёт без платы за ведение и кредиты для бизнеса от 16% годовых.', 'Акысыз тейленген эсеп жана бизнес үчүн жылдык 16%дан насыялар.', 'A business account with no monthly fee and business loans from 16% a year.'],
  otdeleniya: ['Адреса, часы работы и схема отделений, банкоматов и терминалов в Бишкеке, Канте и Беловодском.', 'Бишкек, Кант жана Беловодскоедеги бөлүмдөрдүн, банкоматтардын жана терминалдардын даректери, иш убактысы жана схемасы.', 'Addresses, hours and a map of branches, ATMs and terminals in Bishkek, Kant and Belovodskoe.'],
  bank: ['О Толубай Банке: история с 1996 года, капитал, руководство и личный приём.', 'Толубай Банк жөнүндө: 1996-жылдан берки тарых, капитал, жетекчилик жана жеке кабылдоо.', 'About Tolubay Bank: history since 1996, equity, management and personal reception.'],
  tarify: ['Все ставки по вкладам и кредитам, тарифы на платежи, карту, сейфы и аккредитивы.', 'Аманаттар менен насыялардын бардык чендери, төлөм, карта, сейф жана аккредитив тарифтери.', 'All deposit and loan rates, fees for payments, cards, safes and letters of credit.'],
  dokumenty: ['Финансовые отчёты банка с 2018 года по месяцам, кварталам и годам, реквизиты.', 'Банктын 2018-жылдан берки айлык, кварталдык жана жылдык отчёттору, реквизиттер.', 'The bank’s financial reports since 2018 by month, quarter and year, and bank details.']
};

function look() { document.documentElement.classList.toggle('vis', vis); $('#eye').setAttribute('aria-pressed', vis); }
// Язык меняется на месте в preview.html и переходом на другой адрес в отдельных страницах
function shell() {
  document.documentElement.lang = lang;
  $('#skip').textContent = L('К содержанию', 'Мазмунга өтүү'); $('#concept').textContent = CONCEPT();
  $('#header').innerHTML = rel(headerHtml()); $('#footer').innerHTML = rel(footerHtml(current()));
  $('#lang').onchange = e => { const l = e.target.value; store('lang', l); if (site) { location.href = `${site.up}${l}/${path(site.key)}${location.search}`; return; } lang = l; shell(); page(); $('#lang').focus(); };
  $('#eye').onclick = $('#eye2').onclick = () => { vis = !vis; store('vis', vis ? '1' : '0'); look(); };
  look();
  $('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
}
const current = () => { const k = site ? site.key : location.hash.slice(1); return Object.hasOwn(PAGES, k) ? k : 'home'; };
function page() {
  const key = current(), p = PAGES[key];
  $('#main').innerHTML = rel(p.html()); document.title = pageTitle(p);
  $$('[data-k]').forEach(a => a.dataset.k === (key.startsWith('novost-') ? 'novosti' : key) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded', false);
  $$('[data-go]').forEach(a => a.onclick = () => { S.loan = a.dataset.go; });
  bindDep(); if (p.calc) bindLoan(p.calc); bindFx(); bindZk(); bindApply(); bindFeedback(); bindMap(); $$('[data-search]').forEach(b => b.onclick = openSearch);
}
// Параметры из адреса: ?loan=home, ?place=2, ?faq=3. Чужие значения отбрасываем
function readQuery() {
  const q = new URLSearchParams(location.search), l = DATA.loans.find(x => x.key === q.get('loan')), int = (k, max) => /^\d+$/.test(q.get(k) || '') && +q.get(k) < max ? +q.get(k) : null;
  if (l) { S.loan = l.key; const fit = (v, r) => Math.min(Math.max(digits(v) || r[2], r[0]), r[1]); S.apply = { loan: l.key, sum: fit(q.get('sum'), l.sum), term: fit(q.get('term'), l.term) }; }
  S.place = int('place', DATA.offices.length + DATA.points.length) ?? 0; S.faq = int('faq', DATA.faq.length);
}
if (SSR) globalThis.RENDER = { keys: Object.keys(PAGES), path, page(key, l, up) { lang = l; globalThis.STATIC && Object.assign(site, { key, lang: l, up }); S.loan = 'cash'; const p = PAGES[key]; let h = p.html(); if (p.calc) h = h.replace('id="linfo"></section>', () => `id="linfo">${loanInfo(DATA.loans.find(x => x.key === p.calc[0]))}</section>`); return { title: pageTitle(p), desc: P(DESC[key] || p.d || p.t), skip: L('К содержанию', 'Мазмунга өтүү'), concept: CONCEPT(), header: rel(mark(headerHtml(), key)), main: rel(h), footer: rel(mark(footerHtml(key), key)), faq: key === 'voprosy' ? DATA.faq.map(f => [P(f[1]), P(f[2])]) : null }; } };
else {
  $('#skip').onclick = e => { e.preventDefault(); $('#main').focus(); };
  if (site) { readQuery(); store('lang', lang); }
  else addEventListener('hashchange', () => { if (location.hash !== '#voprosy') S.faq = null; if (location.hash === '#main') return; page(); scrollTo({ top: 0, behavior: 'instant' }); $('#main').focus({ preventScroll: true }); });
  shell(); page();
  const el = site && (S.faq !== null && site.key === 'voprosy' ? $('#faq' + S.faq) : /^#fx$/.test(location.hash) ? $('#fx') : null); if (el) el.scrollIntoView({ block: 'center' });
}
}
