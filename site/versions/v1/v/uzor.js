// Узор шырдака из чисел расчёта. Срок задаёт число лучей, сумма размер рогов, валюта середину, вклад цвета
(() => {
const HORN = [[0, 0], [0, -40, -8, -78, -40, -80], [-74, -82, -86, -40, -58, -32], [-40, -28, -32, -46, -44, -54]], LEAF = [[0, -92], [14, -106, 14, -128, 0, -144], [-14, -128, -14, -106, 0, -92]];
const f = v => +v.toFixed(1), p = (d, s, x = 0, y = 0, m = 1) => d.map((q, i) => (i ? 'C' : 'M') + q.map((v, j) => f(j % 2 ? v * s + y : v * s * m + x)).join(' ')).join('');
const horn = (s, y) => p(HORN, s, 0, y) + p(HORN, s, 0, y, -1), leaf = (s, y) => p(LEAF, s, 0, y) + 'Z';
const PAL = [['#b3122b', '#1b1713', '#f3b229'], ['#1d2f8f', '#f4f1ea', '#f0701c'], ['#f4f1ea', '#b3122b', '#1b1713'], ['#0c6b52', '#f3b229', '#1b1713'], ['#f0701c', '#1d2f8f', '#f4f1ea'], ['#1b1713', '#f0701c', '#f4f1ea'], ['#f3b229', '#b3122b', '#1b1713']];
// число лучей → [рога: размер, вылет], [малые рога между ними], толщина шнура
const SET = { 4: [1.9, 112, 1.12, 146, 30, 34], 5: [1.62, 128, .86, 178, 27, 40], 6: [1.4, 146, .66, 204, 24, 92], 7: [1.2, 164, .5, 226, 21, 100], 8: [1.06, 180, .42, 240, 19, 108] };
function lines({ n, k, c }) { // k 0…1 размер, c середина
  const [a, ra, b, rb, , r0] = SET[n], s = a * (.86 + .14 * k), out = []; let fill = '';
  for (let i = 0; i < n; i++) { const t = 360 / n * i; out.push([t, `M0 ${-r0}V${-ra - 6}` + horn(s, -ra)]); fill += `<path transform="rotate(${f(t)})" d="${leaf(s * .98, -ra)}"/>`; const u = t + 180 / n; out.push([u, `M0 ${-r0}V${-rb - 4}` + horn(b * (.8 + .3 * k), -rb)]); fill += `<path transform="rotate(${f(u)})" d="${leaf(b * (.9 + .3 * k), -rb - 6)}"/>`; }
  const mid = [`<path d="M0 -52L52 0L0 52L-52 0Z"/>`, `<circle r="46"/>`, `<path d="M-40 -40H40V40H-40Z"/>`, `<path d="M0 -60L18 -18L60 0L18 18L0 60L-18 18L-60 0L-18 -18Z"/>`][c % 4];
  return { stem: out.map(([t, d]) => `<path transform="rotate(${f(t)})" d="${d}"/>`).join(''), fill: fill + mid };
}
function body(o) { const [, fig, cord] = PAL[o.pal], w = SET[o.n][4], { stem, fill } = lines(o), g = (col, sw, fw) => `<g fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${stem}<g fill="${col}" stroke-width="${fw}">${fill}</g></g>`; return g(cord, w + 16, 20) + g(fig, w, 4); }
const T = [4, 4, 4, 5, 5, 5, 6, 6, 7, 7, 8];
TB.uzor = { PAL, body, svg: (o, bg = 1, vb = '-400 -400 800 800') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" aria-hidden="true">${bg ? `<path fill="${PAL[o.pal][0]}" d="M-900-900h1800v1800h-1800z"/>` : ''}${body(o)}</svg>`,
  of(s) { const d = TB.PLAN[s.plan][s.cur]; return { n: T[DATA.terms.indexOf(s.m)] || 6, k: Math.min(1, Math.max(0, Math.log(s.sum / d.min) / Math.log(d.max / d.min))), c: ['KGS', 'USD', 'EUR', 'RUB'].indexOf(s.cur), pal: { live: 1, zlato: 3, kids: 4 }[s.plan] }; },
  // кайма: рога вверх и зубцы навстречу, шаг 200
  strip(i) { const [bg, fig, cord] = PAL[i], h = 'M100 150V118' + p(HORN, .98, 100, 122) + p(HORN, .98, 100, 122, -1), t = 'M-34 -14L0 40L34 -14Z', b = 'M-20 152H220', q = (c, w) => `<g fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${h}"/><path d="${b}" stroke-width="${w + 10}"/><path fill="${c}" stroke-width="${w - 14}" d="${t}"/><path fill="${c}" stroke-width="${w - 14}" transform="translate(200)" d="${t}"/></g>`; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160" width="200" height="160"><path fill="${bg}" d="M0 0h200v160H0z"/>${q(cord, 29)}${q(fig, 18)}</svg>`; } };
})();
