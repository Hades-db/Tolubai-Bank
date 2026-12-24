/* Вымышленные данные прототипа. Даты считаются от сегодняшнего дня, поэтому пример всегда выглядит свежим. */
const DAY = 864e5, HOUR = 36e5;

const MODELS = {
  pc: ['HP ProDesk 400 G7', 'Dell OptiPlex 3080', 'Lenovo ThinkCentre M70s', 'HP ProDesk 400 G5'],
  laptop: ['Lenovo ThinkPad E14', 'HP ProBook 450 G9', 'Dell Latitude 3520'],
  monitor: ['Samsung S24R350', 'Dell P2419H', 'AOC 24B2XH'],
  mfu: ['HP LaserJet Pro M428', 'Canon i-SENSYS MF445', 'Kyocera ECOSYS M2040dn'],
  phone: ['Yealink SIP-T31P', 'Grandstream GXP1625'],
  ups: ['APC Back-UPS 650', 'Ippon Back Basic 650'],
  net: ['Коммутатор на 24 порта', 'Точка доступа Wi-Fi', 'Маршрутизатор']
};

const FAULTS = {
  pc: ['Не включается', 'Сильно шумит и зависает', 'Не видит жёсткий диск'],
  laptop: ['Не держит заряд', 'Не работает клавиатура'],
  monitor: ['Мерцает изображение', 'Полосы на экране'],
  mfu: ['Зажёвывает бумагу', 'Бледная печать', 'Не захватывает лист'],
  phone: ['Нет гудка', 'Не слышно собеседника'],
  ups: ['Не держит нагрузку', 'Постоянно пищит'],
  net: ['Не работают порты', 'Перезагружается сам']
};

// Начало имени в сети
const HOST = { pc: 'PC', laptop: 'NB', mfu: 'MFU', phone: 'TEL', net: 'NET' };

function seed() {
  const now = Date.now();
  let r = 20261;
  const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  // Рабочее время daysAgo дней назад; воскресенье сдвигаем на субботу
  const at = (daysAgo, h = 9 + Math.floor(rnd() * 8), m = Math.floor(rnd() * 60)) => {
    const d = new Date(now - daysAgo * DAY);
    if (d.getDay() === 0) d.setDate(d.getDate() - 1);
    d.setHours(h, m, 0, 0);
    return Math.min(d.getTime(), now - 6e5);
  };

  const S = {
    v: 3, sector: 'Сектор технической поддержки', nextInv: 100001, nextTicket: 1001, nextAct: 1, nextId: 1000,
    norms: { 3: 4, 2: 24, 1: 72 },
    users: [
      { id: 1, name: 'Садыков Эрмек', role: 'admin' },
      { id: 2, name: 'Абдиев Нурлан', role: 'spec' },
      { id: 3, name: 'Касымова Айдана', role: 'spec' },
      { id: 4, name: 'Ли Виктор', role: 'spec' },
      { id: 6, name: 'Беков Тимур', role: 'spec' },
      { id: 7, name: 'Ким Елена', role: 'spec' },
      { id: 5, name: 'Осмонова Гульнара', role: 'view' }
    ],
    types: [
      { id: 'pc', name: 'Системный блок', many: 'Системные блоки' }, { id: 'laptop', name: 'Ноутбук', many: 'Ноутбуки' },
      { id: 'monitor', name: 'Монитор', many: 'Мониторы' }, { id: 'mfu', name: 'МФУ', many: 'МФУ и принтеры' },
      { id: 'phone', name: 'IP-телефон', many: 'Телефоны' }, { id: 'ups', name: 'ИБП', many: 'ИБП' },
      { id: 'net', name: 'Сеть', many: 'Сетевое оборудование' }
    ],
    emps: [], items: [], repairs: [], tickets: [], parts: [], moves: [], invs: [], acts: [], log: []
  };

  // [имя, должность, кабинет, набор техники]
  [
    ['Осмонова Гульнара', 'Начальник отдела', '201', 'note'], ['Садыков Эрмек', 'Главный специалист', '201', 'desk'],
    ['Абдиев Нурлан', 'Специалист', '202', 'desk'], ['Касымова Айдана', 'Специалист', '202', 'desk'], ['Ли Виктор', 'Специалист', '202', 'desk'],
    ['Беков Тимур', 'Специалист', '203', 'desk'], ['Ким Елена', 'Специалист', '203', 'desk'], ['Молдоев Тилек', 'Стажёр', '203', 'note']
  ].forEach(([name, pos, room, kit], i) => S.emps.push({ id: i + 1, name, pos, room, kit, phone: String(200 + i * 3) }));

  const KIT = { desk: ['pc', 'monitor', 'monitor', 'phone', 'ups'], note: ['laptop', 'monitor', 'phone'] };
  const PRICE = { pc: 48000, laptop: 72000, monitor: 14500, mfu: 42000, phone: 6500, ups: 7800, net: 38000 };
  const LIFE = { pc: 24, laptop: 12, monitor: 36, mfu: 12, phone: 12, ups: 24, net: 36 };
  const ev = (t, u, k, i, x, a) => S.log.push({ t, u, k, i, x, ...(a ? { a } : {}) });
  const act = (kind, t, u, items, emp, extra) => (S.acts.push({ no: S.nextAct, kind, t, u, items, emp, ...extra }), S.nextAct++);

  const nth = {};
  const add = (type, emp, days, room, what) => {
    const buy = at(days, 10), id = S.nextInv++, model = what || pick(MODELS[type]), host = HOST[type] && emp ? `TP-${HOST[type]}-${String(nth[type] = (nth[type] || 0) + 1).padStart(2, '0')}` : '';
    const sn = Array.from({ length: 10 }, () => 'ABCDEFGHKLMNPRSTUVWXYZ23456789'[Math.floor(rnd() * 30)]).join('');
    const it = { id, type, model, sn, host, ip: host ? '192.168.10.' + (10 + (nth.ip = (nth.ip || 0) + 1)) : '', room: room || (emp ? S.emps[emp - 1].room : ''), emp: emp || null, st: emp ? 'use' : 'stock', buy, war: buy + LIFE[type] * 30.4 * DAY, price: Math.round(PRICE[type] * (.8 + rnd() * .4) / 100) * 100, acc: '', note: '' };
    S.items.push(it);
    ev(buy, 1, 'add', id, 'Принято на учёт');
    if (emp) {
      const t = Math.min(buy + (2 + Math.floor(rnd() * 9)) * DAY + 5 * HOUR, now - DAY), u = pick([2, 3, 4]);
      ev(t, u, 'issue', id, 'Выдано: ' + S.emps[emp - 1].name, days < 200 ? act('issue', t, u, [id], emp) : 0);
    }
    return it;
  };
  const age = () => Math.round(40 + Math.pow(rnd(), .8) * 3000);
  S.emps.forEach(e => { const base = e.kit === 'note' && e.id > 1 ? 70 : age(); KIT[e.kit].forEach(t => add(t, e.id, Math.max(20, base + Math.round((rnd() - .5) * 200)))); });
  [['mfu', 4], ['mfu', 6], ['net', 4, '202', 'Точка доступа Wi-Fi'], ['net', 6, '203', 'Точка доступа Wi-Fi'], ['net', 5, 'Серверная', 'Маршрутизатор'], ['net', 5, 'Серверная', 'Коммутатор на 24 порта'], ['net', 5, 'Серверная', 'Коммутатор на 24 порта'], ['ups', 5, 'Серверная', 'APC Smart-UPS 1500']]
    .forEach(([t, e, room, what]) => add(t, e, age(), room, what));
  ['pc', 'pc', 'laptop', 'laptop', 'monitor', 'monitor', 'monitor', 'phone', 'phone', 'ups', 'mfu'].forEach(t => add(t, null, 14 + Math.floor(rnd() * 60)));

  const byEmp = (emp, type) => S.items.find(i => i.emp === emp && i.type === type);
  // Две гарантии заканчиваются скоро
  byEmp(4, 'pc').war = now + 9 * DAY; byEmp(7, 'monitor').war = now + 21 * DAY;

  // Ремонт: закрытые записи за полгода
  for (let n = 0; n < 14; n++) {
    const it = pick(S.items.filter(i => i.buy < now - 220 * DAY)), t = at(8 + Math.floor(rnd() * 172)), out = rnd() > .45, u = pick([2, 3, 4]);
    const end = new Date(Math.min(t + (1 + rnd() * (out ? 12 : 3)) * DAY, now - DAY)); if (end.getDay() === 0) end.setDate(end.getDate() - 1);
    const done = Math.max(end.setHours(9 + Math.floor(rnd() * 8)), t + HOUR), fault = pick(FAULTS[it.type]);
    const cost = out ? Math.round(PRICE[it.type] * (.05 + rnd() * .12) / 50) * 50 : rnd() > .5 ? Math.round(300 + rnd() * 1200) : 0;
    S.repairs.push({ id: S.nextId++, item: it.id, t, fault, out, vendor: out ? pick(['Сервис-центр «Байт»', 'Мастерская «Принт»']) : '', u, back: it.emp, done, result: 'Исправлено', cost });
    ev(t, u, 'fix', it.id, `${out ? 'Отправлено в сервис' : 'Ремонт своими силами'}: ${fault.toLowerCase()}`);
    ev(done, u, 'fixed', it.id, 'Исправлено' + (cost ? `, ${cost.toLocaleString('ru-RU')} сом` : ''));
  }
  // Открытые ремонты: [сотрудник, тип, неисправность, сервис, дней назад, кто]
  [[4, 'mfu', 'Зажёвывает бумагу', 'Мастерская «Принт»', 19, 2], [1, 'laptop', 'Не держит заряд', 'Сервис-центр «Байт»', 6, 4], [6, 'ups', 'Не держит нагрузку', '', 1, 3]]
    .forEach(([e, type, fault, vendor, days, u]) => {
      const it = byEmp(e, type), t = at(days), rep = { id: S.nextId++, item: it.id, t, fault, out: !!vendor, vendor, u, back: e, eta: t + (vendor ? 14 : 3) * DAY };
      it.st = 'fix'; S.repairs.push(rep);
      ev(t, u, 'fix', it.id, `${vendor ? 'Отправлено: ' + vendor : 'Ремонт своими силами'}: ${fault.toLowerCase()}`, vendor ? act('repair', t, u, [it.id], e, { vendor, fault }) : 0);
    });
  // Не подлежат ремонту, ждут решения главного специалиста
  const old = S.items.filter(i => i.st === 'stock' && i.type === 'monitor')[0];
  old.buy = at(3100, 10); old.war = old.buy + 1000 * DAY; old.junk = 'Не горит подсветка, ремонт дороже нового';
  S.log.find(l => l.i === old.id).t = old.buy;
  ev(at(3), 4, 'fixed', old.id, 'Ремонт невозможен, предложено списать');
  // Уже списанные
  for (let n = 0; n < 3; n++) {
    const it = add(pick(['pc', 'monitor', 'ups']), null, 3200 + n * 40), t = at(30 + n * 25);
    it.st = 'off'; ev(t, 1, 'off', it.id, 'Списано: износ', act('off', t, 1, [it.id], null, { why: 'Физический износ, ремонт нецелесообразен' }));
  }

  // Склад расходников: [название, единица, остаток, минимум, место, цена]
  [
    ['Картридж для HP M428 (CF259A)', 'шт.', 2, 4, 'Шкаф 1', 5200], ['Картридж для Canon MF445 (057)', 'шт.', 6, 3, 'Шкаф 1', 4800], ['Тонер для Kyocera M2040 (TK-1170)', 'шт.', 1, 3, 'Шкаф 1', 3900],
    ['Мышь USB', 'шт.', 14, 5, 'Шкаф 2', 450], ['Клавиатура USB', 'шт.', 9, 5, 'Шкаф 2', 780], ['Патч-корд 3 м', 'шт.', 22, 10, 'Шкаф 2', 180], ['Кабель питания', 'шт.', 17, 6, 'Шкаф 2', 220],
    ['Кабель HDMI', 'шт.', 7, 4, 'Шкаф 2', 390], ['Блок питания ATX 450 Вт', 'шт.', 3, 2, 'Шкаф 3', 2900], ['SSD 480 ГБ', 'шт.', 4, 3, 'Сейф', 3400], ['Память DDR4 8 ГБ', 'шт.', 5, 3, 'Сейф', 1900],
    ['Аккумулятор для ИБП 12 В', 'шт.', 0, 3, 'Шкаф 3', 1650], ['Ролик захвата для HP M428', 'шт.', 2, 2, 'Шкаф 3', 900], ['Наклейки для инвентаризации', 'лист', 11, 5, 'Шкаф 1', 60]
  ].forEach(([name, unit, qty, min, place, price], i) => {
    S.parts.push({ id: i + 1, name, unit, qty, min, place, price });
    const income = at(45 + i * 4), used = Math.ceil(min * 1.3), n = Math.min(3, used);
    S.moves.push({ t: income, part: i + 1, d: qty + used, u: 1, x: 'Поступление по накладной' });
    for (let k = 0; k < n; k++) {
      const e = pick(S.emps), d = k === n - 1 ? used - (n - 1) * Math.floor(used / n) : Math.floor(used / n);
      S.moves.push({ t: at(2 + Math.floor(rnd() * 38)), part: i + 1, d: -d, u: pick([2, 3, 4]), emp: e.id, x: '' });
    }
  });
  S.moves.sort((a, b) => a.t - b.t);

  // Сотрудник увольняется, технику надо принять
  S.emps[7].leave = now + 4 * DAY;

  // Инвентаризации: одна закончена, одна идёт
  const inv = (room, days, share, done) => {
    const t = at(days, 10, 5), found = {}, E = S.items.filter(i => i.room === room && i.st === 'use');
    E.forEach((i, k) => { if (k < E.length * share) found[i.id] = t + (k + 1) * 9e4; });
    S.invs.push({ id: S.invs.length + 1, room, t, u: 3, found, alien: [], ...(done ? { done: t + HOUR, total: E.length, miss: [], ids: E.map(i => i.id) } : {}) });
  };
  inv('Серверная', 24, 1, true); inv('202', 1, .6, false);

  S.log.sort((a, b) => a.t - b.t);
  S.repairs.sort((a, b) => a.t - b.t);
  return S;
}
