// Вариант 4 «Монета». Ставки банка в объёме: 11 стопок по срокам, одна монета = 0,25% годовых
(() => {
const { SITE, L, P, A, D, n, pct, money, a, M, out, show, inp, rng, seg, sel, html, status, img, span, set, res, $, $$ } = TB;
const { sec, hd, btn, src, copy, tool: T, part: B } = TB;
const o3 = (k, c = '', lazy = 1) => `<img class="o3 ${c}" src="${img(`o-${k}.webp`)}" alt=""${lazy ? ' loading="lazy"' : ''} width="900" height="780">`;
const BG = { vklady: 'cob', kredity: 'sky', karta: 'cor', perevody: 'ice', onlayn: 'sky', biznes: 'ice', otdeleniya: 'ice', kursy: 'cob', bank: 'sky', voprosy: 'cor', novosti: 'ice', tarify: 'ice', dokumenty: 'sky', vakansii: 'cor', imushchestvo: 'sky', obrashchenie: 'ice', zayavka: 'sky' };
const tile = (k, c, o, t, v, s, cls = '') => `<a class="pt ${c} ${cls}" ${a(k)}><span class="tx"><strong>${t}</strong><b>${v}</b><span>${s}</span></span>${o3(o)}</a>`;
const GOALS = () => [['car', L('Машина', 'Унаа', 'A car'), 800000], ['house', L('Взнос за жильё', 'Үйгө алгачкы төлөм', 'A home down payment'), 1500000], ['sofa', L('Ремонт', 'Оңдоо', 'Renovation'), 300000], ['yurt', L('Той', 'Той', 'A family feast'), 500000]];

TB.theme = {
  preload: ['f/onest-c.woff2'], files: ['t4scene.js'],
  header: () => `<div class="in bar">${TB.logo()}<nav class="nav" id="nav" aria-label="${L('Разделы', 'Бөлүктөр', 'Sections')}">${['vklady', 'kredity', 'karta', 'perevody', 'kursy', 'otdeleniya'].map(k => TB.navA(k)).join('')}<span class="mm">${TB.links(p => 1).filter(k => !['vklady', 'kredity', 'karta', 'perevody', 'kursy', 'otdeleniya'].includes(k)).map(k => TB.navA(k)).join('')}${TB.langs()}${TB.eyeBtn(1)}</span></nav><div class="rt">${TB.langs()}${TB.eyeBtn()}${TB.findBtn()}${TB.menuBtn()}</div></div>`,
  footer: () => TB.foot(),
  home: () => `<section class="hero cob" id="hero"><div class="in hin"><h1>${L('Вклад до 14,5% годовых', '14,5%га чейинки аманат', 'Deposits up to 14.5% a year')}</h1>
    <form class="calc" aria-label="${L('Калькулятор вклада', 'Аманат калькулятору')}">${seg('dep.cur', L('Валюта', 'Валюта'))}<div class="fld"><label for="dep-sum">${L('Сумма вклада', 'Аманаттын суммасы')}</label>${inp('dep.sum')}${rng('dep.sum', L('Сумма вклада', 'Аманаттын суммасы'))}</div><div class="hi"><p class="lb">${L('Банк добавит за', 'Банк кошот,', 'The bank adds in')} ${out('dep.m')}</p><p class="v">${out('dep.inc')}</p></div></form></div>
    <div class="stage deco" id="stage"><picture><source media="(max-width:760px)" srcset="${img('coin-tall.webp')}"><img id="poster" src="${img('coin-wide.webp')}" alt="" fetchpriority="high"></picture><canvas id="cv" aria-hidden="true"></canvas><div id="lbl" aria-hidden="true"></div></div>
    <div class="in low"><p class="key"><i></i>${L('Одна монета в стопке это 0,25% годовых. Выберите срок:', 'Тизмедеги бир тыйын жылдык 0,25%. Мөөнөттү тандаңыз:', 'One coin in a stack is 0.25% a year. Pick a term:')} ${out('dep.m', '', 'strong')}, ${out('dep.rate', '', 'strong')}</p><div class="rg">${rng('dep.m', L('Срок', 'Мөөнөтү'))}</div><div class="acts">${btn('vklady', L('Сравнить вклады', 'Аманаттарды салыштыруу', 'Compare deposits'))}${btn('otdeleniya', L('Открыть вклад', 'Аманат ачуу'), 'b2', { what: 'vklad' })}</div>${src(1)}</div></section>
    <div class="grid4">${tile('kredity', 'sky', 'house', L('Кредиты', 'Насыялар'), `${L('от ', '', 'from ')}16%`, L('под залог, ипотека от 17%', 'күрөө менен, ипотека 17%дан', 'secured, mortgages from 17%'), 'w2')}${tile('karta', 'cor', 'card', L('Карта «Элкарт»', '«Элкарт» картасы'), '3%', L('годовых на остаток', 'калдыкка жылдык', 'a year on your balance'), 'w2')}${tile('perevody', 'ice', 'plane', L('Переводы', 'Которуулар'), D('1,5') + '%', L('за границу, без счёта', 'чет өлкөгө, эсепсиз', 'abroad, no account'))}${tile('onlayn', 'cob', 'phone', L('Онлайн-банк', 'Онлайн-банк'), `0 ${L('сом', 'сом', 'som')}`, L('подключение', 'туташуу жана тейлөө', 'to connect'))}${tile('biznes', 'ice', 'bag', L('Счёт для бизнеса', 'Бизнес эсеби', 'Business account'), `0 ${L('сом', 'сом', 'som')}`, L('открытие и ведение', 'ачуу жана тейлөө', 'to open and keep'))}${tile('perevody', 'sky', 'safe', L('Сейф', 'Сейф', 'Safe box'), `${L('от ', '', 'from ')}7 ${L('сом', 'сом', 'som')}`, L('в сутки, на срок от 181 дня', 'суткасына, 181 күндөн', 'a day, for 181 days or more'))}</div>
    ${sec(`<div class="cols wideL top"><div><h2>${L('На что копите?', 'Эмнеге топтоп жатасыз?', 'What are you saving for?')}</h2><div class="gls" role="group" aria-label="${L('Цель', 'Максат', 'Goal')}">${GOALS().map(([k, t, v], i) => `<button type="button" data-goal="${k}" data-set="goal.aim=${v}" aria-pressed="${i === 0}">${o3(k)}<span>${t}</span></button>`).join('')}</div>${T.goal()}</div><div class="gch"><div class="gp">${o3('car', '', 1)}</div>${T.goalChart()}</div></div>`, 'gl')}
    ${sec(`<div class="cols wideL top"><div><h2>${L('Обмен валюты', 'Валюта алмаштыруу', 'Currency exchange')}</h2>${T.fx()}</div><div>${T.year()}</div></div>`, 'cob fxs')}
    ${sec(`<div class="cols"><div>${o3('pin', 'mid')}</div><div><h2 data-now="open">${L('Пять отделений в Бишкеке', 'Бишкектеги беш бөлүм')}</h2><ul class="ofs">${DATA.offices.map((o, i) => `<li><strong>${P(o.name)}</strong><span>${A(o.at)}</span><span class="st" data-st="${i}">${status(o)[1]}</span></li>`).join('')}</ul><div class="acts">${btn('otdeleniya', L('Собраться в банк', 'Банкка даярдануу', 'Plan your visit'))}</div></div></div>`, 'ice')}
    ${B.safe()}${sec(`<div class="cols top"><div><h2>${L('Новости', 'Жаңылыктар')}</h2>${B.allNews()}</div>${B.news(4)}</div>`)}`,
  art: k => o3(k, 'art'),
  head(x) { const k = SITE.key.startsWith('novost-') ? 'novosti' : SITE.key, c = BG[k] || 'ice'; return `<section class="top4 ${c} k-${x.kind}"><div class="in"><div class="tt"><h1>${x.h}</h1>${x.p ? `<p class="ld">${x.p}</p>` : ''}${x.cta}${x.kind === 'tool' ? o3(x.art, 'side', 0) : ''}</div>${x.tool ? `<div class="card">${x.tool}</div>` : x.kind === 'story' ? '' : o3(x.art, 'bigo', 0)}</div></section>`; },
  preset(key, M) { if (key === 'vklady') M.dep.s.m = 24; if (key === 'home') M.goal.s.aim = 800000; },
  init(key) {
    if (key !== 'home') return;
    const gp = $('.gp img'), gb = $$('[data-goal]'); gb.forEach(b => b.addEventListener('click', () => { gb.forEach(x => x.setAttribute('aria-pressed', x === b)); gp.src = $('img', b).src; gp.classList.remove('pop'); gp.offsetWidth; gp.classList.add('pop'); }));
    // Живая сцена грузится после текста; без WebGL остаётся готовая картинка
    const stage = $('#stage'), lbl = $('#lbl'), terms = DATA.terms; let api = null;
    const rates = () => { const r = res('dep'); return terms.map(m => r.list.find(x => x[0] === m)?.[1][0] ?? 0); };
    const test = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
    if (!test()) return;
    const go = () => { const s = document.createElement('script'); s.src = `${SITE.up}../v/t4scene.js`; s.onload = async () => { try {
      lbl.innerHTML = terms.map(m => `<b></b><i>${m}</i>`).join(''); const bs = $$('b', lbl), is = $$('i', lbl);
      api = await coinScene({ canvas: $('#cv'), orn: img('ornament.svg'), n: terms.length, onPick: i => { const m = terms[i]; if (res('dep').list.some(x => x[0] === m)) set('dep.m', m); }, onFrame: (p, first) => { const cur = terms.indexOf(M.dep.s.m); p.forEach((q, i) => { bs[i].style.transform = `translate(${q.top[0]}px,${q.top[1]}px) translate(-50%,-150%)`; is[i].style.transform = `translate(${q.foot[0]}px,${q.foot[1]}px) translate(-50%,0)`; bs[i].hidden = is[i].hidden = !q.on; bs[i].className = is[i].className = i === cur ? 'on' : ''; }); if (first) stage.classList.add('live'); } });
      TB.coin = api; TB.on('dep', (r, s) => { const v = rates(); api.set(v, terms.indexOf(s.m)); v.forEach((x, i) => { bs[i].textContent = pct(x); }); });
    } catch (e) { stage.classList.remove('live'); console.warn(e); } }; document.head.append(s); };
    if (document.readyState === 'complete') go(); else addEventListener('load', go);
  }
};
})();
