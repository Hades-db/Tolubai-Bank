// Графики в SVG, рисуются под ширину блока. Цвета берут из переменных варианта: --c1, --c2, --grid, --ink, --mute, --paper
(() => {
const { L, n, pct, money, mon, span, MONTHS, OF, res, M, set, $, $$ } = TB;
const NS = 'http://www.w3.org/2000/svg';
const ticks = (a, b, k) => { const raw = (b - a) / k, p = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 2.5, 5, 10].map(x => x * p).find(x => x >= raw), o = []; for (let v = Math.ceil(a / s) * s; v <= b + 1e-9; v += s) o.push(+v.toFixed(6)); return o; };
const short = v => v >= 1e6 ? n(v / 1e6, v % 1e6 ? 1 : 0) + L(' млн', ' млн', 'M') : v >= 1e3 ? n(v / 1e3) + L(' тыс.', ' миң', 'k') : n(v);
const KIND = {
  'fx.year'(w, h) {
    const H = res('fx').hist.map(x => [Date.parse(x[0]), x[1], x[0]]), v = H.map(x => x[1]); let a = Math.min(...v), b = Math.max(...v); const pad = Math.max((b - a) * .18, b * .006); a -= pad; b += pad;
    const m = { l: 6, r: 52, t: 18, b: 26 }, X = t => m.l + (t - H[0][0]) / (H.at(-1)[0] - H[0][0]) * (w - m.l - m.r), Y = q => m.t + (b - q) / (b - a) * (h - m.t - m.b), tk = ticks(a, b, 4), d = tk.length > 1 ? [0, 1, 2, 3].find(k => tk.every(q => Math.abs(q * 10 ** k - Math.round(q * 10 ** k)) < 1e-6)) ?? 3 : 2;
    let s = tk.map(q => `<path class="gr" d="M${m.l} ${Y(q).toFixed(1)}H${w - m.r}"/><text class="ax" x="${w - m.r + 8}" y="${Y(q) + 5}">${n(q, d)}</text>`).join('');
    const t0 = new Date(H[0][0]); for (let k = 1, last = -99; k < 13; k++) { const t = Date.UTC(t0.getUTCFullYear(), t0.getUTCMonth() + k, 1), x = X(t); if (x > w - m.r - 12) break; if (x - last < 62) continue; last = x; s += `<text class="ax" x="${x}" y="${h - 6}" text-anchor="middle">${MONTHS()[new Date(t).getUTCMonth()].slice(0, 3)}</text>`; }
    const pts = H.map(x => [X(x[0]), Y(x[1])]), line = 'M' + pts.map(p => p.map(q => q.toFixed(1)).join(' ')).join('L');
    s += `<path class="fill" d="${line}L${pts.at(-1)[0]} ${h - m.b}L${pts[0][0]} ${h - m.b}Z"/><path class="ln" d="${line}"/><circle class="dot" cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="5"/>`;
    return { s, pts, tip: i => [`${n(H[i][1], 2)} ${L('сом', 'сом', 'som')}`, H[i][2].split('-').reverse().join('.')] };
  },
  'dep.curve'(w, h) {
    const r = res('dep'), Q = r.list.map(([m, x]) => [m, x[0]]), top = Math.max(...Q.map(q => q[1])) * 1.16, m = { l: 40, r: 26, t: 26, b: 28 }, X = q => m.l + (q - 0) / (Q.at(-1)[0] || 1) * (w - m.l - m.r), Y = q => h - m.b - q / top * (h - m.t - m.b), cur = M.dep.s.m;
    let s = ticks(0, top, 4).map(q => `<path class="gr" d="M${m.l} ${Y(q).toFixed(1)}H${w - m.r}"/><text class="ax" x="${m.l - 8}" y="${Y(q) + 5}" text-anchor="end">${pct(q)}</text>`).join(''), last = -99;
    Q.forEach(([t]) => { const x = X(t); if (x - last < 40 && t !== cur) return; last = x; s += `<text class="ax${t === cur ? ' on' : ''}" x="${x}" y="${h - 6}" text-anchor="middle">${t}</text>`; });
    const pts = Q.map(q => [X(q[0]), Y(q[1])]);
    s += `<path class="ln" d="M${pts.map(p => p.join(' ')).join('L')}"/>` + pts.map((p, i) => `<circle class="dot${Q[i][0] === cur ? ' on' : ''}" cx="${p[0]}" cy="${p[1]}" r="${Q[i][0] === cur ? 9 : 4.5}"/>`).join('');
    return { s, pts, tip: i => [pct(Q[i][1]), span(Q[i][0])], click: i => set('dep.m', Q[i][0]) };
  },
  'loan.parts'(w, h) {
    const R = res('loan').rows, g = R.length <= 24 ? 1 : R.length <= 60 ? 3 : 6, B = []; for (let i = 0; i < R.length; i += g) { const q = R.slice(i, i + g); B.push([q[0].k, q.at(-1).k, q.reduce((a, x) => a + x.main, 0), q.reduce((a, x) => a + x.int, 0)]); }
    const top = Math.max(...B.map(b => b[2] + b[3])) * 1.06, m = { l: 6, r: 58, t: 12, b: 26 }, W = (w - m.l - m.r) / B.length, bw = Math.min(W - 2, 34), Y = q => h - m.b - q / top * (h - m.t - m.b);
    let s = ticks(0, top, 3).map(q => `<path class="gr" d="M${m.l} ${Y(q).toFixed(1)}H${w - m.r}"/><text class="ax" x="${w - m.r + 8}" y="${Y(q) + 5}">${short(q)}</text>`).join(''), pts = [], last = -99;
    B.forEach((b, i) => { const x = m.l + W * i + (W - bw) / 2, y1 = Y(b[2]), y2 = Y(b[2] + b[3]), rr = Math.min(4, bw / 2, Math.max(0, y1 - y2 - 2)); pts.push([x + bw / 2, y2]); s += `<path class="s1" d="M${x} ${h - m.b}V${y1}H${x + bw}V${h - m.b}Z"/>`; if (y1 - y2 > 2.5) s += `<path class="s2" d="M${x} ${y1 - 2}V${y2 + rr}q0 ${-rr} ${rr} ${-rr}h${bw - 2 * rr}q${rr} 0 ${rr} ${rr}V${y1 - 2}Z"/>`; if (x - last > 44 && x < w - m.r - 10) { last = x; s += `<text class="ax" x="${x + bw / 2}" y="${h - 6}" text-anchor="middle">${b[0]}</text>`; } });
    return { s, pts, bars: 1, legend: [['s1', L('Возврат долга', 'Карызды кайтаруу', 'Debt repaid')], ['s2', L('Проценты', 'Пайыздар', 'Interest')]], tip: i => [money(B[i][2] + B[i][3], M.loan.s.cur), `${B[i][0] === B[i][1] ? L('месяц', 'ай', 'month') + ' ' + B[i][0] : L('месяцы', 'айлар', 'months') + ' ' + B[i][0] + '–' + B[i][1]}: ${L('долг', 'карыз', 'debt')} ${money(B[i][2], M.loan.s.cur)}, ${L('проценты', 'пайыз', 'interest')} ${money(B[i][3], M.loan.s.cur)}`] };
  },
  'goal.path'(w, h) {
    const r = res('goal'), s0 = M.goal.s, Q = r.path, top = Math.max(s0.aim, Q.at(-1)[1]) * 1.12, m = { l: 6, r: 62, t: 22, b: 26 }, X = q => m.l + q / s0.m * (w - m.l - m.r), Y = q => h - m.b - q / top * (h - m.t - m.b), pts = Q.map(q => [X(q[0]), Y(q[1])]), line = 'M' + pts.map(p => p.map(q => q.toFixed(1)).join(' ')).join('L');
    let s = ticks(0, top, 3).map(q => `<path class="gr" d="M${m.l} ${Y(q).toFixed(1)}H${w - m.r}"/><text class="ax" x="${w - m.r + 8}" y="${Y(q) + 5}">${short(q)}</text>`).join('');
    for (let k = 0; k <= s0.m; k += 6) s += `<text class="ax" x="${X(k)}" y="${h - 6}" text-anchor="${k ? k === s0.m ? 'end' : 'middle' : 'start'}">${k}</text>`;
    s += `<path class="aim" d="M${m.l} ${Y(s0.aim)}H${w - m.r}"/><path class="fill" d="${line}L${pts.at(-1)[0]} ${h - m.b}L${pts[0][0]} ${h - m.b}Z"/><path class="ln" d="${line}"/>`;
    [.25, .5, .75, 1].forEach(q => { const i = Q.findIndex(x => x[1] >= s0.aim * q - 1); if (i > 0) s += `<circle class="dot" cx="${pts[i][0]}" cy="${pts[i][1]}" r="5"/>`; });
    return { s, pts, tip: i => [money(Q[i][1]), `${mon(Q[i][0])}, ${L('из них проценты', 'анын ичинен пайыз', 'of which interest')} ${money(Q[i][2])}`] };
  },
  // То же, но видно, что положили вы, а что добавил банк. Месяц TB.goalAt отмечен линией
  'goal.split'(w, h) {
    const r = res('goal'), s0 = M.goal.s, Q = r.path, top = Math.max(s0.aim, Q.at(-1)[1]) * 1.12, m = { l: 6, r: 62, t: 22, b: 26 }, X = q => m.l + q / s0.m * (w - m.l - m.r), Y = q => h - m.b - q / top * (h - m.t - m.b), f = q => q.toFixed(1), pts = Q.map(q => [X(q[0]), Y(q[1])]), own = Q.map(q => [X(q[0]), Y(q[1] - q[2])]), P = a => a.map(p => p.map(f).join(' ')).join('L'), b = f(h - m.b), k = Math.min(TB.goalAt ?? s0.m, s0.m);
    let s = ticks(0, top, 3).map(q => `<path class="gr" d="M${m.l} ${f(Y(q))}H${w - m.r}"/><text class="ax" x="${w - m.r + 8}" y="${Y(q) + 5}">${short(q)}</text>`).join('');
    for (let q = 0; q <= s0.m; q += 6) s += `<text class="ax" x="${X(q)}" y="${h - 6}" text-anchor="${q ? q === s0.m ? 'end' : 'middle' : 'start'}">${q}</text>`;
    s += `<path class="s1" d="M${P(own)}L${f(X(s0.m))} ${b}L${m.l} ${b}Z"/><path class="s2" d="M${P(pts)}L${P([...own].reverse())}Z"/><path class="gap" d="M${P(own)}"/><path class="aim" d="M${m.l} ${f(Y(s0.aim))}H${w - m.r}"/>`;
    if (k < s0.m) s += `<rect class="veil" x="${f(X(k))}" y="${m.t - 8}" width="${f(X(s0.m) - X(k) + 1)}" height="${f(h - m.b - m.t + 8)}"/>`;
    s += `<path class="now" d="M${f(X(k))} ${m.t - 8}V${b}"/><circle class="dot" cx="${f(X(k))}" cy="${f(pts[k][1])}" r="6"/>`;
    return { s, pts, legend: [['s1', L('Ваши взносы', 'Сиздин төлөмдөр', 'Your payments')], ['s2', L('Добавил банк', 'Банк кошкон', 'Added by the bank')]], tip: i => [money(Q[i][1]), `${mon(Q[i][0])}, ${L('из них проценты', 'анын ичинен пайыз', 'of which interest')} ${money(Q[i][2])}`] };
  }
};
function draw(el) {
  const w = Math.round(el.clientWidth); if (!w) return; const h = parseInt(getComputedStyle(el).getPropertyValue('--ch')) || 260, k = KIND[el.dataset.chart](w, h);
  let sv = $('svg', el); if (!sv) { el.innerHTML = `<div class="lg"></div><div class="pl"><svg xmlns="${NS}" tabindex="0" role="img"></svg><div class="tip" hidden></div></div>`; sv = $('svg', el); hover(el, sv); }
  sv.setAttribute('viewBox', `0 0 ${w} ${h}`); sv.setAttribute('width', w); sv.setAttribute('height', h); sv.setAttribute('aria-label', el.getAttribute('aria-label')); sv.innerHTML = k.s + '<path class="ch" d=""/>'; el.k = k; el.h = h;
  $('.lg', el).innerHTML = (k.legend || []).map(x => `<span><i class="${x[0]}"></i>${x[1]}</span>`).join('');
}
function hover(el, sv) {
  let at = -1; const tip = $('.tip', el);
  const show = i => { const k = el.k, p = k.pts[i]; if (!p) return; at = i; const [a, b] = k.tip(i); tip.hidden = false; tip.innerHTML = `<b>${a}</b><span>${b}</span>`; const W = sv.clientWidth; tip.style.left = Math.min(Math.max(p[0], tip.offsetWidth / 2 + 2), W - tip.offsetWidth / 2 - 2) + 'px'; tip.style.top = Math.max(p[1] - tip.offsetHeight - 14, -tip.offsetHeight + 24) + 'px'; $('.ch', sv)?.setAttribute('d', k.bars ? '' : `M${p[0]} 8V${el.h - 24}`); };
  const hide = () => { tip.hidden = true; at = -1; $('.ch', sv)?.setAttribute('d', ''); };
  const near = e => { const x = e.clientX - sv.getBoundingClientRect().left; let b = 0; el.k.pts.forEach((p, i) => { if (Math.abs(p[0] - x) < Math.abs(el.k.pts[b][0] - x)) b = i; }); return b; };
  sv.onpointermove = e => show(near(e)); sv.onpointerleave = hide; sv.onblur = hide; sv.onclick = e => el.k.click?.(near(e)); if (el.dataset.chart === 'dep.curve') sv.style.cursor = 'pointer';
  sv.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show(Math.min(Math.max((at < 0 ? el.k.pts.length - (d > 0 ? 0 : 0) - 1 : at) + (at < 0 ? 0 : d), 0), el.k.pts.length - 1)); } if (e.key === 'Enter' && at >= 0) el.k.click?.(at); if (e.key === 'Escape') hide(); };
}
TB.draw = draw;
TB.bindCharts = () => { const ro = new ResizeObserver(es => es.forEach(e => draw(e.target))); $$('[data-chart]').forEach(e => ro.observe(e)); };
})();
