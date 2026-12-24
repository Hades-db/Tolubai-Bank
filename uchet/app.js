/* Шайман эсеп, учёт техники: кликабельный прототип. Разделы в V, окна с формами в DLG, действия кнопок в ACT, документы в DOC. */
{
// Заявки сотрудников пока выключены: программа только для сектора. true вернёт раздел, форму, отчёты и сроки
const WITH_TICKETS = false;

const $ = s => document.querySelector(s), KEY = 'uchet-3', UIKEY = 'uchet-ui';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

let S = read(KEY); if (S?.v !== 3) S = seed();
let U = { me: 1, f: {}, sel: [], n: 40, ...read(UIKEY) }; U.n = 40; U.sel = []; if (!S.users.some(u => u.id === U.me)) U.me = 1;
let openArgs = null, downloads = null;
const framed = window !== top;

/* ---------- Мелочи ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const MON = ['янв.', 'фев.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сен.', 'окт.', 'ноя.', 'дек.'];
const p2 = n => String(n).padStart(2, '0');
const day = t => { if (!t) return ''; const d = new Date(t); return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
const hm = t => { const d = new Date(t); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
const when = t => { const a = new Date(), b = new Date(a - DAY), s = day(t); return (s === day(a) ? 'сегодня' : s === day(b) ? 'вчера' : s) + ', ' + hm(t); };
const iso = t => { if (!t) return ''; const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const unIso = s => { if (!s) return null; const [y, m, d] = s.split('-'); return new Date(+y, m - 1, +d, 12).getTime(); };
const plural = (n, a, b, c) => { const x = Math.abs(n) % 100, y = x % 10; return x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c; };
const cnt = (n, a, b, c) => `${n} ${plural(n, a, b, c)}`;
const units = n => cnt(n, 'устройство', 'устройства', 'устройств');
const span = ms => { const h = Math.abs(ms) / HOUR; return h < 1 ? cnt(Math.max(1, Math.round(h * 60)), 'минуту', 'минуты', 'минут') : h < 48 ? cnt(Math.round(h), 'час', 'часа', 'часов') : cnt(Math.round(h / 24), 'день', 'дня', 'дней'); };
const som = n => Math.round(n).toLocaleString('ru-RU') + ' сом';
const fio = n => { const [a, b] = n.split(' '); return b ? `${a} ${b[0]}.` : a; };
const by = (a, id) => a.find(x => String(x.id) === String(id));
const it = id => by(S.items, id), em = id => by(S.emps, id), ty = id => by(S.types, id) || { name: '' }, us = id => by(S.users, id) || { name: 'Система' };
const me = () => us(U.me), can = r => me().role === 'admin' || r === 'edit' && me().role === 'spec';
const ROLE = { admin: 'Главный специалист', spec: 'Специалист', view: 'Руководитель, просмотр' };
const ST = { use: 'В работе', stock: 'На складе', fix: 'В ремонте', off: 'Списано' };
const TS = { new: 'Новая', work: 'В работе', wait: 'Ждём', done: 'Закрыта' }, PR = { 1: 'Обычная', 2: 'Срочная', 3: 'Критичная' };
const live = () => S.items.filter(i => i.st !== 'off'), tix = f => WITH_TICKETS ? S.tickets.filter(f) : [], openT = () => tix(t => t.st !== 'done'), openR = () => S.repairs.filter(r => !r.done);
const lateR = r => r.eta < new Date().setHours(0, 0, 0, 0);
const has = (...v) => { const q = (U.f.q || '').toLowerCase().trim(); return !q || q.split(/\s+/).every(w => v.join(' ').toLowerCase().includes(w)); };

const IC = {
  pc: '<rect x="6" y="2.5" width="12" height="19" rx="1.5"/><path d="M9 6.5h6M9 9.5h6"/><circle cx="12" cy="17" r="1.4"/>',
  laptop: '<rect x="4.5" y="4.5" width="15" height="10.5" rx="1.2"/><path d="M2 18.5h20l-1.5-3.5h-17z"/>',
  monitor: '<rect x="2.5" y="3.5" width="19" height="13" rx="1.4"/><path d="M12 16.5v4M8 20.5h8"/>',
  mfu: '<path d="M7 8V3h10v5M7 17H3.5V8h17v9H17"/><path d="M7 14h10v7H7z"/>',
  phone: '<path d="M3 9c0-3 18-3 18 0v2h-5V9.5H8V11H3z"/><path d="M7 11.500h10l2.500 9h-15z"/><circle cx="12" cy="16" r="2"/>',
  ups: '<rect x="7" y="2.500" width="10" height="19" rx="1.500"/><path d="M12.800 7l-2.600 5h3.600l-2.600 5"/>',
  net: '<rect x="2" y="9" width="20" height="7" rx="1.200"/><path d="M5.500 12.500h1M9 12.500h1M12.500 12.500h1M16 12.500h2.500M6 9V5M18 9V5"/>'
};
const ic = t => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[t] || '<rect x="4" y="4" width="16" height="16" rx="2"/>'}</svg>`;
const stat = s => `<span class="st"><i class="sq ${s}"></i>${ST[s]}</span>`;
// Что подключается к сети. У добавленных вручную видов техники поля тоже есть
const inNet = type => !['monitor', 'ups'].includes(type), hostName = type => ['mfu', 'phone', 'net'].includes(type) ? 'Имя в сети' : 'Имя компьютера';
const net = i => inNet(i.type) ? [i.host, i.ip].filter(Boolean).map(esc).join('<br>') : '';
const room = r => r ? (/^\d/.test(r) ? 'каб. ' + r : r) : '';
// Списка кабинетов в базе нет, он собирается из карточек. Свободная техника без кабинета лежит на складе
const STORE = 'Склад', NOROOM = 'Без кабинета', spot = i => i.room || (i.emp ? NOROOM : STORE), roomT = r => room(r).replace(/^каб\. /, 'Кабинет ');
const rooms = () => [...new Set([...live().map(spot), ...S.emps.filter(e => e.room && !e.gone).map(e => e.room)])].sort((a, b) => (a === NOROOM) - (b === NOROOM) || (a === STORE) - (b === STORE) || a.localeCompare(b, 'ru', { numeric: true }));
// «каб. 202», «Кабинет 202» и «202» это одно место
const tidy = s => { s = s.trim().replace(/^каб(инет)?[.\s]*(?=\d)/i, ''); return rooms().find(x => x.toLowerCase() === s.toLowerCase()) || s; };
const where = i => i.st === 'off' ? '' : spot(i), invName = v => v.room ? roomT(v.room) : 'Весь отдел', inPlace = (v, i) => !v.room || spot(i) === v.room;
const badIp = s => s && !(/^\d{1,3}(\.\d{1,3}){3}$/.test(s) && s.split('.').every(n => +n < 256));
// Адрес и имя не должны повторяться у двух устройств
function checkNet(ip, host, id) {
  if (badIp(ip)) throw `Адрес ${ip} записан неверно. Пример: 192.168.1.25`;
  const a = ip && live().find(i => i.id !== id && i.ip === ip), h = host && live().find(i => i.id !== id && (i.host || '').toLowerCase() === host.toLowerCase());
  if (a) throw `Адрес ${ip} уже занят: ${a.id}, ${ty(a.type).name} ${a.model}`;
  if (h) throw `Имя ${host} уже занято: ${h.id}, ${ty(h.type).name} ${h.model}`;
}
const dev = i => `<div class="dev">${ic(i.type)}<div>${esc(i.model)}<small>${esc(ty(i.type).name)}</small></div></div>`;
const devLine = i => i ? `${esc(ty(i.type).name)} ${esc(i.model)}` : '';
const ilink = i => i ? `<a class="inv" href="#tehnika-${i.id}">${i.id}</a>` : '';
const elink = id => em(id) ? `<a href="#sotrudniki-${id}">${esc(em(id).name)}</a>` : '';
const holder = i => i.st === 'off' ? '' : i.emp ? elink(i.emp) : i.st === 'fix' ? 'Мастер' : '<span class="mute">Свободно</span>';
const prio = p => p > 1 ? `<span class="pr pr${p}">${PR[p]}</span>` : '';
const opts = (list, val, first) => (first != null ? `<option value="">${first}</option>` : '') + list.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(val ?? '') ? ' selected' : ''}>${esc(t)}</option>`).join('');
const pairs = a => a.map(x => [x.id, x.name]);
const empOpts = (val, first) => opts(S.emps.filter(e => !e.gone).sort((a, b) => a.name.localeCompare(b.name, 'ru')).map(e => [e.id, `${e.name}, ${e.pos.toLowerCase()}`]), val, first);
const fld = (label, control, hint) => `<label class="fld"><span>${label}</span>${control}${hint ? `<small>${hint}</small>` : ''}</label>`;
const inp = (id, label, val = '', attr = '', hint) => fld(label, `<input id="d-${id}" name="${id}" value="${esc(val)}" ${attr}>`, hint);
const sel = (id, label, html, attr = '', hint) => fld(label, `<select id="d-${id}" name="${id}" ${attr}>${html}</select>`, hint);
const area = (id, label, val = '', attr = '') => fld(label, `<textarea id="d-${id}" name="${id}" ${attr}>${esc(val)}</textarea>`);
const btn = (a, text, id = '', cls = '') => `<button type="button" class="${cls}" data-a="${a}" data-id="${esc(id)}">${text}</button>`;
const head = (h, p, acts = '') => `<div class="head"><div><h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</div>${acts ? `<div class="acts">${acts}</div>` : ''}</div>`;
const flt = (key, html, label) => `<select id="f-${key}" data-f="${key}" aria-label="${label}">${html}</select>`;
const flq = ph => `<input id="f-q" type="search" data-f="q" value="${esc(U.f.q || '')}" placeholder="${ph}" aria-label="${ph}">`;
const canSave = () => !framed || downloads;

/* ---------- Изменения: журнал, отмена ---------- */
const log = (k, i, x, a) => S.log.push({ t: Date.now(), u: U.me, k, i, x, ...(a ? { a } : {}) });
const mkAct = (kind, items, emp, extra) => (S.acts.push({ no: S.nextAct, kind, t: Date.now(), u: U.me, items, emp, ...extra }), S.nextAct++);
let undo = null;
function mut(fn, msg, more) {
  if (!can('edit')) return toast('У руководителя только просмотр');
  undo = { s: JSON.stringify(S), msg };
  const res = fn();
  write(KEY, S); render();
  toast(msg, more ? more(res) : '', true);
  return res;
}
let tt;
function toast(msg, extra = '', un) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${extra}${un ? btn('undo', 'Отменить') : ''}`;
  t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 9000);
}
function release(i) { i.emp = null; i.st = 'stock'; i.room = ''; }
// МФУ и сеть общие: при передаче меняется ответственный, а стоят они там же
function assign(i, e) { i.emp = e.id; i.st = 'use'; if (!i.room || !['mfu', 'net'].includes(i.type)) i.room = e.room || ''; }
// Действие, сделанное из окна проверки, сразу отмечает устройство найденным
function seen(i) {
  const v = S.invs.find(x => !x.done && location.hash === '#inventarizatsiya-' + x.id); if (!v || !inPlace(v, i)) return;
  v.found[i.id] = Date.now(); v.alien = v.alien.filter(x => +x.no !== i.id); U.scan = { v: v.id, k: 'ok', no: i.id };
}

/* ---------- Что требует внимания ---------- */
function todo() {
  const now = Date.now(), L = [], T = openT();
  T.filter(t => t.due < now).sort((a, b) => b.prio - a.prio || a.due - b.due).forEach(t => L.push([t.prio > 1 ? 3 : 2, t.text, `Заявка ${t.id}. Срок прошёл ${span(now - t.due)} назад${t.who ? ', ведёт ' + fio(us(t.who).name) : ''}`, `<a class="btn sm alt" href="#zayavki-${t.id}">Открыть</a>`]));
  T.filter(t => t.st === 'new' && t.due >= now).sort((a, b) => b.prio - a.prio || a.due - b.due).forEach(t => L.push([t.prio === 3 ? 3 : 1, t.text, `Новая заявка ${t.id}. До срока ${span(t.due - now)}`, can('edit') ? btn('take', 'Взять', t.id, 'sm') : `<a class="btn sm alt" href="#zayavki-${t.id}">Открыть</a>`]));
  openR().filter(lateR).forEach(r => L.push([2, `${ty(it(r.item).type).name} ${r.item} задерживается в ремонте`, `${r.vendor || 'Своими силами'}. Обещали ${day(r.eta)}, в ремонте уже ${span(now - r.t)}`, `<a class="btn sm alt" href="#tehnika-${r.item}">Открыть</a>`]));
  S.emps.filter(e => e.leave && !e.gone).forEach(e => { const n = S.items.filter(i => i.emp === e.id).length; if (n) L.push([2, `${e.name} увольняется ${day(e.leave)}`, `Надо принять ${units(n)}`, `<a class="btn sm alt" href="#sotrudniki-${e.id}">Открыть</a>`]); });
  const low = S.parts.filter(p => p.qty < p.min);
  if (low.length) L.push([low.some(p => !p.qty) ? 2 : 1, `Заканчиваются расходники: ${low.length}`, low.map(p => `${p.name} (${p.qty})`).join(', '), btn('doc', 'Заявка на закупку', 'order', 'sm alt')]);
  S.items.filter(i => i.junk && i.st !== 'off').forEach(i => L.push([1, `${ty(i.type).name} ${i.id} предложен к списанию`, i.junk, can('admin') ? btn('dlg', 'Решить', 'off:' + i.id, 'sm alt') : `<a class="btn sm alt" href="#tehnika-${i.id}">Открыть</a>`]));
  const war = live().filter(i => i.war > now && i.war < now + 30 * DAY);
  if (war.length) L.push([1, `Гарантия заканчивается у ${cnt(war.length, 'устройства', 'устройств', 'устройств')}`, 'Проверьте их, пока ремонт бесплатный', btn('only', 'Показать', 'war', 'sm alt')]);
  S.invs.filter(v => !v.done).forEach(v => { const e = expected(v); L.push([1, `Инвентаризация не закончена: ${invName(v).toLowerCase()}`, `Найдено ${e.filter(i => v.found[i.id]).length} из ${e.length}`, `<a class="btn sm alt" href="#inventarizatsiya-${v.id}">Продолжить</a>`]); });
  return L.sort((a, b) => b[0] - a[0]);
}
const expected = v => S.items.filter(i => inPlace(v, i) && (i.st === 'use' || i.st === 'stock') && i.buy < (v.done || Infinity));

/* ---------- Разделы ---------- */
const V = {
  obzor() {
    const L = todo(), hot = L.filter(x => x[0] === 3).length, a = live(), ord = { fix: 0, use: 1, stock: 2 }, c = s => a.filter(i => i.st === s).length;
    const rest = U.all ? L : L.slice(0, 7);
    return head(L.length ? `${cnt(L.length, 'дело ждёт', 'дела ждут', 'дел ждут')} сектор, ${hot ? cnt(hot, 'срочное', 'срочных', 'срочных') : 'срочных нет'}` : 'Всё под контролем', '', can('edit') ? (WITH_TICKETS ? btn('dlg', 'Новая заявка', 'ticket') : '') + btn('dlg', 'Добавить технику', 'add:3', WITH_TICKETS ? 'alt' : '') + (WITH_TICKETS ? '' : btn('dlg', 'Отдать в ремонт', 'fix', 'alt')) : '')
      + `<section class="wall"><div class="sechead"><h2>Вся техника: ${units(a.length)}</h2><div class="legend">${['use', 'stock', 'fix'].map(s => `<span class="st"><i class="sq ${s}"></i>${ST[s]}: ${c(s)}</span>`).join('')}</div></div>`
      + rooms().map(b => { const l = a.filter(i => spot(i) === b).sort((x, y) => ord[x.st] - ord[y.st] || x.type.localeCompare(y.type)); return !l.length ? '' : `<div class="wrow"><a href="#tehnika" data-a="room" data-id="${esc(b)}">${esc(roomT(b))}</a><div class="cells">${l.map(i => `<a tabindex="-1" class="${i.st}" href="#tehnika-${i.id}" data-t="${esc(`${i.id}, ${ty(i.type).name.toLowerCase()}\n${i.model}\n${i.emp ? em(i.emp).name : ST[i.st]}${i.st === 'fix' ? ' (в ремонте)' : ''}${i.host ? '\n' + i.host : ''}${i.ip ? '\n' + i.ip : ''}`)}" aria-label="${esc(ty(i.type).name)} ${i.id}">${ic(i.type)}</a>`).join('')}</div><b>${l.length}</b></div>`; }).join('')
      + `<p class="small mute">Один квадрат равен одному устройству. Нажмите, чтобы открыть карточку.</p></section>
      <section><h2>Что сделать</h2>${L.length ? `<ul class="todo">${rest.map(([l, t, m, b]) => `<li class="l${l}"><i></i><div><b>${esc(t)}</b><small>${esc(m)}</small></div>${b}</li>`).join('')}</ul>${L.length > 7 ? `<div>${btn('all', U.all ? 'Свернуть' : `Показать ещё ${L.length - 7}`, '', 'link')}</div>` : ''}` : '<p class="empty">Долгих ремонтов, пустых полок и незаконченных проверок нет.</p>'}</section>`;
  },

  tehnika(id) {
    if (id) return card(it(id));
    const f = U.f, now = Date.now();
    const list = S.items.filter(i => (f.st ? i.st === f.st : i.st !== 'off') && (!f.room || spot(i) === f.room) && (!f.type || i.type === f.type) && (!f.only || (f.only === 'war' ? i.war > now && i.war < now + 30 * DAY : i.buy && new Date(i.buy).getFullYear() <= new Date().getFullYear() - 5)) && has(i.id, i.model, i.sn, i.acc, i.host, i.ip, room(i.room), ty(i.type).name, i.emp ? em(i.emp).name : 'склад')).sort((a, b) => !a.emp - !b.emp || b.id - a.id);
    V.rows = list;
    const n = U.sel.length;
    return head('Техника', `${units(list.length)}${f.st || f.room || f.type || f.q || f.only ? ' по выбранным условиям' : ' на учёте'}`, (can('edit') ? btn('dlg', 'Добавить технику', 'add:3') : '') + (canSave() ? btn('csv', 'Скачать таблицу', '', 'alt') : ''))
      + `<div class="filters">${flq('Номер, IP, имя, кабинет')}${flt('room', opts(rooms().map(r => [r, roomT(r)]), f.room, 'Все кабинеты'), 'Кабинет')}${flt('type', opts(S.types.map(t => [t.id, t.many]), f.type, 'Все виды'), 'Вид')}${flt('st', opts(Object.entries(ST), f.st, 'Все, кроме списанных'), 'Состояние')}${f.only ? btn('nowar', f.only === 'war' ? 'Гарантия до 30 дней: убрать' : 'Пять лет и старше: убрать', '', 'alt') : ''}</div>`
      + (n ? `<div class="note"><b>Выбрано: ${units(n)}</b><div class="acts">${btn('labels', 'Наклейки', '', 'sm')}${can('edit') ? btn('dlg', 'Выдать или передать', 'issue:' + U.sel.join('+'), 'sm alt') : ''}${btn('unsel', 'Снять выбор', '', 'sm alt')}</div></div>` : '')
      + (list.length ? `<table class="stack" id="list"><thead><tr><th><input type="checkbox" data-c="all" aria-label="Выбрать все"${n && n === list.length ? ' checked' : ''}></th><th>Номер</th><th>Устройство</th><th>Имя и IP</th><th>Где</th><th>За кем</th><th>Состояние</th></tr></thead><tbody>`
        + list.slice(0, U.n).map(i => `<tr data-go="tehnika-${i.id}"><td class="c" data-l="Выбрать"><input type="checkbox" data-c="${i.id}" aria-label="Выбрать ${i.id}"${U.sel.includes(i.id) ? ' checked' : ''}></td><td data-l="Номер">${ilink(i)}</td><td data-l="Устройство">${dev(i)}</td><td data-l="Имя и IP" class="num">${net(i)}</td><td data-l="Где">${esc(room(where(i)))}</td><td data-l="За кем">${holder(i)}</td><td data-l="Состояние">${stat(i.st)}</td></tr>`).join('')
        + `</tbody></table>${list.length > U.n ? `<div>${btn('more', `Показать ещё ${Math.min(40, list.length - U.n)} из ${list.length - U.n}`, '', 'alt')}</div>` : ''}` : '<p class="empty">Ничего не нашлось. Измените условия или добавьте технику.</p>');
  },

  zayavki(id) {
    if (id) return ticket(by(S.tickets, id));
    const f = U.f, now = Date.now(), ok = t => (!f.who || t.who === +f.who) && (!f.topic || t.topic === f.topic) && has(t.id, t.text, t.topic, em(t.emp).name, t.item || '');
    const T = S.tickets.filter(ok), late = openT().filter(t => t.due < now).length;
    V.rows = T;
    const col = (st, l) => `<div><h2>${TS[st]}${st === 'done' ? ' за неделю' : ''}<span>${l.length}</span></h2>${l.map(t => `<a class="tk" href="#zayavki-${t.id}"><div><span class="num">${t.id}</span>${prio(t.prio)}</div><b>${esc(t.text)}</b><small>${esc(fio(em(t.emp).name))}</small><div><small>${t.who ? esc(fio(us(t.who).name)) : 'Никто не взял'}</small>${st === 'done' ? `<small>${when(t.done)}</small>` : `<span class="${t.due < now ? 'bad' : 'mute'}">${t.due < now ? 'опоздание ' : 'ещё '}${span(t.due - now)}</span>`}</div></a>`).join('') || '<p class="mute small">Пусто</p>'}</div>`;
    const s = st => T.filter(t => t.st === st).sort((a, b) => a.due - b.due);
    return head('Заявки', `Открыто ${openT().length}, просрочено ${late}. Заявку сотрудника записывает специалист, который принял звонок или сообщение.`, can('edit') ? btn('dlg', 'Новая заявка', 'ticket') : '')
      + `<div class="filters">${flq('Номер, текст, сотрудник')}${flt('who', opts(pairs(S.users.filter(u => u.role !== 'view')), f.who, 'Все специалисты'), 'Специалист')}${flt('topic', opts(TOPICS.map(t => [t, t]), f.topic, 'Все темы'), 'Тема')}</div>`
      + `<div class="board" id="list">${col('new', s('new'))}${col('work', s('work'))}${col('wait', s('wait'))}${col('done', T.filter(t => t.st === 'done' && t.done > now - 7 * DAY).sort((a, b) => b.done - a.done).slice(0, f.q ? 50 : 6))}</div>`;
  },

  remont() {
    const now = Date.now(), O = openR(), D = S.repairs.filter(r => r.done).sort((a, b) => b.done - a.done), year = D.filter(r => r.done > now - 182 * DAY).reduce((s, r) => s + (r.cost || 0), 0);
    return head('Ремонт', `Сейчас в ремонте ${units(O.length)}. За полгода потрачено ${som(year)}.`, can('edit') ? btn('dlg', 'Отдать в ремонт', 'fix') : '')
      + (O.length ? `<table class="stack"><thead><tr><th>Номер</th><th>Устройство</th><th>Что случилось</th><th>Где чинят</th><th>Вернуть до</th><th></th></tr></thead><tbody>${O.map(r => { const i = it(r.item); return `<tr><td data-l="Номер">${ilink(i)}</td><td data-l="Устройство">${dev(i)}</td><td data-l="Что случилось">${esc(r.fault)}${WITH_TICKETS && r.ticket ? `<br><a class="small" href="#zayavki-${r.ticket}">Заявка ${r.ticket}</a>` : ''}</td><td data-l="Где чинят">${esc(r.vendor || 'Своими силами')}<br><span class="small mute">${esc(fio(us(r.u).name))}, ${span(now - r.t)}</span></td><td data-l="Вернуть до"><span class="${lateR(r) ? 'bad' : ''}">${day(r.eta)}</span></td><td data-l="">${can('edit') ? btn('dlg', 'Завершить', 'fixed:' + r.id, 'sm') : ''}</td></tr>`; }).join('')}</tbody></table>` : '<p class="empty">В ремонте ничего нет.</p>')
      + `<section><h2>Завершённые ремонты</h2><table class="stack" id="list"><thead><tr><th>Дата</th><th>Номер</th><th>Устройство</th><th>Что было</th><th>Итог</th><th class="r">Стоимость</th></tr></thead><tbody>${D.slice(0, U.n).map(r => { const i = it(r.item); return `<tr><td data-l="Дата">${day(r.done)}</td><td data-l="Номер">${ilink(i)}</td><td data-l="Устройство">${esc(ty(i.type).name)}<br><span class="small mute">${esc(i.model)}</span></td><td data-l="Что было">${esc(r.fault)}</td><td data-l="Итог">${esc(r.result)}<br><span class="small mute">${esc(r.vendor || 'Своими силами')}</span></td><td class="r" data-l="Стоимость">${r.cost ? som(r.cost) : 'Бесплатно'}</td></tr>`; }).join('')}</tbody></table></section>`;
  },

  sklad() {
    const low = S.parts.filter(p => p.qty < p.min).length, P = [...S.parts].sort((a, b) => a.qty / a.min - b.qty / b.min);
    return head('Склад расходников', low ? `${cnt(low, 'позиция', 'позиции', 'позиций')} ниже минимума` : 'Всего хватает', (can('edit') ? btn('dlg', 'Выдать', 'out') + btn('dlg', 'Принять', 'in', 'alt') + btn('dlg', 'Новая позиция', 'part', 'alt') : '') + (low ? btn('doc', 'Заявка на закупку', 'order', 'alt') : ''))
      + `<table class="stack"><thead><tr><th>Название</th><th>Место</th><th>Остаток</th><th class="r">Минимум</th><th></th></tr></thead><tbody>${P.map(p => `<tr><td data-l="Название">${esc(p.name)}</td><td data-l="Место">${esc(p.place)}</td><td data-l="Остаток"><b class="num ${p.qty < p.min ? 'hotink' : ''}">${p.qty} ${esc(p.unit)}</b>${p.qty < p.min ? ` <span class="small hotink">${p.qty ? 'мало' : 'закончилось'}</span>` : ''}<div class="meter ${p.qty < p.min ? 'low' : ''}"><i style="width:${Math.min(100, p.qty / (p.min * 3) * 100)}%"></i></div></td><td class="r" data-l="Минимум">${p.min}</td><td data-l="">${can('edit') ? `<div class="acts">${p.qty ? btn('dlg', 'Выдать', 'out:' + p.id, 'sm alt') : ''}${btn('dlg', 'Принять', 'in:' + p.id, 'sm alt')}</div>` : ''}</td></tr>`).join('')}</tbody></table>
      <section><h2>Последние движения</h2><table class="stack" id="list"><thead><tr><th>Когда</th><th>Что</th><th class="r">Количество</th><th>Кому или откуда</th><th>Кто оформил</th></tr></thead><tbody>${[...S.moves].reverse().slice(0, Math.min(U.n, 15)).map(m => `<tr><td data-l="Когда">${when(m.t)}</td><td data-l="Что">${esc(by(S.parts, m.part).name)}</td><td class="r" data-l="Количество">${m.d > 0 ? '+' : '−'}${Math.abs(m.d)}</td><td data-l="Кому">${m.emp ? elink(m.emp) : ''}${m.item ? ' для ' + ilink(it(m.item)) : ''}${m.x ? ' ' + esc(m.x) : ''}</td><td data-l="Оформил">${esc(fio(us(m.u).name))}</td></tr>`).join('')}</tbody></table></section>`;
  },

  inventarizatsiya(id) {
    if (id) return inventory(by(S.invs, id));
    return head('Инвентаризация', 'Пройдите по кабинету или по всему отделу со сканером или вводите номера с наклеек. Программа покажет, чего не хватает и что стоит не на своём месте.', can('edit') ? btn('dlg', 'Начать проверку', 'inv') : '')
      + `<table class="stack"><thead><tr><th>Что проверяли</th><th>Начата</th><th>Проводит</th><th>Найдено</th><th>Итог</th></tr></thead><tbody>${[...S.invs].reverse().map(v => { const e = v.total ?? expected(v).length, n = v.total != null ? v.total - v.miss.length : expected(v).filter(i => v.found[i.id]).length; return `<tr data-go="inventarizatsiya-${v.id}"><td data-l="Что проверяли"><a href="#inventarizatsiya-${v.id}">${esc(invName(v))}</a></td><td data-l="Начата">${when(v.t)}</td><td data-l="Проводит">${esc(us(v.u).name)}</td><td data-l="Найдено">${n} из ${e}<div class="meter"><i style="width:${e ? n / e * 100 : 0}%"></i></div></td><td data-l="Итог">${v.done ? (n === e ? 'Всё на месте' : `<span class="bad">Не найдено: ${e - n}</span>`) : 'Идёт проверка'}</td></tr>`; }).join('')}</tbody></table>
      <section><h2>Если учёта ещё не было</h2><p class="mute" style="max-width:70ch">Начните с одного кабинета. Подойдите к рабочему месту, нажмите «Добавить технику», выберите сотрудника и перечислите всё, что стоит на столе. Программа присвоит номера и подготовит наклейки. Бумажную опись переносить не нужно.</p>${can('edit') ? `<div>${btn('dlg', 'Добавить технику', 'add:3', 'alt')}</div>` : ''}</section>`;
  },

  sotrudniki(id) {
    if (id) return person(em(id));
    const f = U.f, L = S.emps.filter(e => !e.gone && has(e.name, e.pos, e.phone, room(e.room))).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    return head('Сотрудники', 'Кто за какую технику отвечает.', can('edit') ? btn('dlg', 'Добавить сотрудника', 'emp', 'alt') : '')
      + `<div class="filters">${flq('Имя, должность, кабинет')}</div>`
      + (L.length ? `<table class="stack" id="list"><thead><tr><th>Сотрудник</th><th>Кабинет</th><th>Внутренний</th><th>Техника</th><th class="r">На сумму</th></tr></thead><tbody>${L.map(e => { const l = S.items.filter(i => i.emp === e.id); return `<tr data-go="sotrudniki-${e.id}"><td data-l="Сотрудник">${elink(e.id)}<br><span class="small mute">${esc(e.pos)}</span>${e.leave ? `<br><span class="small hotink">Увольняется ${day(e.leave)}</span>` : ''}</td><td data-l="Кабинет">${esc(e.room)}</td><td data-l="Внутренний" class="num">${esc(e.phone)}</td><td data-l="Техника">${l.length ? units(l.length) : 'Нет'}</td><td class="r" data-l="На сумму">${som(l.reduce((s, i) => s + (i.price || 0), 0))}</td></tr>`; }).join('')}</tbody></table>` : '<p class="empty">Никого не нашлось.</p>');
  },

  otchety() {
    const now = Date.now(), days = +(U.f.per || 90), a = live(), y5 = new Date().getFullYear() - 5, old = a.filter(i => i.buy && new Date(i.buy).getFullYear() <= y5), from = now - days * DAY;
    const T = tix(t => t.st === 'done' && t.done > from), inTime = T.filter(t => t.done <= t.due).length, R = S.repairs.filter(r => r.done > from), cost = R.reduce((s, r) => s + (r.cost || 0), 0);
    const y1 = new Date().getFullYear(), years = Array.from({ length: 10 }, (_, k) => y1 - 9 + k), yc = years.map((y, k) => a.filter(i => i.buy && (k ? new Date(i.buy).getFullYear() === y : new Date(i.buy).getFullYear() <= y)).length), ym = Math.max(...yc, 1);
    const topics = TOPICS.map(t => [t, T.filter(x => x.topic === t).length]).sort((x, y) => y[1] - x[1]), tm = Math.max(topics[0][1], 1);
    const months = Array.from({ length: 6 }, (_, k) => { const d = new Date(y1, new Date().getMonth() - 5 + k, 1); return [MON[d.getMonth()].replace('мая', 'май'), S.repairs.filter(r => r.done && new Date(r.done).getMonth() === d.getMonth() && new Date(r.done).getFullYear() === d.getFullYear()).reduce((s, r) => s + (r.cost || 0), 0)]; }), mm = Math.max(...months.map(m => m[1]), 1);
    const staff = S.users.filter(u => u.role !== 'view').map(u => { const l = T.filter(t => t.who === u.id); return [u, l.length, l.length ? Math.round(l.filter(t => t.done <= t.due).length / l.length * 100) : null, l.length ? l.reduce((s, t) => s + t.done - t.t, 0) / l.length : 0]; }).filter(x => x[1]);
    const given = new Set(S.log.filter(l => l.k === 'issue' && l.t > from).map(l => l.i)).size, rank = m => [...m].sort((x, y) => y[1] - x[1]);
    const sum = (l, key, val) => rank(l.reduce((m, x) => m.set(key(x), (m.get(key(x)) || 0) + val(x)), new Map()));
    const used = sum(S.moves.filter(m => m.d < 0 && m.t > from), m => by(S.parts, m.part).name, m => -m.d), broken = sum(R, r => ty(it(r.item).type).many, () => 1);
    const bars = (l, say, none) => l.length ? `<div class="bars">${l.map(([t, n]) => `<span>${esc(t)}</span><div data-t="${esc(t)}: ${say(n)}"><i style="width:${n / l[0][1] * 85}%"></i>${n}</div>`).join('')}</div>` : `<p class="mute">${none}</p>`;
    const at = rooms().filter(b => a.some(i => spot(i) === b));
    return head(old.length ? `${old.length} из ${a.length} устройств куплены в ${y5} году или раньше` : 'Вся техника моложе пяти лет', old.length ? 'Откройте их список, чтобы подготовить план замены на следующий год.' : '', (old.length ? btn('only', 'Показать список', 'old') : '') + (canSave() ? btn('csv', 'Скачать таблицу', '', 'alt') : ''))
      + `<section><h2>Техника по годам покупки</h2><div><div class="cols">${years.map((y, k) => `<div class="${y <= y5 ? 'hot' : ''}" data-t="${y} год${k ? '' : ' и раньше'}: ${units(yc[k])}">${yc[k] || ''}<i style="height:${yc[k] / ym * 84}%"></i></div>`).join('')}</div></div><div class="xax">${years.map((y, k) => `<span>${k ? y : 'до ' + (y + 1)}</span>`).join('')}</div><div class="legend small"><span class="st"><i class="sq fix"></i>Пять лет и старше</span><span class="st"><i class="sq"></i>Новее</span></div></section>
      <section><div class="sechead"><h2>Что и где стоит</h2><span class="mute small">На сегодня, без списанного</span></div><div class="scroll"><table class="matrix" id="list"><thead><tr><th>Вид</th>${at.map(b => `<th>${esc(room(b))}</th>`).join('')}<th>Всего</th><th>Стоимость, сом</th></tr></thead><tbody>${S.types.map(t => { const l = a.filter(i => i.type === t.id); return `<tr><td>${esc(t.many)}</td>${at.map(b => `<td>${l.filter(i => spot(i) === b).length || ''}</td>`).join('')}<td>${l.length}</td><td>${Math.round(l.reduce((s, i) => s + (i.price || 0), 0)).toLocaleString('ru-RU')}</td></tr>`; }).join('')}<tr><td>Всего</td>${at.map(b => `<td>${a.filter(i => spot(i) === b).length}</td>`).join('')}<td>${a.length}</td><td>${Math.round(a.reduce((s, i) => s + (i.price || 0), 0)).toLocaleString('ru-RU')}</td></tr></tbody></table></div></section>
      <section><div class="sechead"><h2>Работа сектора</h2><div class="filters">${flt('per', opts([[30, 'За месяц'], [90, 'За три месяца'], [180, 'За полгода']], days), 'Период')}</div></div>
      <div class="figs">${WITH_TICKETS ? `<div><b>${T.length}</b><span>заявок закрыто</span></div><div><b>${T.length ? Math.round(inTime / T.length * 100) : 0}%</b><span>закрыто в срок</span></div>` : ''}<div><b>${R.length}</b><span>${plural(R.length, 'ремонт завершён', 'ремонта завершено', 'ремонтов завершено')}</span></div><div><b>${Math.round(cost).toLocaleString('ru-RU')}</b><span>сом на ремонт</span></div>${WITH_TICKETS ? '' : `<div><b>${given}</b><span>${plural(given, 'устройство выдано', 'устройства выдано', 'устройств выдано')}</span></div><div><b>${used.reduce((s, x) => s + x[1], 0)}</b><span>расходников выдано</span></div>`}</div></section>
      ${WITH_TICKETS ? `<div class="two"><section><h2>О чём просят</h2><div class="bars">${topics.map(([t, n]) => `<span>${t}</span><div data-t="${t}: ${cnt(n, 'заявка', 'заявки', 'заявок')}"><i style="width:${n / tm * 85}%"></i>${n}</div>`).join('')}</div></section>
      <section><h2>Кто закрывает заявки</h2><table><thead><tr><th>Специалист</th><th class="r">Закрыто</th><th class="r">В срок</th><th class="r">В среднем</th></tr></thead><tbody>${staff.map(([u, n, p, h]) => `<tr><td>${esc(fio(u.name))}</td><td class="r">${n}</td><td class="r">${p}%</td><td class="r">${Math.round(h / HOUR)} ч</td></tr>`).join('')}</tbody></table></section></div>` : `<div class="two"><section><h2>Что ломается чаще</h2>${bars(broken, n => cnt(n, 'ремонт', 'ремонта', 'ремонтов'), 'Ремонтов за этот срок не было.')}</section><section><h2>Какие расходники уходят</h2>${bars(used.slice(0, 7), n => n + ' шт.', 'Со склада ничего не выдавали.')}</section></div>`}
      <section><div class="sechead"><h2>Расходы на ремонт по месяцам</h2><span class="mute small">За полгода, сом</span></div><div class="cols">${months.map(([m, n]) => `<div data-t="${m}: ${som(n)}">${n ? n.toLocaleString('ru-RU') : ''}<i style="height:${n / mm * 84}%"></i></div>`).join('')}</div><div class="xax">${months.map(m => `<span>${m[0]}</span>`).join('')}</div></section>`;
  },

  zhurnal() {
    const f = U.f, L = [...S.log].reverse().filter(l => (!f.who || l.u === +f.who) && (!f.kind || l.k === f.kind) && has(l.i || '', l.x, l.i && it(l.i) ? it(l.i).model : ''));
    V.rows = L;
    return head('Журнал', 'Кто, что и когда сделал. Записи нельзя исправить или удалить.', canSave() ? btn('csv', 'Скачать таблицу', '', 'alt') : '')
      + `<div class="filters">${flq('Номер, модель, действие')}${flt('who', opts(pairs(S.users), f.who, 'Все пользователи'), 'Пользователь')}${flt('kind', opts(Object.entries(KIND), f.kind, 'Все действия'), 'Действие')}</div>`
      + (L.length ? `<table class="stack" id="list"><thead><tr><th>Когда</th><th>Кто</th><th>Номер</th><th>Что сделано</th><th>Документ</th></tr></thead><tbody>${L.slice(0, U.n).map(l => `<tr><td data-l="Когда" class="num">${when(l.t)}</td><td data-l="Кто">${esc(fio(us(l.u).name))}</td><td data-l="Номер">${ilink(it(l.i))}</td><td data-l="Что сделано">${esc(l.x)}</td><td data-l="Документ">${l.a ? btn('doc', 'Акт ' + l.a, l.a, 'link') : ''}</td></tr>`).join('')}</tbody></table>${L.length > U.n ? `<div>${btn('more', 'Показать ещё 40', '', 'alt')}</div>` : ''}` : '<p class="empty">Записей нет.</p>');
  },

  spravochniki() {
    if (!can('admin')) return head('Справочники', 'Раздел открыт только главному специалисту.');
    const line = (l, k, cols) => `<table><tbody>${l.map(x => `<tr>${cols(x)}<td class="r">${btn('dlg', 'Изменить', k + ':' + x.id, 'link')}</td></tr>`).join('')}</tbody></table>`;
    return head('Справочники', 'Кто работает в программе и из чего состоят списки.')
      + `<div class="two"><section><div class="sechead"><h2>Пользователи</h2>${btn('dlg', 'Добавить', 'user', 'link')}</div>${line(S.users, 'user', u => `<td>${esc(u.name)}<br><span class="small mute">${ROLE[u.role]}</span></td>`)}</section>
      <section><h2>Кабинеты</h2>${line(rooms().filter(b => b !== STORE && b !== NOROOM).map(id => ({ id })), 'room', b => `<td>${esc(roomT(b.id))}</td><td class="r">${live().filter(i => spot(i) === b.id).length}</td>`)}<p class="small mute">Новый кабинет появится здесь сам, когда вы впишете его в карточку техники или сотрудника.</p></section>
      <section><div class="sechead"><h2>Виды техники</h2>${btn('dlg', 'Добавить', 'type', 'link')}</div>${line(S.types, 'type', t => `<td>${esc(t.name)}</td><td class="r">${live().filter(i => i.type === t.id).length}</td>`)}</section>
      <section><div class="sechead"><h2>${WITH_TICKETS ? 'Сроки по заявкам' : 'Название отдела'}</h2>${btn('dlg', 'Изменить', 'norms', 'link')}</div>${!WITH_TICKETS ? '' : `<table><tbody>${[3, 2, 1].map(p => `<tr><td>${PR[p]}</td><td class="r">${cnt(S.norms[p], 'час', 'часа', 'часов')}</td></tr>`).join('')}</tbody></table>`}<p>${esc(S.sector)}</p><p class="small mute">Стоит в шапке, на наклейках и в актах.</p></section></div>
      <section><h2>Данные прототипа</h2><p class="mute">Уберёт всё, что вы изменили, и вернёт вымышленный пример.</p><div>${btn('reset', 'Вернуть исходный пример', '', 'alt')}</div></section>`;
  }
};
const TOPICS = ['Печать', 'Компьютер', 'Программы', 'Доступы и пароли', 'Сеть и интернет', 'Телефон'];
const KIND = { add: 'Постановка на учёт', issue: 'Выдача', return: 'Возврат', move: 'Перемещение', fix: 'В ремонт', fixed: 'Из ремонта', off: 'Списание', edit: 'Правка', inv: 'Инвентаризация', ref: 'Справочники', undo: 'Отмена' };
const NAV = [['obzor', 'Обзор'], ['tehnika', 'Техника'], ...(WITH_TICKETS ? [['zayavki', 'Заявки']] : []), ['remont', 'Ремонт'], ['sklad', 'Склад'], ['inventarizatsiya', 'Инвентаризация'], ['sotrudniki', 'Сотрудники'], ['otchety', 'Отчёты'], ['zhurnal', 'Журнал'], ['spravochniki', 'Справочники']];
const lost = '<p class="empty">Такой записи нет. Возможно, вы вернули исходный пример.</p>';

const label = i => `<div class="label">${qrSvg(String(i.id))}<div><b>${i.id}</b>${esc(ty(i.type).name)}<br>${esc(i.model)}<br>${esc(S.sector)}</div></div>`;

function card(i) {
  if (!i) return lost;
  const rep = openR().find(r => r.item === i.id), T = tix(t => t.item === i.id).reverse(), gap = '<span class="mute">Не указано</span>', H = S.log.filter(l => l.i === i.id).reverse(), spent = S.repairs.filter(r => r.item === i.id).reduce((s, r) => s + (r.cost || 0), 0), now = Date.now();
  let a = '';
  if (can('edit')) {
    if (i.st === 'use') a = btn('dlg', 'Передать другому', 'issue:' + i.id) + btn('dlg', 'Вернуть на склад', 'back:' + i.id, 'alt') + btn('dlg', 'В ремонт', 'fix:' + i.id, 'alt');
    if (i.st === 'stock') a = btn('dlg', 'Выдать', 'issue:' + i.id) + btn('dlg', 'В ремонт', 'fix:' + i.id, 'alt');
    if (rep) a = btn('dlg', 'Завершить ремонт', 'fixed:' + rep.id);
    if (i.st === 'stock' && can('admin')) a += btn('dlg', 'Списать', 'off:' + i.id, 'alt');
    if (i.st !== 'off') a += btn('dlg', 'Изменить', 'edit:' + i.id, 'alt');
  }
  return `<div><a href="#tehnika">Вся техника</a></div>` + head(`${esc(ty(i.type).name)} <span class="num">${i.id}</span>`, esc(i.model), a)
    + (i.junk && i.st !== 'off' ? `<div class="note"><span><b>Предложено списать.</b> ${esc(i.junk)}</span>${can('admin') ? btn('dlg', 'Принять решение', 'off:' + i.id, 'sm') : '<span class="mute">Решает главный специалист</span>'}</div>` : '')
    + (rep ? `<div class="note"><span><b>${esc(rep.fault)}.</b> ${esc(rep.vendor || 'Ремонт своими силами')}, вернуть до ${day(rep.eta)}</span></div>` : '')
    + `<div class="card"><div style="display:grid;gap:30px"><dl class="facts">${[['Состояние', stat(i.st)], ['За кем числится', holder(i)], ['Кабинет', i.st === 'off' ? '' : i.room || !i.emp ? esc(spot(i)) : gap], ...(inNet(i.type) ? [[hostName(i.type), i.host ? esc(i.host) : gap], ['IP-адрес', i.ip ? `<span class="num">${esc(i.ip)}</span>` : gap]] : []), ['Серийный номер', esc(i.sn)], ['Номер в бухгалтерии', esc(i.acc)], ['Куплено', day(i.buy)], ['Гарантия', i.war ? (i.war > now ? 'до ' + day(i.war) : 'закончилась ' + day(i.war)) : ''], ['Цена', i.price ? som(i.price) : ''], ['Потрачено на ремонт', spent ? som(spent) : ''], ['Примечание', esc(i.note)]].filter(x => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <section><h2>История</h2><ul class="hist">${H.map(l => `<li><time>${when(l.t)}</time><div>${esc(l.x)} ${l.a ? btn('doc', 'Акт ' + l.a, l.a, 'link') : ''}<small>${esc(us(l.u).name)}</small></div></li>`).join('')}</ul></section></div>
      <div class="side">${label(i)}${btn('labels', 'Наклейка для печати', i.id, 'alt')}${WITH_TICKETS && can('edit') && i.st !== 'off' ? btn('dlg', 'Заявка по устройству', 'ticket:' + i.id, 'alt') : ''}${T.length ? `<h2>Заявки: ${T.length}</h2>${T.slice(0, 5).map(t => `<a class="small" href="#zayavki-${t.id}">${t.id}. ${esc(t.text)}</a>`).join('')}` : ''}</div></div>`;
}

function ticket(t) {
  if (!t) return lost;
  const i = it(t.item), now = Date.now(), e = em(t.emp);
  const a = !can('edit') ? '' : t.st === 'done' ? btn('reopen', 'Открыть снова', t.id, 'alt') : (t.st === 'new' ? btn('take', 'Взять в работу', t.id) : btn('dlg', 'Закрыть заявку', 'close:' + t.id)) + (t.st === 'work' ? btn('dlg', 'Поставить на ожидание', 'wait:' + t.id, 'alt') : '') + (t.st === 'wait' ? btn('take', 'Вернуть в работу', t.id, 'alt') : '') + (i && (i.st === 'use' || i.st === 'stock') ? btn('dlg', 'Технику в ремонт', `fix:${i.id}:${t.id}`, 'alt') : '') + btn('dlg', 'Комментарий', 'note:' + t.id, 'alt') + btn('dlg', 'Изменить', 'tedit:' + t.id, 'alt');
  return `<div><a href="#zayavki">Все заявки</a></div>` + head(esc(t.text), `Заявка ${t.id}, ${esc(t.topic.toLowerCase())}`, a)
    + `<dl class="facts">${[['Состояние', TS[t.st]], ['Срочность', t.prio > 1 ? prio(t.prio) : PR[1]], ['Срок', t.st === 'done' ? (t.done <= t.due ? 'закрыта вовремя' : `<span class="bad">закрыта с опозданием ${span(t.done - t.due)}</span>`) : `<span class="${t.due < now ? 'bad' : ''}">${when(t.due)}</span>`], ['Кто обратился', `${elink(t.emp)}<br><span class="small mute">${esc(e.pos)}, вн. ${esc(e.phone)}</span>`], ['Как обратились', esc(t.via)], ['Исполнитель', t.who ? esc(us(t.who).name) : 'Не назначен'], ['Устройство', i ? `${ilink(i)} ${devLine(i)}<br>${stat(i.st)}` : ''], ['Что сделано', esc(t.fix)]].filter(x => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <section><h2>Ход работы</h2><ul class="hist">${[...t.log].reverse().map(l => `<li><time>${when(l.t)}</time><div>${esc(l.x)}<small>${esc(us(l.u).name)}</small></div></li>`).join('')}<li><time>${when(t.t)}</time><div>Заявка создана<small>${esc(e.name)}</small></div></li></ul></section>`;
}

function person(e) {
  if (!e) return lost;
  const L = S.items.filter(i => i.emp === e.id), T = tix(t => t.emp === e.id).reverse(), M = S.moves.filter(m => m.emp === e.id).reverse();
  return `<div><a href="#sotrudniki">Все сотрудники</a></div>` + head(esc(e.name), `${esc(e.pos)}${e.room ? ', ' + esc(room(e.room)) : ''}${e.phone ? ', внутренний ' + esc(e.phone) : ''}${e.gone ? '. Уволен(а)' : ''}`, can('edit') && !e.gone ? btn('dlg', 'Выдать технику', 'give:' + e.id) + (e.leave ? '' : btn('dlg', 'Увольняется', 'leave:' + e.id, 'alt')) + btn('dlg', 'Изменить', 'emp:' + e.id, 'alt') : '')
    + (e.leave && !e.gone ? `<div class="note"><span><b>Последний день ${day(e.leave)}.</b> ${L.length ? `Надо принять ${units(L.length)}` : 'Вся техника сдана'}</span><div class="acts">${btn('doc', 'Обходной лист', 'leave:' + e.id, 'sm')}${can('edit') ? (L.some(i => i.st === 'use') ? btn('takeall', 'Принять всё на склад', e.id, 'sm alt') : L.length ? '' : btn('gone', 'Закрыть карточку', e.id, 'sm alt')) : ''}</div></div>` : '')
    + `<section><div class="sechead"><h2>${L.length ? `Числится ${units(L.length)} на ${som(L.reduce((s, i) => s + (i.price || 0), 0))}` : 'Техники нет'}</h2></div>${L.length ? `<table class="stack"><thead><tr><th>Номер</th><th>Устройство</th><th>Серийный номер</th><th>Состояние</th><th></th></tr></thead><tbody>${L.map(i => `<tr><td data-l="Номер">${ilink(i)}</td><td data-l="Устройство">${dev(i)}</td><td data-l="Серийный">${esc(i.sn)}</td><td data-l="Состояние">${stat(i.st)}</td><td data-l="">${can('edit') && i.st === 'use' ? btn('dlg', 'Вернуть', 'back:' + i.id, 'sm alt') : ''}</td></tr>`).join('')}</tbody></table>` : ''}</section>`
    + `<div class="${WITH_TICKETS ? 'two' : ''}">${!WITH_TICKETS ? '' : `<section><h2>Заявки: ${T.length}</h2>${T.length ? `<ul class="hist">${T.slice(0, 8).map(t => `<li><time>${day(t.t)}</time><div><a href="#zayavki-${t.id}">${esc(t.text)}</a><small>${TS[t.st]}</small></div></li>`).join('')}</ul>` : '<p class="mute">Обращений не было</p>'}</section>`}<section><h2>Получено со склада: ${M.length}</h2>${M.length ? `<ul class="hist">${M.slice(0, 8).map(m => `<li><time>${day(m.t)}</time><div>${esc(by(S.parts, m.part).name)}, ${-m.d} ${esc(by(S.parts, m.part).unit)}</div></li>`).join('')}</ul>` : '<p class="mute">Ничего не выдавали</p>'}</section></div>`;
}

function inventory(v) {
  if (!v) return lost;
  const E = expected(v), got = v.done && v.total != null ? null : E.filter(i => v.found[i.id]), n = got ? got.length : v.total - v.miss.length, total = got ? E.length : v.total;
  const left = (got ? E.filter(i => !v.found[i.id]) : v.miss.map(it)).sort((a, b) => (a.room || '').localeCompare(b.room || '', 'ru', { numeric: true })), fix = S.items.filter(i => inPlace(v, i) && i.st === 'fix');
  let scan = '';
  if (!v.done && can('edit')) {
    const r = U.scan && U.scan.v === v.id ? U.scan : null, i = r && it(r.no);
    scan = `<section class="scan"><form data-scan="${v.id}"><input id="scan" inputmode="numeric" autocomplete="off" placeholder="100001" aria-label="Номер с наклейки"><button>Отметить</button></form><div class="meter"><i style="width:${total ? n / total * 100 : 0}%"></i></div><label for="scan">Найдено ${n} из ${total}. Введите номер с наклейки или считайте её сканером.</label>`
      + (r ? `<div class="scanres" role="status">${r.k === 'ok' ? `<span><b>${r.no} на месте.</b> ${devLine(i)}, ${i.emp ? esc(em(i.emp).name) : 'склад'}</span>` : r.k === 'dup' ? `<span><b>${r.no} уже отмечен.</b> ${devLine(i)}</span>` : r.k === 'alien' ? `<span><b>${r.no} числится в другом месте:</b> ${esc(room(spot(i)))}, ${i.emp ? esc(em(i.emp).name) : 'свободно'}. ${devLine(i)}</span>${(i.st !== 'use' && i.st !== 'stock') || v.room === NOROOM ? '' : v.room === STORE && i.emp ? btn('dlg', 'Вернуть на склад', 'back:' + i.id) : btn('here', 'Перевести сюда', v.id + ':' + i.id)}` : r.k === 'off' ? `<span><b>${r.no} списан,</b> но всё ещё стоит здесь. ${devLine(i)}</span>` : `<span><b>Номера ${esc(r.no)} нет в базе.</b></span>${btn('dlg', 'Добавить технику', 'add:1')}`}</div>` : '') + '</section>';
  }
  return `<div><a href="#inventarizatsiya">Все проверки</a></div>` + head(esc(invName(v)), `${v.done ? `Проверка закончена ${when(v.done)}` : `Проверка начата ${when(v.t)}`}, проводит ${esc(us(v.u).name)}`, (v.done ? btn('doc', 'Инвентаризационная опись', 'inv:' + v.id) : can('edit') ? btn('dlg', 'Закончить проверку', 'endinv:' + v.id, 'alt') : ''))
    + scan + (v.done ? `<div class="figs"><div><b>${n}</b><span>найдено</span></div><div><b>${left.length}</b><span>не найдено</span></div><div><b>${v.alien.length}</b><span>не отсюда или без учёта</span></div></div>` : '')
    + `<section><h2>${v.done ? (left.length ? 'Не найдено' : 'Всё на месте') : left.length ? `Осталось найти: ${left.length}` : 'Всё найдено, проверку можно закончить'}</h2>${left.length ? `<table class="stack"><thead><tr><th>Номер</th><th>Устройство</th><th>Кабинет</th><th>За кем</th><th>Серийный номер</th><th></th></tr></thead><tbody>${left.map(i => `<tr><td data-l="Номер">${ilink(i)}</td><td data-l="Устройство">${dev(i)}</td><td data-l="Кабинет">${esc(spot(i))}</td><td data-l="За кем">${holder(i)}</td><td data-l="Серийный">${esc(i.sn)}</td><td data-l="">${!v.done && can('edit') ? btn('found', 'Отметить', v.id + ':' + i.id, 'sm alt') : ''}</td></tr>`).join('')}</tbody></table>` : ''}</section>`
    + (fix.length && !v.done ? `<p class="mute">В ремонте и не ищем: ${fix.map(ilink).join(', ')}</p>` : '')
    + (v.alien.length ? `<section><h2>Не отсюда или без учёта</h2><ul class="hist">${v.alien.map(x => `<li><time>${when(x.t)}</time><div><span class="inv">${esc(x.no)}</span> ${it(x.no) ? devLine(it(x.no)) : 'нет в базе'}</div></li>`).join('')}</ul></section>` : '');
}

/* ---------- Окна с формами: [заголовок, поля, кнопка, что сделать] ---------- */
const items = ids => ids.split('+').map(it).filter(Boolean);
const lines = l => `<div class="list">${l.map(i => `<div style="padding:8px 0"><span class="inv">${i.id}</span> ${devLine(i)}<br><span class="small mute">${i.emp ? esc(em(i.emp).name) : ST[i.st]}</span></div>`).join('')}</div>`;
const roomInp = val => inp('room', 'Кабинет', val, 'list="rooms" autocomplete="off"') + `<datalist id="rooms">${rooms().filter(r => r !== STORE && r !== NOROOM).map(r => `<option value="${esc(r)}">`).join('')}</datalist>`;
const docBtn = no => btn('doc', 'Открыть акт', no);
const need = (v, msg) => { if (v === '' || v == null || Number.isNaN(v)) throw msg; return v; };
const row = (k, t) => `<div class="wr"><select id="d-t${k}" name="t${k}" data-model="${k}" aria-label="Вид">${opts(pairs(S.types), t)}</select><input id="d-m${k}" name="m${k}" list="models-${t}" placeholder="Модель" aria-label="Модель"><input id="d-s${k}" name="s${k}" placeholder="Серийный номер" aria-label="Серийный номер" autocapitalize="characters"><span class="net" id="d-n${k}"${inNet(t) ? '' : ' hidden'}><input id="d-h${k}" name="h${k}" placeholder="${hostName(t)}" aria-label="${hostName(t)}" autocomplete="off"><input id="d-a${k}" name="a${k}" placeholder="IP-адрес" aria-label="IP-адрес" inputmode="decimal" autocomplete="off"></span></div>`;
const upd = (name, id, x) => { log('ref', null, x); };

const DLG = {
  add(n) {
    n = Math.max(1, +n || 3);
    const T = ['pc', 'monitor', 'phone', 'ups', 'mfu'].filter(t => by(S.types, t)), first = S.types[0].id;
    return ['Добавить технику', `<p class="mute">Опишите рабочее место целиком. Номера программа присвоит сама, начиная с ${S.nextInv}.</p>`
      + `<div class="g2">${sel('emp', 'За кем числится', empOpts(U.last, 'Пока на складе'), 'data-r="emp"')}${roomInp(U.last ? em(U.last)?.room : '')}</div><div class="rows" id="rows">${Array.from({ length: n }, (_, k) => row(k, n === 1 ? first : T[k] || first)).join('')}</div><div>${btn('addrow', 'Ещё устройство', '', 'link')}</div>`
      + `<div class="g2">${inp('buy', 'Когда купили, если известно', '', `type="date" max="${iso(Date.now())}"`)}${inp('war', 'Гарантия, месяцев', '', 'type="number" min="0" max="120" inputmode="numeric"')}</div>`
      + S.types.map(t => `<datalist id="models-${t.id}">${[...new Set([...(MODELS[t.id] || []), ...S.items.filter(i => i.type === t.id).map(i => i.model)])].map(m => `<option value="${esc(m)}">`).join('')}</datalist>`).join(''),
    'Поставить на учёт', d => {
      const L = []; for (let k = 0; ('t' + k) in d; k++) if (d['m' + k].trim()) { const n = inNet(d['t' + k]); L.push([d['t' + k], d['m' + k].trim(), d['s' + k].trim(), n ? d['h' + k].trim() : '', n ? d['a' + k].trim() : '']); }
      if (!L.length) throw 'Впишите модель хотя бы одного устройства';
      const dup = L.map(x => x[2]).filter(Boolean).find((s, k, a) => a.indexOf(s) !== k || S.items.some(i => i.sn === s)); if (dup) throw `Серийный номер ${dup} уже есть в базе`;
      L.forEach(([, , , host, ip], k) => { checkNet(ip, host); if (L.some((x, j) => j < k && (ip && x[4] === ip || host && x[3].toLowerCase() === host.toLowerCase()))) throw `${ip && L.some((x, j) => j < k && x[4] === ip) ? 'Адрес ' + ip : 'Имя ' + host} указано дважды`; });
      U.last = +d.emp || null;
      mut(() => {
        const emp = +d.emp || null, at = tidy(d.room), buy = unIso(d.buy), ids = L.map(([type, model, sn, host, ip]) => { const id = S.nextInv++; S.items.push({ id, type, model, sn, host, ip, room: at, emp, st: emp ? 'use' : 'stock', buy, war: buy && +d.war ? buy + +d.war * 30.4 * DAY : null, price: 0, acc: '', note: '' }); log('add', id, 'Принято на учёт'); return id; });
        if (emp) { const e = em(emp); if (!e.room) e.room = at; const no = mkAct('issue', ids, emp); ids.forEach(i => log('issue', i, 'Выдано: ' + em(emp).name, no)); }
        return ids;
      }, `На учёт поставлено ${units(L.length)}`, ids => btn('labels', 'Наклейки', ids.join('+')));
    }];
  },
  edit(id) {
    const i = it(id);
    return [`Изменить ${i.id}`, `<div class="g2">${sel('type', 'Вид', opts(pairs(S.types), i.type), 'data-r="net"')}${inp('model', 'Модель', i.model)}${roomInp(i.room)}</div><div class="g2" id="netbox"${inNet(i.type) ? '' : ' hidden'}>${inp('host', hostName(i.type), i.host, 'autocomplete="off"')}${inp('ip', 'IP-адрес', i.ip, 'inputmode="decimal" autocomplete="off"', 'Оставьте пустым, если адрес выдаётся автоматически')}</div><div class="g2">${inp('sn', 'Серийный номер', i.sn)}${inp('acc', 'Номер в бухгалтерии', i.acc)}${inp('buy', 'Куплено', iso(i.buy), 'type="date"')}${inp('war', 'Гарантия до', iso(i.war), 'type="date"')}${inp('price', 'Цена, сом', i.price || '', 'type="number" min="0" inputmode="numeric"')}</div>${area('note', 'Примечание', i.note)}`, 'Сохранить', d => {
      need(d.model.trim(), 'Впишите модель');
      const n = inNet(d.type), at = tidy(d.room), host = n ? d.host.trim() : '', ip = n ? d.ip.trim() : '', moved = [['Кабинет', i.room, at], ['IP-адрес', i.ip, ip], [hostName(d.type), i.host, host]].filter(([, a, b]) => (a || '') !== b).map(([t, a, b]) => `${t}: ${a || 'не указано'} → ${b || 'не указано'}`);
      if (i.st !== 'off') checkNet(ip, host, i.id);
      mut(() => { Object.assign(i, { type: d.type, host, ip, room: at, model: d.model.trim(), sn: d.sn.trim(), acc: d.acc.trim(), buy: unIso(d.buy), war: unIso(d.war), price: +d.price || 0, note: d.note.trim() }); log('edit', i.id, moved.length ? moved.join('; ') : 'Изменены данные карточки'); }, 'Карточка сохранена');
    }];
  },
  issue(ids) {
    const L = items(ids).filter(i => i.st === 'use' || i.st === 'stock');
    if (!L.length) return ['Выдать нельзя', '<p>Выбранная техника в ремонте или списана.</p>', null];
    return [L.some(i => i.emp) ? 'Передать технику' : 'Выдать технику', lines(L) + sel('emp', 'Кому', empOpts('', 'Выберите сотрудника')), 'Оформить', d => {
      const e = em(need(d.emp, 'Выберите сотрудника'));
      mut(() => { const from = L[0].emp, no = mkAct('issue', L.map(i => i.id), e.id, { from }); L.forEach(i => { log('issue', i.id, (i.emp ? `Передано: ${em(i.emp).name}, теперь ` : 'Выдано: ') + e.name, no); assign(i, e); delete i.junk; }); return no; }, `${e.name}: оформлено ${units(L.length)}`, docBtn);
    }];
  },
  give(emp) {
    const e = em(emp), L = S.items.filter(i => i.st === 'stock' && !i.junk).sort((a, b) => a.type.localeCompare(b.type));
    return [`Выдать: ${esc(e.name)}`, L.length ? `<div class="list" style="max-height:340px">${L.map(i => `<label class="chk"><input type="checkbox" name="i${i.id}" id="d-i${i.id}"><span><span class="inv">${i.id}</span> ${devLine(i)}</span></label>`).join('')}</div>` : '<p>На складе нет свободной техники.</p>', L.length ? 'Оформить' : null, d => {
      const P = L.filter(i => d['i' + i.id]); if (!P.length) throw 'Отметьте, что выдаёте';
      mut(() => { const no = mkAct('issue', P.map(i => i.id), e.id); P.forEach(i => { assign(i, e); log('issue', i.id, 'Выдано: ' + e.name, no); }); return no; }, `Выдано ${units(P.length)}`, docBtn);
    }];
  },
  back(id) {
    const i = it(id), e = em(i.emp);
    return ['Вернуть на склад', lines([i]) + sel('ok', 'Состояние', opts([['Исправно', 'Исправно'], ['Есть следы износа', 'Есть следы износа'], ['Неисправно', 'Неисправно']])) + inp('note', 'Комментарий'), 'Принять', d => mut(() => { const no = mkAct('return', [i.id], e.id, { why: d.ok + (d.note ? ', ' + d.note : '') }); log('return', i.id, `Принято на склад: ${e.name}. ${d.ok}${d.note ? ', ' + d.note : ''}`, no); release(i); seen(i); return no; }, `${i.id} на складе`, docBtn)];
  },
  fix(id, tk) {
    const i = it(id), t = tk && by(S.tickets, tk), L = S.items.filter(x => x.st === 'use' || x.st === 'stock').sort((a, b) => a.id - b.id);
    return ['Отдать в ремонт', (i ? lines([i]) : fld('Номер с наклейки', `<input id="d-item" name="item" list="allitems" inputmode="numeric" autocomplete="off"><datalist id="allitems">${L.map(x => `<option value="${x.id}">${esc(devLine(x))}</option>`).join('')}</datalist>`)) + area('fault', 'Что случилось', t ? t.text : '') + `<div class="g2">${sel('out', 'Кто чинит', opts([['', 'Мы сами'], ['1', 'Внешний сервис']]), 'data-r="vendor"')}${inp('eta', 'Вернуть до', iso(Date.now() + 5 * DAY), 'type="date"')}</div><div data-if="out" hidden>${inp('vendor', 'Название сервиса', '', 'list="vendors"')}<datalist id="vendors">${[...new Set(S.repairs.map(r => r.vendor).filter(Boolean))].map(v => `<option value="${esc(v)}">`).join('')}</datalist></div>`, 'Отдать в ремонт', d => {
      const x = i || L.find(y => String(y.id) === d.item.trim()); if (!x) throw 'Такого номера нет среди исправной техники';
      need(d.fault.trim(), 'Опишите, что случилось'); need(d.eta, 'Укажите срок'); if (d.out) need(d.vendor.trim(), 'Впишите название сервиса');
      mut(() => { const vendor = d.out ? d.vendor.trim() : '', fault = d.fault.trim(), no = vendor ? mkAct('repair', [x.id], x.emp, { vendor, fault }) : 0; S.repairs.push({ id: S.nextId++, item: x.id, t: Date.now(), fault, out: !!vendor, vendor, u: U.me, back: x.emp, eta: unIso(d.eta), ...(t ? { ticket: t.id } : {}) }); x.st = 'fix'; log('fix', x.id, `${vendor ? 'Отправлено: ' + vendor : 'Ремонт своими силами'}: ${fault}`, no); if (t) { t.log.push({ t: Date.now(), u: U.me, x: `Устройство ${x.id} отдано в ремонт` }); if (WITH_TICKETS && t.st !== 'wait') { t.st = 'wait'; t.who = t.who || U.me; } } return no; }, `${x.id} в ремонте`, no => no ? docBtn(no) : '');
    }];
  },
  fixed(id) {
    const r = by(S.repairs, id), i = it(r.item), e = em(r.back), P = S.parts.filter(p => p.qty > 0);
    return ['Завершить ремонт', lines([i]) + `<div class="g2">${sel('res', 'Итог', opts([['Исправлено', 'Исправлено'], ['junk', 'Ремонт невозможен, списать']]))}${inp('cost', 'Стоимость, сом', '', 'type="number" min="0" inputmode="numeric" placeholder="0"')}${sel('part', 'Деталь со склада', opts(P.map(p => [p.id, `${p.name}, есть ${p.qty}`]), '', 'Не понадобилась'))}${inp('qty', 'Сколько', 1, 'type="number" min="1" inputmode="numeric"')}</div>${inp('note', 'Что сделано')}` + (e && !e.gone ? `<label class="chk"><input type="checkbox" name="ret" id="d-ret" checked>Сразу вернуть: ${esc(e.name)}</label>` : ''), 'Завершить', d => {
      const p = by(S.parts, d.part), q = +d.qty || 1; if (p && q > p.qty) throw `На складе только ${p.qty}`;
      mut(() => {
        const junk = d.res === 'junk'; Object.assign(r, { done: Date.now(), cost: +d.cost || 0, result: junk ? 'Ремонт невозможен' : 'Исправлено' });
        if (p) { p.qty -= q; S.moves.push({ t: Date.now(), part: p.id, d: -q, u: U.me, item: i.id, x: '' }); }
        log('fixed', i.id, `${junk ? 'Ремонт невозможен, предложено списать' : 'Исправлено'}${d.note ? ': ' + d.note : ''}${p ? `, ${p.name} ${q} ${p.unit}` : ''}${r.cost ? ', ' + som(r.cost) : ''}`);
        if (junk) { release(i); i.junk = d.note || r.fault; } else if (d.ret && e) i.st = 'use'; else release(i);
        const t = by(S.tickets, r.ticket); if (t && t.st !== 'done') { t.st = 'work'; t.log.push({ t: Date.now(), u: U.me, x: `Ремонт ${i.id} завершён: ${r.result.toLowerCase()}` }); }
      }, d.res === 'junk' ? `${i.id} на складе, ждёт решения о списании` : `${i.id} исправлен`);
    }];
  },
  off(id) {
    const i = it(id);
    if (!can('admin')) return ['Списание', '<p>Списать технику может только главный специалист.</p>', null];
    return ['Списать технику', lines([i]) + area('why', 'Причина', i.junk || '') + (i.junk ? `<div>${btn('keep', 'Не списывать, оставить на складе', i.id, 'link')}</div>` : ''), 'Списать', d => { need(d.why.trim(), 'Укажите причину'); mut(() => { const no = mkAct('off', [i.id], null, { why: d.why.trim() }); i.st = 'off'; i.emp = null; delete i.junk; log('off', i.id, 'Списано: ' + d.why.trim(), no); return no; }, `${i.id} списан`, docBtn); }];
  },
  ticket(id) {
    const i = id && it(id), emp = i ? i.emp : '';
    return ['Новая заявка', `<div class="g2">${sel('emp', 'Кто обратился', empOpts(emp, 'Выберите сотрудника'), 'data-r="gear"')}${sel('via', 'Как обратились', opts(['Телефон', 'Мессенджер', 'Почта', 'Лично'].map(x => [x, x])))}</div>${area('text', 'Что случилось')}<div class="g2">${sel('topic', 'Тема', opts(TOPICS.map(x => [x, x])))}${sel('item', 'Устройство', gear(emp, i))}${sel('prio', 'Срочность', opts([1, 2, 3].map(p => [p, `${PR[p]}, ${cnt(S.norms[p], 'час', 'часа', 'часов')}`])))}${sel('who', 'Исполнитель', opts(pairs(S.users.filter(u => u.role !== 'view')), U.me, 'Пока никто'))}</div>`, 'Создать', d => {
      const e = em(need(d.emp, 'Выберите, кто обратился')); need(d.text.trim(), 'Опишите, что случилось');
      mut(() => { const t = Date.now(), id = S.nextTicket++, who = +d.who || null; S.tickets.push({ id, t, emp: e.id, item: +d.item || null, topic: d.topic, text: d.text.trim(), prio: +d.prio, via: d.via, who, st: who ? 'work' : 'new', due: t + S.norms[d.prio] * HOUR, log: who ? [{ t, u: U.me, x: `Исполнитель: ${us(who).name}` }] : [] }); return id; }, 'Заявка создана', id => `<a class="btn sm" href="#zayavki-${id}">Открыть</a>`);
    }];
  },
  tedit(id) {
    const t = by(S.tickets, id);
    return [`Заявка ${t.id}`, area('text', 'Что случилось', t.text) + `<div class="g2">${sel('topic', 'Тема', opts(TOPICS.map(x => [x, x]), t.topic))}${sel('item', 'Устройство', gear(t.emp, it(t.item)))}${sel('prio', 'Срочность', opts([1, 2, 3].map(p => [p, PR[p]]), t.prio))}${sel('who', 'Исполнитель', opts(pairs(S.users.filter(u => u.role !== 'view')), t.who, 'Пока никто'))}</div>`, 'Сохранить', d => { need(d.text.trim(), 'Опишите, что случилось'); mut(() => { const who = +d.who || null; if (who !== t.who) t.log.push({ t: Date.now(), u: U.me, x: who ? `Исполнитель: ${us(who).name}` : 'Исполнитель снят' }); if (+d.prio !== t.prio) t.log.push({ t: Date.now(), u: U.me, x: `Срочность: ${PR[d.prio].toLowerCase()}` }); Object.assign(t, { text: d.text.trim(), topic: d.topic, item: +d.item || null, prio: +d.prio, who, due: t.t + S.norms[d.prio] * HOUR, st: who ? (t.st === 'new' ? 'work' : t.st) : 'new' }); }, 'Заявка изменена'); }];
  },
  close(id) { const t = by(S.tickets, id); return [`Закрыть заявку ${t.id}`, `<p>${esc(t.text)}</p>` + area('fix', 'Что сделано'), 'Закрыть заявку', d => { need(d.fix.trim(), 'Напишите, что сделано'); mut(() => { t.st = 'done'; t.done = Date.now(); t.fix = d.fix.trim(); t.who = t.who || U.me; t.log.push({ t: t.done, u: U.me, x: 'Закрыто: ' + t.fix }); }, `Заявка ${t.id} закрыта`); }]; },
  wait(id) { const t = by(S.tickets, id); return ['Поставить на ожидание', area('x', 'Чего ждём'), 'Поставить', d => { need(d.x.trim(), 'Напишите, чего ждём'); mut(() => { t.st = 'wait'; t.log.push({ t: Date.now(), u: U.me, x: 'Ждём: ' + d.x.trim() }); }, `Заявка ${t.id} на ожидании`); }]; },
  note(id) { const t = by(S.tickets, id); return [`Комментарий к заявке ${t.id}`, area('x', 'Комментарий'), 'Добавить', d => { need(d.x.trim(), 'Напишите комментарий'); mut(() => t.log.push({ t: Date.now(), u: U.me, x: d.x.trim() }), 'Комментарий добавлен'); }]; },
  out(id) {
    const P = S.parts.filter(p => p.qty > 0);
    return ['Выдать со склада', sel('part', 'Что', opts(P.map(p => [p.id, `${p.name}, есть ${p.qty}`]), id)) + `<div class="g2">${inp('qty', 'Сколько', 1, 'type="number" min="1" inputmode="numeric"')}${sel('emp', 'Кому', empOpts('', 'Выберите сотрудника'), 'data-r="gear"')}</div>${sel('item', 'Для какого устройства', gear(''))}`, 'Выдать', d => { const p = by(S.parts, d.part), q = +d.qty; if (!(q > 0) || q % 1) throw 'Укажите количество целым числом'; if (q > p.qty) throw `На складе только ${p.qty}`; need(d.emp, 'Выберите сотрудника'); mut(() => { p.qty -= q; S.moves.push({ t: Date.now(), part: p.id, d: -q, u: U.me, emp: +d.emp, ...(d.item ? { item: +d.item } : {}), x: '' }); }, `Выдано: ${p.name}, ${q} ${p.unit.replace(/\.$/, '')}. Осталось ${p.qty - q}`); }];
  },
  in(id) { return ['Принять на склад', sel('part', 'Что', opts(pairs(S.parts), id)) + `<div class="g2">${inp('qty', 'Сколько', '', 'type="number" min="1" inputmode="numeric"')}${inp('x', 'Накладная или поставщик')}</div>`, 'Принять', d => { const p = by(S.parts, d.part), q = +d.qty; if (!(q > 0) || q % 1) throw 'Укажите количество целым числом'; mut(() => { p.qty += q; S.moves.push({ t: Date.now(), part: p.id, d: q, u: U.me, x: d.x.trim() || 'Поступление' }); }, `Принято: ${p.name}, ${q} ${p.unit}`); }]; },
  part() { return ['Новая позиция', inp('name', 'Название') + `<div class="g2">${inp('unit', 'Единица', 'шт.')}${inp('qty', 'Сейчас на складе', 0, 'type="number" min="0" inputmode="numeric"')}${inp('min', 'Минимум', 3, 'type="number" min="1" inputmode="numeric"', 'Ниже этого числа программа напомнит о закупке')}${inp('place', 'Место', 'Шкаф 1')}</div>`, 'Добавить', d => { need(d.name.trim(), 'Впишите название'); mut(() => { const id = S.nextId++, q = Math.max(0, Math.floor(+d.qty || 0)); S.parts.push({ id, name: d.name.trim(), unit: d.unit.trim() || 'шт.', qty: q, min: Math.max(1, Math.floor(+d.min || 1)), place: d.place.trim(), price: 0 }); if (q) S.moves.push({ t: Date.now(), part: id, d: q, u: U.me, x: 'Начальный остаток' }); }, 'Позиция добавлена'); }]; },
  inv() { const free = ['', ...rooms()].map(r => [r, S.items.filter(i => inPlace({ room: r }, i) && (i.st === 'use' || i.st === 'stock')).length]).filter(([r, n]) => n && !S.invs.some(v => v.room === r && !v.done)); return ['Начать проверку', free.length ? sel('room', 'Что проверяем', opts(free.map(([r, n]) => [r, `${invName({ room: r })}, ${units(n)}`]))) + '<p class="mute">Проверку можно прервать и продолжить позже.</p>' : '<p>Проверять нечего: техники нет или все проверки уже идут.</p>', free.length ? 'Начать' : null, d => { const id = Math.max(0, ...S.invs.map(v => v.id)) + 1; location.hash = 'inventarizatsiya-' + id; mut(() => { S.invs.push({ id, room: d.room, t: Date.now(), u: U.me, found: {}, alien: [] }); log('inv', null, `Начата инвентаризация: ${invName(d).toLowerCase()}`); }, 'Проверка начата'); }]; },
  endinv(id) { const v = by(S.invs, id), E = expected(v), miss = E.filter(i => !v.found[i.id]); return ['Закончить проверку', miss.length ? `<p>Не найдено ${units(miss.length)}. Они попадут в опись как недостача.</p>${lines(miss)}` : '<p>Вся техника на месте.</p>', 'Закончить', () => mut(() => { v.done = Date.now(); v.total = E.length; v.miss = miss.map(i => i.id); v.ids = E.map(i => i.id); log('inv', null, `Инвентаризация закончена: ${invName(v).toLowerCase()}, найдено ${E.length - miss.length} из ${E.length}`); miss.forEach(i => log('inv', i.id, 'Не найдено при инвентаризации')); }, 'Проверка закончена', () => btn('doc', 'Открыть опись', 'inv:' + v.id))]; },
  emp(id) { const e = em(id) || { name: '', pos: '', phone: '', room: '' }; return [e.id ? 'Изменить сотрудника' : 'Добавить сотрудника', inp('name', 'Фамилия и имя', e.name) + inp('pos', 'Должность', e.pos) + `<div class="g2">${roomInp(e.room)}${inp('phone', 'Внутренний номер', e.phone)}</div>${e.id ? '<p class="small mute">Если сменить кабинет, техника переедет вместе с сотрудником.</p>' : ''}`, 'Сохранить', d => { need(d.name.trim(), 'Впишите фамилию и имя'); mut(() => { const x = { name: d.name.trim(), pos: d.pos.trim() || 'Сотрудник', phone: d.phone.trim(), room: tidy(d.room) }, was = e.room || ''; if (e.id) { if (was !== x.room) S.items.filter(i => i.emp === e.id && i.st === 'use' && (i.room || '') === was).forEach(i => { i.room = x.room; log('move', i.id, `Перемещено вместе с сотрудником: ${room(spot(i))}`); }); Object.assign(e, x); } else S.emps.push({ id: S.nextId++, ...x }); log('ref', null, `${e.id ? 'Изменён' : 'Добавлен'} сотрудник: ${x.name}`); }, 'Сохранено'); }]; },
  leave(id) { const e = em(id); return [`${esc(e.name)} увольняется`, inp('day', 'Последний рабочий день', iso(Date.now() + 14 * DAY), 'type="date"') + `<p class="mute">Программа составит обходной лист и напомнит принять технику.</p>`, 'Сохранить', d => { need(d.day, 'Укажите дату'); mut(() => { e.leave = unIso(d.day); log('ref', null, `${e.name}: увольнение ${day(e.leave)}`); }, 'Обходной лист готов', () => btn('doc', 'Открыть', 'leave:' + e.id)); }]; },
  user(id) { const u = by(S.users, id) || { name: '', role: 'spec' }; return [u.id ? 'Изменить пользователя' : 'Добавить пользователя', inp('name', 'Фамилия и имя', u.name) + sel('role', 'Права', opts(Object.entries(ROLE), u.role)) + '<p class="mute small">Главный специалист списывает технику и ведёт справочники. Специалист выполняет всю ежедневную работу. Руководитель видит всё, но ничего не меняет.</p>', 'Сохранить', d => { need(d.name.trim(), 'Впишите фамилию и имя'); if (u.role === 'admin' && d.role !== 'admin' && S.users.filter(x => x.role === 'admin').length === 1) throw 'Нужен хотя бы один главный специалист'; mut(() => { log('ref', null, `${u.id ? 'Изменён' : 'Добавлен'} пользователь: ${d.name.trim()}, ${ROLE[d.role].toLowerCase()}`); if (u.id) Object.assign(u, { name: d.name.trim(), role: d.role }); else S.users.push({ id: S.nextId++, name: d.name.trim(), role: d.role }); }, 'Сохранено'); }]; },
  room(...a) { const old = a.join(':'); return ['Изменить кабинет', inp('name', 'Номер или название', old) + `<p class="small mute">Изменится у всей техники и сотрудников в этом кабинете.</p>`, 'Сохранить', d => { const x = tidy(need(d.name.trim(), 'Впишите номер или название')); mut(() => { [...S.items, ...S.emps, ...S.invs].forEach(i => { if (i.room === old) i.room = x; }); log('ref', null, `Кабинет: ${old} → ${x}`); }, 'Сохранено'); }]; },
  type(id) { const t = by(S.types, id); return [t ? 'Изменить вид' : 'Добавить вид техники', inp('name', 'Название в карточке', t?.name, 'placeholder="Проектор"') + inp('many', 'Название в списках', t?.many, 'placeholder="Проекторы"'), 'Сохранить', d => { need(d.name.trim(), 'Впишите название'); mut(() => { log('ref', null, 'Вид техники: ' + d.name.trim()); const x = { name: d.name.trim(), many: d.many.trim() || d.name.trim() }; if (t) Object.assign(t, x); else S.types.push({ id: 'x' + S.nextId++, ...x }); }, 'Сохранено'); }]; },
  norms() { return [WITH_TICKETS ? 'Сроки и название' : 'Название отдела', `<div class="g2"${WITH_TICKETS ? '' : ' hidden'}>${[3, 2, 1].map(p => inp('n' + p, `${PR[p]} заявка, часов`, S.norms[p], 'type="number" min="1" inputmode="numeric"')).join('')}</div>${inp('sector', 'Название в шапке и актах', S.sector)}`, 'Сохранить', d => mut(() => { [1, 2, 3].forEach(p => S.norms[p] = Math.max(1, +d['n' + p] || S.norms[p])); S.sector = d.sector.trim() || S.sector; log('ref', null, WITH_TICKETS ? 'Изменены сроки или название' : 'Изменено название'); }, WITH_TICKETS ? 'Сохранено. Сроки действуют для новых заявок' : 'Сохранено')]; }
};
const gear = (emp, i) => { const e = em(emp), L = e ? S.items.filter(x => x.st !== 'off' && (x.emp === e.id || ['mfu', 'net'].includes(x.type))) : []; if (i && !L.includes(i)) L.unshift(i); return opts(L.map(x => [x.id, `${x.id}, ${ty(x.type).name} ${x.model}`]), i?.id, e || i ? 'Не связано с устройством' : 'Сначала выберите сотрудника'); };

let submit = null;
function openDlg(spec, vals) {
  const [name, ...args] = spec.split(':');
  const [title, body, ok, fn] = DLG[name](...args);
  if ($('#doc').open) $('#doc').close();
  openArgs = spec; submit = fn;
  $('#dform').innerHTML = `<h2>${title}</h2>${body}<p class="err" id="derr" role="alert" hidden></p><div class="acts">${btn('cancel', ok ? 'Отмена' : 'Закрыть', '', 'alt')}${ok ? `<button>${ok}</button>` : ''}</div>`;
  if (!$('#dlg').open) $('#dlg').showModal();
  if (vals) { while (('t' + $('#rows')?.children.length) in vals) ACT.addrow(); for (const [k, v] of Object.entries(vals)) { const e = $('#d-' + CSS.escape(k)); if (!e) continue; if (e.type === 'checkbox') e.checked = !!v; else e.value = v; if (e.dataset.r) react(e, vals); if (e.dataset.model) rowType(e); } document.querySelectorAll('#dform [type=checkbox]').forEach(e => { e.checked = e.name in vals; }); }
  else ($('#dform select, #dform input, #dform textarea'))?.focus();
}
const formVals = () => Object.fromEntries(new FormData($('#dform')));
function rowType(e) { const k = e.dataset.model, h = $('#d-h' + k); $('#d-m' + k).setAttribute('list', 'models-' + e.value); $('#d-n' + k).hidden = !inNet(e.value); h.placeholder = hostName(e.value); h.setAttribute('aria-label', h.placeholder); }
function react(e, vals) {
  if (e.dataset.r === 'emp') $('#d-room').value = vals?.room ?? em(e.value)?.room ?? '';
  if (e.dataset.r === 'net') { $('#netbox').hidden = !inNet(e.value); $('#d-host').previousElementSibling.textContent = hostName(e.value); }
  if (e.dataset.r === 'gear') { $('#d-item').innerHTML = gear(e.value); if (vals?.item) $('#d-item').value = vals.item; }
  if (e.dataset.r === 'vendor') $('#dform [data-if=out]').hidden = !e.value;
}

/* ---------- Документы ---------- */
const sign = (...l) => `<div class="sign">${l.map(([who, name]) => `<div><b>${name ? esc(name) : '&nbsp;'}</b>${who}, подпись, дата</div>`).join('')}</div>`;
const tbl = (l, extra) => `<table><thead><tr><th>№</th><th>Инв. номер</th><th>Наименование</th><th>Серийный номер</th>${extra ? `<th>${extra[0]}</th>` : ''}</tr></thead><tbody>${l.map((i, k) => `<tr><td>${k + 1}</td><td class="num">${i.id}</td><td>${devLine(i)}</td><td>${esc(i.sn)}</td>${extra ? `<td>${extra[1](i)}</td>` : ''}</tr>`).join('')}</tbody></table>`;
const money = i => i.price ? Math.round(i.price).toLocaleString('ru-RU') : '';
function DOC(id) {
  const top = (t, no, d) => `<p class="demo">Образец, данные вымышленные</p><p class="cen">${esc(S.sector)}</p><h1>${t}</h1><p class="cen">${no ? `№ ${no} от ` : ''}${day(d)}</p>`;
  const [k, x] = String(id).split(':');
  if (k === 'order') { const L = S.parts.filter(p => p.qty < p.min); return ['Заявка на закупку', top('Заявка на закупку расходных материалов', 0, Date.now()) + `<table><thead><tr><th>№</th><th>Наименование</th><th>Остаток</th><th>Минимум</th><th>Заказать</th><th>Примерно, сом</th></tr></thead><tbody>${L.map((p, n) => { const q = p.min * 2 - p.qty; return `<tr><td>${n + 1}</td><td>${esc(p.name)}</td><td>${p.qty}</td><td>${p.min}</td><td>${q} ${esc(p.unit)}</td><td>${p.price ? (q * p.price).toLocaleString('ru-RU') : ''}</td></tr>`; }).join('')}</tbody></table><p>Примерная сумма: ${som(L.reduce((s, p) => s + (p.min * 2 - p.qty) * p.price, 0))}. Цены указаны по прошлой закупке.</p>` + sign(['Составил', me().name], ['Согласовал', ''])]; }
  if (k === 'labels') { const L = items(x); return ['Наклейки', `<div class="labels">${L.map(label).join('')}</div>`]; }
  if (k === 'leave') { const e = em(x), L = S.items.filter(i => i.emp === e.id); return ['Обходной лист', top('Обходной лист: техника', 0, Date.now()) + `<p>Сотрудник: ${esc(e.name)}, ${esc(e.pos.toLowerCase())}. Последний рабочий день: ${day(e.leave)}.</p>` + (L.length ? tbl(L, ['Принято', () => '']) : '<p>Техники за сотрудником нет.</p>') + sign(['Сдал', e.name], ['Принял', me().name])]; }
  if (k === 'inv') { const v = by(S.invs, x), ids = v.ids ? v.ids.map(it) : expected(v), miss = v.miss || ids.filter(i => !v.found[i.id]).map(i => i.id); return ['Инвентаризационная опись', top('Инвентаризационная опись', v.id, v.done) + `<p>Проверено: ${esc(invName(v).toLowerCase())}. Числится ${units(ids.length)}, найдено ${ids.length - miss.length}, не найдено ${miss.length}.</p>` + tbl(ids, ['Итог', i => miss.includes(i.id) ? 'Не найдено' : 'На месте']) + sign(['Провёл проверку', us(v.u).name], ['Начальник отдела', ''])]; }
  const a = S.acts.find(y => y.no === +k); if (!a) return ['Документ', '<p>Документ не найден.</p>'];
  const L = a.items.map(it).filter(Boolean), e = em(a.emp) || { name: '', pos: '' }, u = us(a.u).name;
  if (a.kind === 'issue') return [`Акт ${a.no}`, top('Акт приёма-передачи техники', a.no, a.t) + `<p>${a.from && em(a.from) ? `${esc(em(a.from).name)} сдал(а), а сектор передал` : 'Сектор передал'} сотруднику: ${esc(e.name)}, ${esc(e.pos.toLowerCase())}${e.room ? ', ' + esc(room(e.room)) : ''}.</p>` + tbl(L, ['Стоимость, сом', money]) + '<p>Техника исправна, комплект проверен. Сотрудник отвечает за её сохранность и сообщает сектору о поломках.</p>' + sign(['Передал', u], ['Принял', e.name])];
  if (a.kind === 'return') return [`Акт ${a.no}`, top('Акт возврата техники', a.no, a.t) + `<p>Сектор принял от сотрудника: ${esc(e.name)}, ${esc(e.pos.toLowerCase())}.</p>` + tbl(L) + `<p>Состояние: ${esc(a.why)}.</p>` + sign(['Сдал', e.name], ['Принял', u])];
  if (a.kind === 'repair') return [`Акт ${a.no}`, top('Акт передачи в ремонт', a.no, a.t) + `<p>Техника передана в сервис: ${esc(a.vendor)}.</p>` + tbl(L) + `<p>Неисправность: ${esc(a.fault)}.</p>` + sign(['Передал', u], ['Принял сервис', ''])];
  return [`Акт ${a.no}`, top('Акт списания техники', a.no, a.t) + tbl(L, ['Год покупки', i => i.buy ? new Date(i.buy).getFullYear() : '']) + `<p>Причина: ${esc(a.why)}.</p>` + sign(['Составил', u], ['Утвердил', ''])];
}
let docId = null;
// Скачанный документ живёт отдельно от страницы, поэтому стили у него свои
const DOCCSS = `body{font:15px/1.5 system-ui,"Segoe UI",Arial,sans-serif;color:#0b1220;background:#fff;max-width:720px;margin:32px auto;padding:0 20px}h1{font-size:22px;text-align:center;margin:18px 0 4px}p{margin:0 0 10px}.cen{text-align:center}.demo{color:#a33e08;font-size:13px;text-align:right}
table{border-collapse:collapse;width:100%;margin:18px 0;font-size:14px}th,td{border:1px solid #8c96a8;padding:6px 8px;text-align:left}tr{break-inside:avoid}
.sign{display:grid;grid-template-columns:1fr 1fr;gap:34px;margin-top:64px}.sign div{border-top:1px solid #0b1220;padding-top:4px;font-size:13px}.sign b{display:block;margin-top:-34px;padding-bottom:12px;font-weight:500;font-size:14px}
.labels{display:grid;grid-template-columns:repeat(auto-fill,60mm);gap:3mm}.label{display:grid;grid-template-columns:92px 1fr;gap:10px;align-items:center;padding:10px;font-size:12px;line-height:1.3;border:1px solid #c9d0dc;border-radius:8px;box-sizing:border-box;break-inside:avoid}.label svg{width:92px;height:92px;display:block}.label b{display:block;font-size:23px;line-height:1.1}
@media print{body{margin:0;max-width:none;padding:0}}`;
function openDoc(id) {
  const [t, html] = DOC(id); docId = id;
  $('#paper').innerHTML = html;
  $('#docbar').innerHTML = `<span>${esc(t)}</span>${framed ? (downloads ? btn('savedoc', 'Скачать для печати') : '') : btn('print', 'Печать')}${btn('closedoc', 'Закрыть')}`;
  if (!$('#doc').open) $('#doc').showModal(); $('#doc').scrollTop = 0;
}
async function save(filename, data) {
  if (downloads) { try { await downloads.save({ filename, data }); } catch (e) { if (e?.code !== 'declined') toast('Не получилось сохранить файл'); } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data])); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3);
}

/* ---------- Кнопки ---------- */
const ACT = {
  dlg: id => openDlg(id), cancel: () => $('#dlg').close(), doc: id => openDoc(id), closedoc: () => $('#doc').close(), print: () => print(),
  // Отмена возвращает данные, но журнал, акты и номера остаются: след о действии не пропадает
  undo() {
    if (!undo) return;
    const { log: l, acts, nextAct, nextInv, nextTicket } = S, full = undo.full;
    S = JSON.parse(undo.s); if (!full) { Object.assign(S, { log: l, acts, nextAct, nextInv, nextTicket }); log('undo', null, 'Отменено: ' + undo.msg); }
    undo = null; write(KEY, S); render(); toast('Действие отменено');
  },
  take: id => mut(() => { const t = by(S.tickets, id); t.log.push({ t: Date.now(), u: U.me, x: t.st === 'wait' ? 'Возвращено в работу' : 'Взято в работу' }); t.st = 'work'; t.who = t.who || U.me; }, `Заявка ${id} в работе`),
  reopen: id => mut(() => { const t = by(S.tickets, id); t.st = 'work'; delete t.done; delete t.fix; t.log.push({ t: Date.now(), u: U.me, x: 'Открыта снова' }); }, `Заявка ${id} снова открыта`),
  keep: id => { $('#dlg').close(); mut(() => { const i = it(id); delete i.junk; log('edit', i.id, 'Решено не списывать'); }, `${id} остаётся на складе`); },
  takeall: id => mut(() => { const e = em(id), L = S.items.filter(i => i.emp === e.id && i.st === 'use'), no = mkAct('return', L.map(i => i.id), e.id, { why: 'проверим на складе, сотрудник увольняется' }); L.forEach(i => { log('return', i.id, `Принято на склад: ${e.name}, увольнение`, no); release(i); }); return no; }, 'Техника принята на склад', docBtn),
  gone: id => mut(() => { const e = em(id); e.gone = true; log('ref', null, `Карточка сотрудника закрыта: ${e.name}`); }, 'Карточка закрыта'),
  labels: id => openDoc('labels:' + (id || U.sel.join('+'))),
  found(id) { const [v, i] = id.split(':'); mut(() => { by(S.invs, v).found[i] = Date.now(); U.scan = { v: +v, k: 'ok', no: +i }; }, `${i} отмечен`); },
  more() { U.n += 40; render(); }, all() { U.all = !U.all; render(); }, unsel() { U.sel = []; render(); }, nowar() { delete U.f.only; render(); },
  only(id) { U.f = { only: id }; location.hash = 'tehnika'; }, room(id) { U.f = { room: id }; keep = true; },
  here(id) { const [v, n] = id.split(':'), i = it(n), to = by(S.invs, v).room; mut(() => { log('move', i.id, `Перемещено: ${room(spot(i))} → ${room(to)}`); i.room = to === STORE ? '' : to; seen(i); }, `${i.id} теперь здесь: ${room(to)}`); },
  addrow() { const r = $('#rows'), k = r.children.length; r.insertAdjacentHTML('beforeend', row(k, S.types[0].id)); $('#d-t' + k).focus(); },
  reset() { undo = { s: JSON.stringify(S), full: true }; S = seed(); if (!by(S.users, U.me)) U.me = 1; write(KEY, S); U.sel = []; U.scan = null; render(); toast('Исходный пример возвращён', '', true); },
  savedoc() { const t = DOC(docId)[0]; save(`${t}.html`, `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>${esc(t)}</title><style>${DOCCSS}</style></head><body>${$('#paper').innerHTML}</body></html>`); },
  csv() {
    const v = route()[0], R = tableRows(v), q = x => { x = String(x ?? ''); if (/^[=+\-@]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; };
    if (R.length) save({ tehnika: 'tehnika', zhurnal: 'zhurnal', otchety: 'otchet' }[v] + '-' + iso(Date.now()) + '.csv', '\ufeff' + [Object.keys(R[0]), ...R.map(Object.values)].map(r => r.map(q).join(';')).join('\r\n'));
  }
};
function tableRows(v) {
  if (v === 'tehnika') return V.rows.map(i => ({ 'Номер': i.id, 'Вид': ty(i.type).name, 'Модель': i.model, 'Серийный номер': i.sn, 'Номер в бухгалтерии': i.acc, 'Имя в сети': i.host, 'IP-адрес': i.ip, 'Кабинет': where(i), 'За кем': i.emp ? em(i.emp).name : '', 'Состояние': ST[i.st], 'Куплено': iso(i.buy), 'Гарантия до': iso(i.war), 'Цена, сом': i.price || '' }));
  if (v === 'zhurnal') return V.rows.map(l => ({ 'Когда': iso(l.t) + ' ' + hm(l.t), 'Кто': us(l.u).name, 'Номер': l.i || '', 'Что сделано': l.x, 'Акт': l.a || '' }));
  if (v === 'otchety') return S.types.map(t => { const l = live().filter(i => i.type === t.id); return { 'Вид': t.many, ...Object.fromEntries(rooms().map(b => [room(b), l.filter(i => spot(i) === b).length])), 'Всего': l.length, 'Стоимость, сом': l.reduce((s, i) => s + (i.price || 0), 0) }; });
  if (v === 'zayavki') return V.rows.map(t => ({ 'Номер': t.id, 'Создана': iso(t.t), 'Состояние': TS[t.st], 'Срочность': PR[t.prio], 'Текст': t.text, 'Кто обратился': em(t.emp).name, 'Исполнитель': t.who ? us(t.who).name : '' }));
  return [];
}

/* ---------- Показ ---------- */
const route = () => { const m = location.hash.slice(1).match(/^([a-z]+)(?:-(\d+))?$/); return m && NAV.some(n => n[0] === m[1]) ? [m[1], m[2]] : ['obzor']; };
let last = '', keep = false;
function render() {
  const [v, id] = route(), a = document.activeElement, fid = a && a.id && $('#main').contains(a) ? a.id : null, pos = fid && 'selectionStart' in a ? a.selectionStart : null, now = Date.now();
  const n = { zayavki: [openT().length, openT().some(t => t.due < now)], remont: [openR().length, openR().some(lateR)], sklad: [S.parts.filter(p => p.qty < p.min).length, 1], tehnika: [live().length], sotrudniki: [S.emps.filter(e => !e.gone).length], inventarizatsiya: [S.invs.filter(x => !x.done).length] };
  $('#nav').innerHTML = NAV.filter(x => x[0] !== 'spravochniki' || can('admin')).map(([k, t]) => `<a href="#${k}"${k === v ? ' aria-current="page"' : ''}>${t}${n[k]?.[0] ? `<i class="${n[k][1] ? 'hot' : ''}">${n[k][0]}</i>` : ''}</a>`).join('');
  $('#sector').textContent = S.sector;
  $('#me').innerHTML = S.users.map(u => `<option value="${u.id}"${u.id === U.me ? ' selected' : ''}>${esc(fio(u.name))}: ${ROLE[u.role].toLowerCase()}</option>`).join('');
  $('#main').innerHTML = V[v](id);
  const back = fid && document.getElementById(fid);
  if (back) { back.focus({ preventScroll: true }); if (pos != null) try { back.setSelectionRange(pos, pos); } catch {} }
  else if ($('#scan') && !$('#dlg').open && matchMedia('(pointer:fine)').matches) $('#scan').focus({ preventScroll: true });
  write(UIKEY, { me: U.me, f: U.f, last: U.last });
}
function go() {
  const [v] = route();
  if (v !== last && !keep && last) U.f = v === 'tehnika' && U.f.only ? { only: U.f.only } : {};
  U.n = 40; if (v !== 'tehnika') U.sel = [];
  keep = false; last = v; $('#hits').hidden = true; $('#toast').hidden = $('#toast').hidden || !undo;
  if ($('#dlg').open) $('#dlg').close(); if ($('#doc').open) $('#doc').close();
  render(); scrollTo(0, 0);
  const cur = $('#nav [aria-current]'); if (cur && innerWidth < 1100) $('#nav').scrollLeft = cur.offsetLeft - 60;
}

/* ---------- Поиск по всей базе ---------- */
function find(q) {
  const box = $('#hits'), w = q.toLowerCase().trim().split(/\s+/); if (!w[0]) return box.hidden = true;
  const ok = (...v) => w.every(x => v.join(' ').toLowerCase().includes(x));
  const E = S.emps.filter(e => !e.gone && ok(e.name, e.pos, room(e.room))).slice(0, 4).map(e => `<a href="#sotrudniki-${e.id}">${esc(e.name)}<small>${esc(e.pos)}, ${units(S.items.filter(i => i.emp === e.id).length)}</small></a>`);
  const I = S.items.filter(i => ok(i.id, i.model, i.sn, i.acc, i.host, i.ip, room(i.room), ty(i.type).name, i.emp ? em(i.emp).name : '')).slice(0, 6).map(i => `<a href="#tehnika-${i.id}"><span class="inv">${i.id}</span> ${devLine(i)}<small>${[i.emp ? em(i.emp).name : ST[i.st], room(i.room), i.host, i.ip].filter(Boolean).map(esc).join(', ')}</small></a>`);
  const T = tix(t => ok(t.id, t.text)).reverse().slice(0, 3).map(t => `<a href="#zayavki-${t.id}">Заявка ${t.id}: ${esc(t.text)}<small>${TS[t.st]}, ${esc(em(t.emp).name)}</small></a>`);
  box.innerHTML = [...E, ...I, ...T].join('') || '<p class="mute">Ничего не нашлось</p>'; box.hidden = false;
}

/* ---------- События ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!e.target.closest('#find')) $('#hits').hidden = true;
  if (b) { if (b.tagName === 'BUTTON') e.preventDefault(); if (b.closest('#toast')) $('#toast').hidden = true; return ACT[b.dataset.a](b.dataset.id); }
  const tr = e.target.closest('tr[data-go]'); if (tr && !e.target.closest('a,input,button,td.c')) location.hash = tr.dataset.go;
});
document.addEventListener('input', e => { const t = e.target; if (t.id === 'q') find(t.value); else if (t.dataset.f === 'q') { U.f.q = t.value; U.n = 40; render(); } });
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'me') { U.me = +t.value; if (route()[0] === 'spravochniki' && !can('admin')) location.hash = 'obzor'; render(); }
  else if (d.f && d.f !== 'q') { if (t.value) U.f[d.f] = t.value; else delete U.f[d.f]; U.n = 40; U.sel = []; render(); }
  else if (d.c) { if (d.c === 'all') U.sel = t.checked ? V.rows.map(i => i.id) : []; else U.sel = t.checked ? [...U.sel, +d.c] : U.sel.filter(x => x !== +d.c); render(); }
  else if (d.model) rowType(t);
  else if (d.r) react(t);
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'find') { const q = $('#q').value.trim(), i = it(q), f = $('#hits a'); if (i) location.hash = 'tehnika-' + i.id; else if (f) location.hash = f.getAttribute('href'); $('#q').value = ''; $('#hits').hidden = true; }
  else if (e.target.id === 'dform') {
    if (!submit) return;
    try { const s = submit, d = formVals(), spec = openArgs; s(d); $('#dlg').close(); }
    catch (x) { if (typeof x !== 'string') throw x; const p = $('#derr'); p.textContent = x; p.hidden = false; p.scrollIntoView({ block: 'nearest' }); }
  } else if (e.target.dataset.scan) {
    const v = by(S.invs, e.target.dataset.scan), no = $('#scan').value.trim(), i = it(no); if (!no) return;
    const k = !i ? 'none' : i.st === 'off' ? 'off' : !inPlace(v, i) ? 'alien' : v.found[i.id] ? 'dup' : 'ok';
    U.scan = { v: v.id, k, no };
    if (k === 'ok') v.found[i.id] = Date.now(); else if (k !== 'dup' && !v.alien.some(x => x.no === no)) v.alien.push({ no, t: Date.now() });
    write(KEY, S); $('#scan').value = ''; render(); $('#scan').focus();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); }
  if (e.key === 'Escape') $('#hits').hidden = true;
});
const tip = $('#tip'), showTip = (t, x, y) => { tip.textContent = t; tip.hidden = false; tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, x + 14)) + 'px'; tip.style.top = (y + tip.offsetHeight + 24 > innerHeight ? y - tip.offsetHeight - 12 : y + 16) + 'px'; };
document.addEventListener('pointermove', e => { const t = e.pointerType !== 'touch' && e.target.closest?.('[data-t]'); if (t) showTip(t.dataset.t, e.clientX, e.clientY); else tip.hidden = true; });
$('#dlg').addEventListener('close', () => { openArgs = submit = null; $('#dform').innerHTML = ''; });
addEventListener('hashchange', go);
addEventListener('claude:export', e => { const R = tableRows(route()[0]); if (R.length && $('#list')) e.detail.setRows('#list', R); });

/* Новая версия страницы не стирает открытое окно */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ dlg: openArgs, vals: openArgs ? formVals() : null, doc: $('#doc').open ? docId : null }));
const start = d => { go(); if (d?.dlg) try { openDlg(d.dlg, d.vals); } catch {} else if (d?.doc) try { openDoc(d.doc); } catch {} };
hot?.ready ? hot.ready(start) : start(hot?.data);
window.claude?.use?.('downloads').then(d => { if (d) { downloads = d; if (!$('#dlg').open) render(); } });
}
