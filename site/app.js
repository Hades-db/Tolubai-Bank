{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let lang = 'ru';
try { lang = localStorage.getItem('lang') === 'ky' ? 'ky' : 'ru'; } catch {}
const L = (ru, ky) => lang === 'ru' ? ru : ky;
const P = a => L(a[0], a[1]);
const n = (v, d = 0) => v.toLocaleString('ru-RU', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = v => v.toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + '%';
const cur = c => c === 'KGS' ? L('сом', 'сом') : { USD: '$', EUR: '€', RUB: '₽', KZT: '₸' }[c];
const mon = m => L(m + ' ' + (m % 10 === 1 && m % 100 !== 11 ? 'месяц' : [2,3,4].includes(m % 10) && ![12,13,14].includes(m % 100) ? 'месяца' : 'месяцев'), m + ' ай');
const digits = s => Number(String(s).replace(/\D/g, '')) || 0;
const fill = e => e.style.setProperty('--p', (e.value - e.min) / (e.max - e.min) * 100 + '%');
const S = { cur: 'KGS', sum: null, ti: 10, loan: 'cash', fx: 'cash', apply: null };
const src = dep => `<p class="small note">${L(`Условия с сайта банка на ${DATA.date}. Расчёт предварительный${dep ? ', без учёта налогов' : ''}.`, `Шарттар банктын сайтынан, ${DATA.date}. Эсептөө болжолдуу${dep ? ', салыктар эске алынган эмес' : ''}.`)}</p>`;

/* Калькулятор вклада */
const depCalc = () => `<form class="panel" id="dep" style="display:block" aria-label="${L('Калькулятор вклада', 'Аманат калькулятору')}">
  <div class="seg" role="group" aria-label="${L('Валюта', 'Валюта')}">${Object.keys(DATA.deposit).map(c => `<button type="button" data-c="${c}" aria-pressed="${c === S.cur}">${{ KGS: L('Сомы', 'Сом'), USD: L('Доллары', 'Доллар'), EUR: 'Евро', RUB: L('Рубли', 'Рубль') }[c]}</button>`).join('')}</div>
  <div class="f"><label for="dsum">${L('Сумма вклада', 'Аманаттын суммасы')}, <span id="dcur"></span></label><input class="num" id="dsum" inputmode="numeric" autocomplete="off"><input type="range" id="dsumr" aria-label="${L('Сумма вклада', 'Аманаттын суммасы')}"></div>
  <div class="f"><div class="top"><label for="dterm">${L('Срок', 'Мөөнөтү')}</label><output id="dto"></output></div><input type="range" id="dterm" min="0" step="1"></div>
  <dl class="res" aria-live="polite"><div><dt>${L('Доход за срок', 'Мөөнөт ичиндеги киреше')}</dt><dd class="big" id="dinc"></dd></div><div><dt>${L('Ставка', 'Чен')}</dt><dd class="big" id="drate"></dd></div><div><dt>${L('Каждый месяц', 'Ай сайын')}</dt><dd id="dmon"></dd></div><div><dt>${L('Эффективная', 'Эффективдүү')}</dt><dd id="deff"></dd></div></dl>
  <a class="btn" href="#otdeleniya">${L('Открыть в отделении', 'Бөлүмдөн ачуу')}</a>${src(true)}</form>`;
function bindDep() {
  const f = $('#dep'); if (!f) return;
  const sum = $('#dsum'), sr = $('#dsumr'), tr = $('#dterm');
  const list = () => DATA.terms.map((m, i) => [m, DATA.deposit[S.cur].rates[i]]).filter(x => x[1]);
  const set = () => { const d = DATA.deposit[S.cur]; sr.min = d.min; sr.max = d.max; sr.step = d.step; tr.max = list().length - 1; tr.value = Math.min(S.ti, tr.max); S.sum ??= d.start; sum.value = n(S.sum); draw(); };
  const draw = () => {
    const d = DATA.deposit[S.cur], [m, [r, e]] = list()[tr.value], c = cur(S.cur), low = S.sum < d.min;
    S.ti = +tr.value; sr.value = S.sum; const inc = S.sum * r / 100 * m / 12, dp = S.cur === 'KGS' || S.cur === 'RUB' ? 0 : 2;
    $('#dcur').textContent = `${L('от', 'эң азы')} ${n(d.min)} ${c}`; $('#dto').textContent = mon(m); tr.setAttribute('aria-valuetext', mon(m)); sr.setAttribute('aria-valuetext', n(S.sum) + ' ' + c);
    sum.setAttribute('aria-invalid', low);
    $('#dinc').textContent = low ? '—' : `${n(inc, dp)} ${c}`; $('#dmon').textContent = low ? '—' : `${n(inc / m, dp)} ${c}`; $('#drate').textContent = pct(r); $('#deff').textContent = pct(e); fill(sr); fill(tr);
  };
  $$('[data-c]', f).forEach(b => b.onclick = () => { S.cur = b.dataset.c; S.sum = null; $$('[data-c]', f).forEach(x => x.setAttribute('aria-pressed', x === b)); set(); });
  sum.oninput = () => { S.sum = Math.min(digits(sum.value), 1e9); draw(); }; sum.onblur = () => sum.value = n(S.sum);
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
    $('#lpay').textContent = `${n(a)} – ${n(b)} ${L('сом', 'сом')}`; $('#lto').textContent = mon(m); $('#lrate').textContent = `${l.rate[0]}–${l.rate[1]}% / ${l.eff}%`;
    tr.setAttribute('aria-valuetext', mon(m)); sr.setAttribute('aria-valuetext', n(x)); fill(sr); fill(tr); S.apply = { loan: l.key, sum: x, term: m };
  };
  const set = () => { l = DATA.loans.find(x => x.key === S.loan); [sr.min, sr.max, , sr.step] = l.sum; [tr.min, tr.max, , tr.step] = l.term; tr.value = l.term[2]; v = l.sum[2]; sum.value = n(v); $$('[data-l]', f).forEach(b => b.setAttribute('aria-pressed', b.dataset.l === S.loan)); draw(); const i = $('#linfo'); if (i) i.innerHTML = loanInfo(l); };
  $$('[data-l]', f).forEach(b => b.onclick = () => { S.loan = b.dataset.l; set(); });
  sum.oninput = () => { v = digits(sum.value); draw(); }; sum.onblur = () => { v = +sr.value; sum.value = n(v); };
  sr.oninput = () => { v = +sr.value; sum.value = n(v); draw(); }; tr.oninput = draw; f.onsubmit = e => e.preventDefault(); set();
}
const loanInfo = l => `<div class="two top"><div><h2>${P(l.name)}</h2><p class="lead" style="margin:16px 0 26px">${P(l.about)}</p><dl class="facts"><div><dt>${l.rate[0]}–${l.rate[1]}%</dt><dd>${L('годовых в сомах', 'жылдык, сом менен')}</dd></div><div><dt>${l.sum[1] === 200000 ? L('до 200 000', '200 000ге чейин') : l.key === 'home' ? L('5–7 лет', '5–7 жыл') : L('от 100 000', '100 000ден')}</dt><dd>${l.key === 'home' ? L('срок кредита', 'насыянын мөөнөтү') : L(`сом, до ${l.term[1]} месяцев`, `сом, ${l.term[1]} айга чейин`)}</dd></div></dl></div><div><h3>${L('Что принести', 'Эмне алып келүү керек')}</h3><ul class="ticks" style="margin:14px 0">${l.docs.map(d => `<li>${P(d)}</li>`).join('')}</ul><a href="${DATA.old + l.id}">${L('Полные условия на сайте банка', 'Толук шарттар банктын сайтында')}</a></div></div>`;

/* Курсы */
const fxBlock = () => `<section class="band sky"><div class="head"><h2>${L('Курсы валют', 'Валюта курстары')}</h2><div class="seg" role="group" aria-label="${L('Вид курса', 'Курстун түрү')}"><button data-x="cash">${L('Наличные', 'Накталай')}</button><button data-x="card">${L('Безналичные', 'Накталай эмес')}</button></div></div>
  <div class="two top"><div><table><thead><tr><th>${L('Валюта', 'Валюта')}</th><th>${L('Покупка', 'Сатып алуу')}</th><th>${L('Продажа', 'Сатуу')}</th><th>${L('НБКР', 'КРУБ')}</th></tr></thead><tbody id="fxt"></tbody></table><p class="small" style="margin-top:14px">${L(`Курсы на ${DATA.date}. Свыше 1 000 $ курс по договорённости.`, `${DATA.date} карата курстар. 1 000 $дан жогору курс макулдашуу боюнча.`)}</p></div>
  <div class="panel"><h3 style="margin-bottom:18px">${L('Сколько получится', 'Канча болот')}</h3><div class="conv"><div><label class="lab" for="xa">${L('Отдаёте', 'Бересиз')}</label><input class="num" id="xa" inputmode="decimal" value="100" autocomplete="off"></div><select id="xf" aria-label="${L('Валюта, которую отдаёте', 'Берген валюта')}">${['USD','EUR','RUB','KZT','KGS'].map(c => `<option>${c}`).join('')}</select><div><span class="lab">${L('Получаете', 'Аласыз')}</span><output class="num" id="xo" style="display:block;border:0;color:var(--blue)" for="xa xf xt"></output></div><select id="xt" aria-label="${L('Валюта, которую получаете', 'Алган валюта')}">${['KGS','USD','EUR','RUB','KZT'].map(c => `<option>${c}`).join('')}</select></div></div></div></section>`;
function bindFx() {
  if (!$('#fxt')) return;
  const go = () => {
    const t = DATA.fx[S.fx]; $$('[data-x]').forEach(b => b.setAttribute('aria-pressed', b.dataset.x === S.fx));
    $('#fxt').innerHTML = Object.entries(t).map(([c, r]) => `<tr><td>${c}</td><td>${n(r[0], 2)}</td><td>${n(r[1], 2)}</td><td>${n(r[2], 4)}</td></tr>`).join('');
    const a = parseFloat($('#xa').value.replace(/\s/g, '').replace(',', '.')) || 0, f = $('#xf').value, to = $('#xt').value;
    const som = f === 'KGS' ? a : a * t[f][0];   // банк покупает валюту клиента
    $('#xo').textContent = n(f === to ? a : to === 'KGS' ? som : som / t[to][1], 2);
  };
  $$('[data-x]').forEach(b => b.onclick = () => { S.fx = b.dataset.x; go(); }); ['xa', 'xf', 'xt'].forEach(i => $('#' + i).oninput = go); go();
}

/* Отделения: время Бишкека, UTC+6 */
const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function status(o, now = new Date()) {
  const b = new Date(now.getTime() + 6 * 36e5), d = b.getUTCDay(), t = b.getUTCHours() * 60 + b.getUTCMinutes(), h = d === 0 ? null : d === 6 ? o.sat : o.week;
  if (!h || t < h[0] || t >= h[1]) return [0, h && t < h[0] ? L('Откроется в ', 'Ачылат: ') + hm(h[0]) : L('Сейчас закрыто', 'Азыр жабык')];
  if (h[2] && t >= h[2] && t < h[3]) return [0, L('Обед до ', 'Түшкү тыныгуу: ') + hm(h[3])];
  return [1, L('Открыто до ', 'Ачык: ') + hm(h[1])];
}
const offices = () => `<ul class="list off">${DATA.offices.map(o => { const [on, s] = status(o); return `<li><div><h3>${P(o.name)}</h3><p>${o.at}</p></div><p><span class="st ${on ? 'on' : ''}">${s}</span><br><span class="small">${L('Пн–Пт', 'Дш–Жм')} ${hm(o.week[0])}–${hm(o.week[1])}${o.week[2] ? L(', обед ', ', тыныгуу ') + hm(o.week[2]) + '–' + hm(o.week[3]) : ''}. ${L('Сб', 'Иш')} ${hm(o.sat[0])}–${hm(o.sat[1])}</span></p><a class="btn line" href="https://www.openstreetmap.org/?mlat=${o.geo[0]}&mlon=${o.geo[1]}#map=17/${o.geo[0]}/${o.geo[1]}" target="_blank" rel="noopener">${L('На карте', 'Картадан')}</a></li>`; }).join('')}</ul>`;

/* Заявка */
const REG = [['Бишкек', 'Бишкек'], ['Ош', 'Ош'], ['Чуйская область', 'Чүй облусу'], ['Таласская область', 'Талас облусу'], ['Иссык-Кульская область', 'Ысык-Көл облусу'], ['Нарынская область', 'Нарын облусу'], ['Джалал-Абадская область', 'Жалал-Абад облусу'], ['Ошская область', 'Ош облусу'], ['Баткенская область', 'Баткен облусу']];
function applyPage() {
  const a = S.apply || { loan: 'cash', sum: 100000, term: 12 }, l = DATA.loans.find(x => x.key === a.loan);
  return `<section class="band"><div class="two top"><div><h1>${L('Заявка на кредит', 'Насыяга арыз')}</h1><p class="lead" style="margin:20px 0 30px">${P(l.name)}: ${n(a.sum)} ${L('сом на', 'сом,')} ${mon(a.term)}. <a href="#kredity">${L('Изменить', 'Өзгөртүү')}</a></p><ol class="steps" style="padding:0"><li>${L('Вы оставляете контакты', 'Байланыш маалыматыңызды калтырасыз')}</li><li>${L('Сотрудник звонит и называет список документов', 'Кызматкер чалып, документтердин тизмесин айтат')}</li><li>${L('Банк рассматривает заявку 1–3 рабочих дня', 'Банк арызды 1–3 жумуш күнүндө карайт')}</li></ol></div>
  <div><form id="ap" novalidate>
  <div><label for="fio">${L('Фамилия, имя, отчество', 'Фамилиясы, аты, атасынын аты')}</label><input class="inp" id="fio" autocomplete="name"><p class="err" id="fio-e"></p></div>
  <div class="pair"><div><label for="dob">${L('Дата рождения', 'Туулган күнү')}</label><input class="inp" id="dob" type="date" autocomplete="bday"><p class="err" id="dob-e"></p></div><div><label for="tel">${L('Телефон', 'Телефон')}</label><input class="inp" id="tel" type="tel" autocomplete="tel" placeholder="+996 ___ ______"><p class="err" id="tel-e"></p></div></div>
  <div><label for="reg">${L('Где вы живёте', 'Кайда жашайсыз')}</label><select id="reg">${REG.map(r => `<option>${P(r)}`).join('')}</select></div>
  <div><label class="ok"><input type="checkbox" id="agree"><span>${L('Согласен на обработку персональных данных', 'Жеке маалыматтарымды иштетүүгө макулмун')}</span></label><p class="err" id="agree-e"></p></div>
  <button class="btn">${L('Отправить заявку', 'Арызды жөнөтүү')}</button><p class="small">${L('Это концепт: введённые данные никуда не отправляются.', 'Бул концепт: киргизилген маалымат эч жакка жөнөтүлбөйт.')}</p></form></div></div></section>`;
}
function age(s, now = new Date()) { const [y, m, d] = s.split('-').map(Number); return now.getFullYear() - y - (now.getMonth() + 1 < m || now.getMonth() + 1 === m && now.getDate() < d ? 1 : 0); }
function bindApply() {
  const f = $('#ap'); if (!f) return;
  f.onsubmit = e => {
    e.preventDefault(); const v = i => $('#' + i).value.trim(), tel = v('tel').replace(/\D/g, ''), bad = {};
    if (v('fio').split(/\s+/).length < 2) bad.fio = L('Напишите фамилию и имя', 'Фамилияңызды жана атыңызды жазыңыз');
    if (!v('dob') || age(v('dob')) > 110) bad.dob = L('Укажите дату рождения', 'Туулган күнүңүздү көрсөтүңүз'); else if (age(v('dob')) < 18) bad.dob = L('Заявку можно подать с 18 лет', 'Арызды 18 жаштан берүүгө болот');
    if (!/^(996\d{9}|0\d{9})$/.test(tel)) bad.tel = L('Номер в формате +996 и 9 цифр', 'Номер: +996 жана 9 сан');
    if (!$('#agree').checked) bad.agree = L('Без согласия банк не сможет вам позвонить', 'Макулдугуңузсуз банк чала албайт');
    ['fio', 'dob', 'tel', 'agree'].forEach(i => { $('#' + i + '-e').textContent = bad[i] || ''; $('#' + i).setAttribute('aria-invalid', !!bad[i]); $('#' + i).setAttribute('aria-describedby', i + '-e'); });
    const first = Object.keys(bad)[0]; if (first) return $('#' + first).focus();
    f.parentNode.innerHTML = `<div class="panel" style="background:var(--sky);box-shadow:none" tabindex="-1" id="done"><h2>${L('Так выглядит принятая заявка', 'Кабыл алынган арыз ушундай көрүнөт')}</h2><p class="lead" style="margin:16px 0 24px">${L('Это концепт, поэтому в банк ничего не ушло. Настоящую заявку можно оставить по телефону ', 'Бул концепт, банкка эч нерсе жөнөтүлгөн жок. Чыныгы арызды телефон аркылуу бериңиз: ')}${DATA.phones[0]}.</p><a class="btn" href="#home">${L('На главную', 'Башкы бетке')}</a></div>`; $('#done').focus();
  };
}

const safe = () => `<section class="band safe"><div class="two"><div><h2>${L('Банк никогда не спросит код из SMS', 'Банк SMSтеги кодду эч качан сурабайт')}</h2><p class="lead" style="margin:18px 0 0">${L('Если просят код, пароль или перевод на «безопасный счёт», положите трубку и перезвоните нам.', 'Код, сырсөз же «коопсуз эсепке» которууну сурашса, трубканы коюп, бизге кайра чалыңыз.')}</p></div><ul class="ticks"><li>${L('Не называйте код из SMS и CVV карты', 'SMSтеги кодду жана картанын CVV кодун айтпаңыз')}</li><li>${L('Не ставьте приложения по просьбе звонящего', 'Чалган адамдын өтүнүчү менен тиркеме орнотпоңуз')}</li><li>${L('Звоните сами:', 'Өзүңүз чалыңыз:')} <a href="tel:+996312902902">${DATA.phones[0]}</a></li></ul></div></section>`;

const NEWS = [['15.05.2026', 'Процедура рассмотрения обращений потребителей', 'Керектөөчүлөрдүн кайрылууларын кароо тартиби'], ['18.02.2026', 'Годовое общее собрание акционеров', 'Акционерлердин жылдык жалпы чогулушу'], ['26.11.2025', 'Защитите себя и близких от мошенников', 'Өзүңүздү жана жакындарыңызды алдамчылардан коргоңуз']];
const bankCard = () => `<div class="card" role="img" aria-label="${L('Концепт дизайна карты «Элкарт»', '«Элкарт» картасынын дизайн концепти')}"><div class="row"><strong>Толубай Банк</strong></div><div class="chip"></div><div class="row"><span>9417 •••• •••• 0000</span><strong>Элкарт</strong></div></div>`;
const cardFacts = () => `<dl class="facts"><div><dt>3%</dt><dd>${L('годовых на остаток, каждый месяц', 'калдыкка жылдык, ай сайын')}</dd></div><div><dt>230 сом</dt><dd>${L('выпуск карты с чипом', 'чиптүү картаны чыгаруу')}</dd></div><div><dt>0,4%</dt><dd>${L('снятие в сети банка, 0,6% в других', 'банктын тармагында накталай алуу, башкаларда 0,6%')}</dd></div></dl>`;

const PAGES = {
  home: { nav: null, t: ['Главная', 'Башкы бет'], calc: ['cash'], html: () => `
    <section class="band blue hero"><div><h1>${L('Вклад до 14,5% годовых в сомах', 'Жылдык 14,5%га чейинки аманат, сом менен')}</h1><p class="lead">${L('Проценты можно получать каждый месяц. Открыть вклад можно от 1 000 сом.', 'Пайыздарды ай сайын алсаңыз болот. Аманатты 1 000 сомдон ачууга болот.')}</p><div class="row"><a class="btn alt" href="#vklady">${L('Сравнить вклады', 'Аманаттарды салыштыруу')}</a></div></div>${depCalc()}</section>
    <section class="band"><div class="head"><h2>${L('Деньги на важное', 'Маанилүү иштерге каражат')}</h2><p class="lead">${L('Решение за 1–3 рабочих дня, без комиссии за рассмотрение и выдачу.', 'Чечим 1–3 жумуш күнүндө, кароо жана берүү комиссиясыз.')}</p></div><div class="tiles">${[['home','dk'],['secured',''],['cash','rd']].map(([k, c]) => { const l = DATA.loans.find(x => x.key === k); return `<a class="tile ${c}" href="#kredity" data-go="${k}"><h3>${P(l.name)}</h3><p>${P(l.about)}</p><b>${L('от', '')} ${l.rate[0]}%${L('', 'дан')}</b></a>`; }).join('')}</div></section>
    ${fxBlock()}
    <section class="band"><div class="two"><div>${bankCard()}</div><div><h2>${L('Карта «Элкарт» с процентом на остаток', 'Калдыгына пайыз кошулган «Элкарт» картасы')}</h2><div style="margin:28px 0">${cardFacts()}</div><a class="btn line" href="#karta">${L('Подробнее о карте', 'Карта тууралуу')}</a></div></div></section>
    ${safe()}
    <section class="band"><div class="two top"><div><h2>${L('В Бишкеке с 1996 года', '1996-жылдан бери Бишкекте')}</h2><p class="lead" style="margin:18px 0 26px">${L('Банк основали 14 человек. Сегодня у него пять отделений в городе и лицензия Национального банка № 032.', 'Банкты 14 адам негиздеген. Бүгүн шаарда беш бөлүмү жана Улуттук банктын № 032 лицензиясы бар.')}</p><a class="btn line" href="#otdeleniya">${L('Найти отделение', 'Бөлүмдү табуу')}</a></div><div><h3 style="margin-bottom:12px">${L('Новости', 'Жаңылыктар')}</h3><ul class="news">${NEWS.map(x => `<li><time>${x[0]}</time><span>${L(x[1], x[2])}</span></li>`).join('')}</ul></div></div></section>` },
  vklady: { t: ['Вклады', 'Аманаттар'], html: () => `
    <section class="band blue hero"><div><h1>${L('Вклады', 'Аманаттар')}</h1><p class="lead">${L('Выберите валюту, сумму и срок. Ставка в расчёте меняется вместе со сроком, как в тарифах банка.', 'Валютаны, сумманы жана мөөнөттү тандаңыз. Чен банктын тарифиндей мөөнөткө жараша өзгөрөт.')}</p><p class="small">${L('В калькуляторе вклад «Живите богато».', 'Калькулятордо «Живите богато» аманаты.')}</p></div>${depCalc()}</section>
    <section class="band"><h2 style="margin-bottom:28px">${L('Все вклады в сомах', 'Сом менен бардык аманаттар')}</h2><ul class="list dep">${DATA.deposits.map(d => `<li><b>${d.fixed ? '' : `<small>${L('до ', '')}</small>`}${d.rate}%</b><div><h3>${P(d.name)}</h3><p>${P(d.for)}</p></div><p class="small">${P(d.term)}, ${P(d.min)}<br>${P(d.top)}</p><a href="${DATA.old + d.id}">${L('Условия', 'Шарттары')}</a></li>`).join('')}</ul></section>${safe()}` },
  kredity: { t: ['Кредиты', 'Насыялар'], calc: ['cash', 'secured', 'home'], html: () => `
    <section class="band blue hero"><div><h1>${L('Кредит с понятным платежом', 'Төлөмү түшүнүктүү насыя')}</h1><p class="lead">${L('Показываем платёж по нижней и верхней ставке. Точную ставку банк назовёт после рассмотрения.', 'Төлөмдү эң төмөнкү жана эң жогорку чен менен көрсөтөбүз. Так ченди банк карап чыккандан кийин айтат.')}</p></div>${loanCalc(['cash', 'secured', 'home'])}</section><section class="band" id="linfo"></section>` },
  karta: { t: ['Карта', 'Карта'], html: () => `
    <section class="band blue"><div class="two"><div><h1>${L('Карта «Элкарт»', '«Элкарт» картасы')}</h1><p class="lead" style="margin:20px 0 32px">${L('Платите в магазинах, переводите на карты других банков и получайте 3% годовых на остаток.', 'Дүкөндөрдө төлөңүз, башка банктардын карталарына которуңуз жана калдыкка жылдык 3% алыңыз.')}</p>${cardFacts()}</div>${bankCard()}</div></section>
    <section class="band"><div class="two top"><div><h2 style="margin-bottom:24px">${L('Как получить', 'Кантип алса болот')}</h2><ol class="steps" style="padding:0"><li>${L('Придите в отдел платёжных карт с паспортом', 'Паспорт менен төлөм карталар бөлүмүнө келиңиз')}</li><li>${L('Заполните анкету и подпишите договор', 'Анкетаны толтуруп, келишимге кол коюңуз')}</li><li>${L('Оплатите выпуск карты', 'Картаны чыгаруу акысын төлөңүз')}</li></ol></div><div><h2 style="margin-bottom:18px">${L('Тарифы', 'Тарифтер')}</h2><table><tbody>${[[L('Карта с чипом', 'Чиптүү карта'), '230 сом'], [L('Карта с магнитной полосой', 'Магниттик тилкелүү карта'), '120 сом'], [L('Ведение счёта в год', 'Эсепти жылдык тейлөө'), '100 сом'], [L('Пополнение', 'Толуктоо'), L('бесплатно', 'акысыз')], [L('Выписка до 3 месяцев', '3 айга чейинки көчүрмө'), '5 сом']].map(r => `<tr><td style="font-weight:400">${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table><p class="small" style="margin-top:14px">${L('Тарифы с сайта банка на', 'Банктын сайтындагы тарифтер,')} ${DATA.date}</p></div></div></section>${safe()}` },
  biznes: { t: ['Бизнесу', 'Бизнеске'], calc: ['biz'], html: () => `
    <section class="band blue hero"><div><h1>${L('Счёт для бизнеса без платы за ведение', 'Бизнес үчүн акысыз тейленген эсеп')}</h1><p class="lead">${L('Открытие и обслуживание расчётного счёта бесплатно, для ИП и компаний.', 'ЖИ жана компаниялар үчүн эсеп ачуу жана тейлөө акысыз.')}</p><dl class="facts"><div><dt>10 сом</dt><dd>${L('платёж по клирингу', 'клиринг төлөмү')}</dd></div><div><dt>130 сом</dt><dd>${L('срочный платёж по гроссу', 'гросс боюнча шашылыш төлөм')}</dd></div></dl></div>${loanCalc(['biz'])}</section><section class="band" id="linfo"></section>
    <section class="band sky"><div class="two top"><h2>${L('Что ещё делает банк для компаний', 'Банк компаниялар үчүн дагы эмне кылат')}</h2><ul class="ticks"><li>${L('Международные платежи SWIFT', 'SWIFT эл аралык төлөмдөрү')}</li><li>${L('Обмен валюты и документарные операции', 'Валюта алмаштыруу жана документардык операциялар')}</li><li>${L('Зарплатный проект на картах «Элкарт»', '«Элкарт» карталарында эмгек акы долбоору')}</li><li>${L('Интернет-банкинг без абонентской платы', 'Абоненттик төлөмсүз интернет-банкинг')}</li></ul></div></section>` },
  otdeleniya: { t: ['Отделения', 'Бөлүмдөр'], html: () => `
    <section class="band"><h1 style="margin-bottom:36px">${L('Пять отделений в Бишкеке', 'Бишкектеги беш бөлүм')}</h1>${offices()}<p class="small" style="margin-top:16px">${L('Статус считается по времени Бишкека, праздники не учтены. Воскресенье выходной.', 'Абал Бишкек убактысы менен эсептелет, майрамдар эске алынган эмес. Жекшемби дем алыш.')}</p></section>
    <section class="band sky"><h2 style="margin-bottom:24px">${L('Банкоматы и терминалы', 'Банкоматтар жана терминалдар')}</h2><ul class="pts">${DATA.points.map(p => `<li><span><strong>${p[0]}</strong><br>${p[1]}</span><span>${p[2]}</span></li>`).join('')}</ul></section>` },
  zayavka: { hide: 1, t: ['Заявка', 'Арыз'], html: applyPage }
};

function shell() {
  document.documentElement.lang = lang;
  $('#skip').textContent = L('К содержанию', 'Мазмунга өтүү');
  $('#concept').textContent = L('Концепт редизайна. Это не официальный сайт банка.', 'Редизайн концепти. Бул банктын расмий сайты эмес.');
  const links = Object.entries(PAGES).filter(([k, p]) => k !== 'home' && !p.hide).map(([k, p]) => `<a href="#${k}">${P(p.t)}</a>`);
  $('#header').innerHTML = `<a class="logo" href="#home"><img src="assets/emblem.png" alt="">Толубай Банк</a><nav id="nav" aria-label="${L('Разделы', 'Бөлүктөр')}">${links.join('')}</nav><button class="lang" id="lang" data-s="${L('КЫР', 'РУС')}" lang="${L('ky', 'ru')}">${L('Кыргызча', 'Русский')}</button><a class="btn enter" href="${DATA.bank}">${L('Войти', 'Кирүү')}</a><button id="menu" aria-expanded="false" aria-controls="nav" aria-label="${L('Меню', 'Меню')}"><i></i><i></i><i></i></button>`;
  $('#footer').innerHTML = `<div>${DATA.phones.map(p => `<a class="tel" href="tel:${p.replace(/ /g, '')}">${p}</a>`).join('')}<p style="margin-top:12px">${L('Бишкек, ул. Уметалиева, 105', 'Бишкек, Үмөталиев көчөсү, 105')}</p></div><div>${links.join('<br>')}</div><div><a href="${DATA.bank}">${L('Интернет-банкинг', 'Интернет-банкинг')}</a><br><a href="${DATA.appStore}">${L('Приложение для iPhone', 'iPhone үчүн тиркеме')}</a><br><a href="https://www.tolubaybank.kg">${L('Действующий сайт банка', 'Банктын азыркы сайты')}</a></div><p class="end">${L('ЗАО АКБ «Толубай», лицензия НБКР № 032. Эта страница сделана как концепт и банку не принадлежит.', '«Толубай» ЖАК АКБ, КРУБ лицензиясы № 032. Бул барак концепт катары жасалган жана банкка таандык эмес.')}</p>`;
  $('#lang').onclick = () => { lang = L('ky', 'ru'); try { localStorage.setItem('lang', lang); } catch {} shell(); page(); $('#lang').focus(); };
  $('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
}
function page() {
  const k = location.hash.slice(1), key = Object.hasOwn(PAGES, k) ? k : 'home', p = PAGES[key];
  $('#main').innerHTML = p.html(); document.title = `${P(p.t)} | ${L('Толубай Банк, концепт сайта', 'Толубай Банк, сайттын концепти')}`;
  $$('#header nav a').forEach(a => a.hash === '#' + key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded', false);
  $$('[data-go]').forEach(a => a.onclick = () => { S.loan = a.dataset.go; });
  bindDep(); if (p.calc) bindLoan(p.calc); bindFx(); bindApply();
}
$('#skip').onclick = e => { e.preventDefault(); $('#main').focus(); };
addEventListener('hashchange', () => { if (location.hash === '#main') return; page(); scrollTo({ top: 0, behavior: 'instant' }); $('#main').focus({ preventScroll: true }); });
shell(); page();
}
