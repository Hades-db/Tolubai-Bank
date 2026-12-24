/* Вымышленные данные прототипа. Даты считаются от сегодняшнего дня, поэтому пример всегда выглядит свежим. */
const DAY = 864e5, HOUR = 36e5;

const MODELS = {
  pc: ['HP ProDesk 400 G7', 'Dell OptiPlex 3080', 'Lenovo ThinkCentre M70s', 'HP ProDesk 400 G5'],
  laptop: ['Lenovo ThinkPad E14', 'HP ProBook 450 G9', 'Dell Latitude 3520'],
  monitor: ['Samsung S24R350', 'Dell P2419H', 'AOC 24B2XH'],
  mfu: ['HP LaserJet Pro M428', 'Canon i-SENSYS MF445', 'Kyocera ECOSYS M2040dn'],
  phone: ['Yealink SIP-T31P', 'Grandstream GXP1625'],
  ups: ['APC Back-UPS 650', 'Ippon Back Basic 650'],
  net: ['Коммутатор на 24 порта', 'Точка доступа Wi-Fi'],
  counter: ['Magner 35S', 'Kisan Newton', 'Cassida 6650']
};

const FAULTS = {
  pc: ['Не включается', 'Сильно шумит и зависает', 'Не видит жёсткий диск'],
  laptop: ['Не держит заряд', 'Не работает клавиатура'],
  monitor: ['Мерцает изображение', 'Полосы на экране'],
  mfu: ['Зажёвывает бумагу', 'Бледная печать', 'Не захватывает лист'],
  phone: ['Нет гудка', 'Не слышно собеседника'],
  ups: ['Не держит нагрузку', 'Постоянно пищит'],
  net: ['Не работают порты', 'Перезагружается сам'],
  counter: ['Ошибка датчика', 'Не захватывает купюры']
};

// Кабинеты, имена компьютеров и адреса примера. Старым сохранённым данным без этих полей тоже подставляет их
const ROOMS = [, '201', '201', '202', '105', '105', '304', '302', '107', '110', '203', '204', '301', 'Касса', 'Касса', 'Касса', '305',
  '1', '2', 'Зал', 'Зал', 'Касса', 'Касса', '2', '1', 'Зал', 'Касса', '3', 'Касса', 'Зал', 'Касса', 'Касса', 'Касса', 'Касса'];
const PLACE = [, 'GO', 'BF', 'ZF', 'K1', 'K3'], HOST = { pc: 'PC', laptop: 'NB', mfu: 'MFU', phone: 'TEL', net: 'NET' };
function fillPlace(S) {
  const n = {};
  S.emps.forEach(e => { e.room ??= e.id < 34 && ROOMS[e.id] || ''; });
  S.items.forEach(i => {
    const e = S.emps.find(x => x.id === i.emp), demo = i.id < 100160 && PLACE[i.br], k = i.type + i.br;
    i.room ??= e ? (i.type === 'net' ? 'Серверная' : i.type === 'mfu' && i.br === 1 ? 'Коридор, ' + e.room : e.room) : '';
    if (demo && HOST[i.type] && e && i.host == null) {
      n[k] = (n[k] || 0) + 1; n[i.br] = (n[i.br] || 10) + 1;
      i.host = `${PLACE[i.br]}-${HOST[i.type]}-${String(n[k]).padStart(2, '0')}`; i.ip = `192.168.${i.br}.${n[i.br]}`;
    }
    i.host ??= ''; i.ip ??= '';
  });
  S.v = 2;
  return S;
}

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

  // Закрывают заявки тоже в рабочее время
  const work = (t, from) => {
    const d = new Date(t), h = d.getHours();
    if (h >= 18) d.setHours(17); else if (h < 9) d.setHours(9);
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    return Math.min(Math.max(d.getTime(), from + 12e5), now - 9e5);
  };

  const S = {
    v: 1, sector: 'Сектор технической поддержки', nextInv: 100001, nextTicket: 1001, nextAct: 1, nextId: 1000,
    norms: { 3: 4, 2: 24, 1: 72 },
    users: [
      { id: 1, name: 'Садыков Эрмек', role: 'admin' },
      { id: 2, name: 'Абдиев Нурлан', role: 'spec' },
      { id: 3, name: 'Касымова Айдана', role: 'spec' },
      { id: 4, name: 'Ли Виктор', role: 'spec' },
      { id: 5, name: 'Осмонова Гульнара', role: 'view' }
    ],
    branches: [
      { id: 1, name: 'Головной офис' }, { id: 2, name: 'Бишкекский филиал' }, { id: 3, name: 'Филиал «Запад»' },
      { id: 4, name: 'Касса 01' }, { id: 5, name: 'Касса 03' }
    ],
    types: [
      { id: 'pc', name: 'Системный блок', many: 'Системные блоки' }, { id: 'laptop', name: 'Ноутбук', many: 'Ноутбуки' },
      { id: 'monitor', name: 'Монитор', many: 'Мониторы' }, { id: 'mfu', name: 'МФУ', many: 'МФУ и принтеры' },
      { id: 'phone', name: 'IP-телефон', many: 'Телефоны' }, { id: 'ups', name: 'ИБП', many: 'ИБП' },
      { id: 'net', name: 'Сеть', many: 'Сетевое оборудование' }, { id: 'counter', name: 'Счётчик банкнот', many: 'Счётчики банкнот' }
    ],
    emps: [], items: [], repairs: [], tickets: [], parts: [], moves: [], invs: [], acts: [], log: []
  };

  // [имя, должность, отделение, набор техники]
  [
    ['Асанова Жылдыз', 'Главный бухгалтер', 1, 'acc'], ['Беков Тимур', 'Бухгалтер', 1, 'acc'], ['Волкова Ирина', 'Бухгалтер', 1, 'acc'],
    ['Джумаева Нургуль', 'Кредитный специалист', 1, 'desk'], ['Исаков Данияр', 'Кредитный специалист', 1, 'desk'], ['Ким Елена', 'Юрист', 1, 'desk'],
    ['Мамытова Салтанат', 'Отдел кадров', 1, 'desk'], ['Орозов Азамат', 'Начальник отдела кредитования', 1, 'head'], ['Петренко Олег', 'Служба безопасности', 1, 'desk'],
    ['Рыскулова Чынара', 'Экономист', 1, 'acc'], ['Сатаров Мирлан', 'Казначейство', 1, 'acc'], ['Турдубаева Асель', 'Секретарь', 1, 'desk'],
    ['Усенов Кайрат', 'Заведующий кассой', 1, 'cash'], ['Фёдорова Анна', 'Кассир', 1, 'cash'], ['Чороева Мээрим', 'Кассир', 1, 'cash'], ['Шаршеев Улан', 'Внутренний аудит', 1, 'head'],
    ['Алиева Динара', 'Директор филиала', 2, 'head'], ['Бакиров Руслан', 'Кредитный специалист', 2, 'desk'], ['Жумабаева Гүлзат', 'Операционист', 2, 'desk'], ['Иманалиева Бегимай', 'Операционист', 2, 'desk'],
    ['Кудайбергенов Адилет', 'Кассир', 2, 'cash'], ['Назарова Светлана', 'Кассир', 2, 'cash'], ['Сулайманов Эрлан', 'Кредитный специалист', 2, 'desk'],
    ['Абдраимов Канат', 'Директор филиала', 3, 'head'], ['Дуйшеева Нуриза', 'Операционист', 3, 'desk'], ['Каримова Зарина', 'Кассир', 3, 'cash'], ['Молдоев Тилек', 'Кредитный специалист', 3, 'desk'],
    ['Осипова Марина', 'Кассир', 3, 'cash'], ['Эсенова Айпери', 'Операционист', 3, 'desk'],
    ['Борбиева Назгуль', 'Старший кассир', 4, 'cash'], ['Тентиев Бекзат', 'Кассир', 4, 'cash'], ['Юсупова Лола', 'Кассир', 5, 'cash'], ['Кадырова Айжан', 'Старший кассир', 5, 'cash']
  ].forEach(([name, pos, br, kit], i) => S.emps.push({ id: i + 1, name, pos, br, kit, phone: String(200 + i * 3) }));

  const KIT = { desk: ['pc', 'monitor', 'phone'], acc: ['pc', 'monitor', 'monitor', 'phone', 'ups'], cash: ['pc', 'monitor', 'phone', 'ups', 'counter'], head: ['laptop', 'monitor', 'phone'] };
  const PRICE = { pc: 48000, laptop: 72000, monitor: 14500, mfu: 42000, phone: 6500, ups: 7800, net: 38000, counter: 56000 };
  const LIFE = { pc: 24, laptop: 12, monitor: 36, mfu: 12, phone: 12, ups: 24, net: 36, counter: 12 };
  const ev = (t, u, k, i, x, a) => S.log.push({ t, u, k, i, x, ...(a ? { a } : {}) });
  const act = (kind, t, u, items, emp, extra) => (S.acts.push({ no: S.nextAct, kind, t, u, items, emp, ...extra }), S.nextAct++);

  const add = (type, br, emp, days) => {
    const buy = at(days, 10), id = S.nextInv++, model = pick(MODELS[type]);
    const sn = Array.from({ length: 10 }, () => 'ABCDEFGHKLMNPRSTUVWXYZ23456789'[Math.floor(rnd() * 30)]).join('');
    const it = { id, type, model, sn, br, emp: emp || null, st: emp ? 'use' : 'stock', buy, war: buy + LIFE[type] * 30.4 * DAY, price: Math.round(PRICE[type] * (.8 + rnd() * .4) / 100) * 100, acc: '', note: '' };
    S.items.push(it);
    ev(buy, 1, 'add', id, 'Принято на учёт');
    if (emp) {
      const t = Math.min(buy + (2 + Math.floor(rnd() * 9)) * DAY + 5 * HOUR, now - DAY), u = pick([2, 3, 4]);
      ev(t, u, 'issue', id, 'Выдано: ' + S.emps[emp - 1].name, days < 200 ? act('issue', t, u, [id], emp) : 0);
    }
    return it;
  };
  const age = () => Math.round(40 + Math.pow(rnd(), .8) * 3000);
  S.emps.forEach(e => { const base = age(); KIT[e.kit].forEach(t => add(t, e.br, e.id, Math.max(20, base + Math.round((rnd() - .5) * 200)))); });
  [[1, 12], [1, 8], [1, 1], [2, 17], [3, 24], [4, 30], [5, 33]].forEach(([b, e]) => add('mfu', b, e, age()));
  [[1, 9], [1, 9], [2, 17], [3, 24], [4, 30], [5, 33]].forEach(([b, e]) => add('net', b, e, age()));
  ['pc', 'pc', 'laptop', 'monitor', 'monitor', 'monitor', 'phone', 'phone', 'ups', 'mfu', 'counter'].forEach(t => add(t, 1, null, 14 + Math.floor(rnd() * 60)));

  const byEmp = (emp, type) => S.items.find(i => i.emp === emp && i.type === type);
  // Две гарантии заканчиваются скоро
  byEmp(4, 'pc').war = now + 9 * DAY; byEmp(18, 'pc').war = now + 21 * DAY; byEmp(24, 'laptop').war = now + 26 * DAY;

  // Ремонт: закрытые записи за полгода
  for (let n = 0; n < 26; n++) {
    const it = pick(S.items.filter(i => i.buy < now - 220 * DAY)), t = at(8 + Math.floor(rnd() * 172)), out = rnd() > .45, u = pick([2, 3, 4]);
    const done = Math.min(t + (1 + rnd() * (out ? 12 : 3)) * DAY, now - DAY), fault = pick(FAULTS[it.type]);
    const cost = out ? Math.round(PRICE[it.type] * (.05 + rnd() * .12) / 50) * 50 : rnd() > .5 ? Math.round(300 + rnd() * 1200) : 0;
    S.repairs.push({ id: S.nextId++, item: it.id, t, fault, out, vendor: out ? pick(['Сервис-центр «Байт»', 'Мастерская «Принт»']) : '', u, back: it.emp, done, result: 'Исправлено', cost });
    ev(t, u, 'fix', it.id, `${out ? 'Отправлено в сервис' : 'Ремонт своими силами'}: ${fault.toLowerCase()}`);
    ev(done, u, 'fixed', it.id, 'Исправлено' + (cost ? `, ${cost.toLocaleString('ru-RU')} сом` : ''));
  }
  // Открытые ремонты: [сотрудник, тип, неисправность, сервис, дней назад, кто]
  const openFix = [[12, 'mfu', 'Зажёвывает бумагу', 'Мастерская «Принт»', 19, 2], [21, 'counter', 'Ошибка датчика', 'Сервис-центр «Байт»', 16, 3], [8, 'laptop', 'Не держит заряд', 'Сервис-центр «Байт»', 6, 4], [5, 'pc', 'Не включается', '', 2, 2], [28, 'ups', 'Не держит нагрузку', '', 1, 3]]
    .map(([e, type, fault, vendor, days, u]) => {
      const it = byEmp(e, type), t = at(days), rep = { id: S.nextId++, item: it.id, t, fault, out: !!vendor, vendor, u, back: e, eta: t + (vendor ? 14 : 3) * DAY };
      it.st = 'fix'; S.repairs.push(rep);
      ev(t, u, 'fix', it.id, `${vendor ? 'Отправлено: ' + vendor : 'Ремонт своими силами'}: ${fault.toLowerCase()}`, vendor ? act('repair', t, u, [it.id], e, { vendor, fault }) : 0);
      return rep;
    });
  // Не подлежат ремонту, ждут решения администратора
  const old = S.items.filter(i => i.st === 'stock' && i.type === 'monitor')[0];
  old.buy = at(3100, 10); old.war = old.buy + 1000 * DAY; old.junk = 'Не горит подсветка, ремонт дороже нового';
  S.log.find(l => l.i === old.id).t = old.buy;
  ev(at(3), 4, 'fixed', old.id, 'Ремонт невозможен, предложено списать');
  // Уже списанные
  for (let n = 0; n < 4; n++) {
    const it = add(pick(['pc', 'monitor', 'ups']), 1, null, 3200 + n * 40), t = at(30 + n * 25);
    it.st = 'off'; ev(t, 1, 'off', it.id, 'Списано: износ', act('off', t, 1, [it.id], null, { why: 'Физический износ, ремонт нецелесообразен' }));
  }

  // Заявки
  const VIA = ['Телефон', 'Телефон', 'Мессенджер', 'Почта', 'Лично'];
  const TOPIC = [
    ['Печать', 'mfu', ['Не печатает договоры', 'Закончился тонер', 'Застряла бумага', 'Полосы на листе'], ['Заменён картридж', 'Очищен тракт подачи бумаги', 'Переустановлен драйвер']],
    ['Компьютер', 'pc', ['Очень медленно работает', 'Не включается с утра', 'Синий экран'], ['Почищен от пыли, заменена термопаста', 'Переустановлена система', 'Заменён блок питания']],
    ['Программы', 'pc', ['Не открывается банковская система', 'Нужно установить Word', 'Ошибка при формировании отчёта'], ['Обновлена программа', 'Установлено и проверено', 'Исправлены настройки']],
    ['Доступы и пароли', null, ['Забыт пароль', 'Нужен доступ к общей папке', 'Учётная запись заблокирована'], ['Пароль сброшен', 'Доступ выдан по согласованию', 'Учётная запись разблокирована']],
    ['Сеть и интернет', null, ['Пропал интернет', 'Не видно сетевой диск'], ['Заменён патч-корд', 'Перезагружен коммутатор']],
    ['Телефон', 'phone', ['Нет гудка', 'Не слышно собеседника'], ['Заменена трубка', 'Перенастроена линия']],
    ['Касса', 'counter', ['Счётчик пропускает купюры', 'Ошибка на счётчике'], ['Почищены датчики', 'Заменены ролики подачи']]
  ];
  const past = [];
  for (let n = 0; n < 96; n++) {
    const w = rnd(), [topic, type, texts, fixes] = TOPIC[w < .27 ? 0 : w < .45 ? 1 : w < .63 ? 2 : w < .79 ? 3 : w < .88 ? 4 : w < .94 ? 5 : 6];
    const pool = topic === 'Касса' ? S.emps.filter(e => e.kit === 'cash') : S.emps, e = pick(pool), prio = rnd() > .85 ? 3 : rnd() > .6 ? 2 : 1;
    const t = at(1 + Math.floor(Math.pow(rnd(), 1.15) * 178)), late = rnd() > .88;
    const own = type && S.items.find(i => i.type === type && (i.emp === e.id || type === 'mfu' && i.br === e.br && i.st !== 'off'));
    past.push({ t, emp: e.id, br: e.br, item: own ? own.id : null, topic, text: pick(texts), prio, via: pick(VIA), who: pick([2, 2, 3, 3, 4]), st: 'done', done: work(t + S.norms[prio] * HOUR * (late ? 1.2 + rnd() : .1 + rnd() * .7), t), fix: pick(fixes) });
  }
  past.sort((a, b) => a.t - b.t).forEach(p => S.tickets.push({ id: S.nextTicket++, ...p, due: p.t + S.norms[p.prio] * HOUR, log: [{ t: p.t + .2 * HOUR, u: p.who, x: 'Взято в работу' }, { t: p.done, u: p.who, x: 'Закрыто: ' + p.fix }] }));
  // Открытые: [сотрудник, тип, тема, текст, срочность, часов назад, статус, исполнитель, журнал]
  [
    [21, 'counter', 'Касса', 'Счётчик выдаёт ошибку датчика, считаем вручную', 3, 27, 'wait', 3, 'Счётчик в сервисе, ждём срок'],
    [12, 'mfu', 'Печать', 'МФУ в приёмной зажёвывает бумагу', 2, 76, 'wait', 2, 'Ждём ролик захвата'],
    [2, 'pc', 'Программы', 'Не формируется отчёт за месяц', 2, 29, 'work', 4, ''],
    [5, 'pc', 'Компьютер', 'Компьютер не включается, кредитные дела внутри', 3, 1.4, 'work', 2, 'Блок питания на проверке'],
    [30, 'net', 'Сеть и интернет', 'Связь с кассой пропадает по несколько минут', 3, .7, 'new', null, ''],
    [19, 'mfu', 'Печать', 'Бледная печать, клиенты не видят текст', 1, 3, 'new', null, ''],
    [26, null, 'Доступы и пароли', 'Нужен доступ к общей папке кассиров', 1, 5, 'new', null, ''],
    [7, 'pc', 'Программы', 'Поставить программу для чтения PDF', 1, 22, 'work', 3, ''],
    [23, 'monitor', 'Компьютер', 'Мерцает монитор', 1, 26, 'work', 4, ''],
    [10, 'phone', 'Телефон', 'Не слышно собеседника', 1, 31, 'work', 3, '']
  ].forEach(([emp, type, topic, text, prio, h, st, who, note]) => {
    const t = now - h * HOUR, e = S.emps[emp - 1], it = type && (byEmp(emp, type) || S.items.find(i => i.type === type && i.br === e.br && i.st === 'use'));
    const log = who ? [{ t: t + .2 * HOUR, u: who, x: 'Взято в работу' }] : [];
    if (note) log.push({ t: t + .5 * HOUR, u: who, x: note });
    const tk = { id: S.nextTicket++, t, emp, br: e.br, item: it ? it.id : null, topic, text, prio, via: pick(VIA), who, st, due: t + S.norms[prio] * HOUR, log };
    S.tickets.push(tk);
    const rep = it && openFix.find(f => f.item === it.id); if (rep) rep.ticket = tk.id;
  });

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
  S.emps[18].leave = now + 4 * DAY;

  // Инвентаризации: одна закончена, одна идёт
  const exp = b => S.items.filter(i => i.br === b && (i.st === 'use' || i.st === 'stock'));
  const inv = (br, days, share, done) => {
    const t = at(days, 10, 5), found = {};
    exp(br).forEach((i, k, a) => { if (k < a.length * share) found[i.id] = t + (k + 1) * 9e4; });
    S.invs.push({ id: S.invs.length + 1, br, t, u: 3, found, alien: [], ...(done ? { done: t + 2 * HOUR } : {}) });
  };
  inv(5, 24, 1, true); inv(4, 1, .6, false);

  S.log.sort((a, b) => a.t - b.t);
  S.repairs.sort((a, b) => a.t - b.t);
  return fillPlace(S);
}
