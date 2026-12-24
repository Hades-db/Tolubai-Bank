// Живая купюра на WebGL2: лист гнётся, поворачивается за рукой и переворачивается, полоса и номинал переливаются от наклона.
// Без WebGL остаётся плоская купюра из nota.js
(() => {
const VS = `#version 300 es
layout(location=0) in vec2 a; uniform vec4 uRot; uniform vec4 uK; uniform float uT, uBend, uCurl, uSh; out vec2 v; out vec3 vN, vP;
const float H = .47, D = 4.4;
float z(vec2 p) { return uBend * (.05 * sin(p.x * 2.2 + uT * .9 + p.y * 1.1) + .022 * sin(p.x * 4.1 - uT * .7 - p.y * 1.7)) + uCurl * (p.x * p.x - .33) * .34; }
void main() {
  vec2 p = a * vec2(1., H); v = vec2(a.x * .5 + .5, .5 - a.y * .5); float cz = cos(uRot.z), sz = sin(uRot.z), cx = cos(uRot.x), sx = sin(uRot.x), cy = cos(uRot.y), sy = sin(uRot.y);
  mat3 R = mat3(1., 0., 0., 0., cx, sx, 0., -sx, cx) * mat3(cy, 0., -sy, 0., 1., 0., sy, 0., cy) * mat3(cz, sz, 0., -sz, cz, 0., 0., 0., 1.);
  float e = .01, q = z(p); vec3 n = normalize(vec3((q - z(p + vec2(e, 0.))) / e, (q - z(p + vec2(0., e))) / e, 1.)), P = R * vec3(p, q); vN = R * n; vP = P;
  if (uSh > 0.) { P = vec3(a.x * 1.34 * mix(.25, 1., abs(cy)), a.y * H * 1.62 - .1, -.35); v = a * vec2(1.34, 1.62); }
  float w = D - P.z; gl_Position = vec4(P.x * uK.x * D, P.y * uK.y * D, -P.z * .1 * w, w);
}`;
const FS = `#version 300 es
precision highp float; in vec2 v; in vec3 vN, vP; out vec4 o; uniform sampler2D tA, tP, tU, tW, tB, tO; uniform float uPrint, uUv, uWm, uSh, uT; uniform vec2 uLamp;
vec3 spec(float t) { return .5 + .5 * cos(6.2832 * (t + vec3(0., .33, .67))); }
void main() {
  if (uSh > 0.) { vec2 q = abs(v) - 1.; float s = (1. - smoothstep(-.16, .3, q.x)) * (1. - smoothstep(-.36, .58, q.y)); vec3 c = mix(vec3(.03, .04, .1), vec3(.3, .34, 1.), uUv); c = mix(c, vec3(1., .86, .5), uWm); float a = s * mix(.42, .62, max(uUv, uWm)); o = vec4(c * a, a); return; }
  vec3 N = normalize(vN), V = normalize(vec3(0., 0., 4.4) - vP); bool f = gl_FrontFacing; if (!f) N = -N; vec2 t = f ? v : vec2(1. - v.x, v.y); vec3 L = normalize(vec3(-.4 + uLamp.x * .5, .75, 1.)), c; float tilt = N.x * 2.4 + N.y * 1.5;
  float d = .74 + .33 * max(dot(N, L), 0.), s = pow(max(dot(reflect(-L, N), V), 0.), 26.);
  if (f) {
    c = texture(tA, t).rgb; if (uPrint < 1.) { float e = uPrint * 1.06; c = t.x > e ? texture(tP, t).rgb : c; c += vec3(.35, .45, 1.) * .55 * exp(-abs(t.x - e) * 90.); }
    float ink = 1. - dot(c, vec3(.3, .59, .11)), num = smoothstep(.452, .46, t.x) * smoothstep(.9, .892, t.x) * smoothstep(.22, .25, t.y) * smoothstep(.6, .58, t.y);
    c = mix(c, spec(.62 + tilt * .55 + t.x * .3) * .46, num * smoothstep(.5, .82, ink) * .85);
  } else c = texture(tB, t).rgb;
  float b = t.x - .5 - tilt * .55; c += (spec(t.x * 1.1 + tilt) - .35) * exp(-b * b * 22.) * .13; c = c * d + s * .2;
  if (f) { float X = (t.x - .913) / .052; if (X > 0. && X < 1.) { vec2 q = vec2(X, fract(t.y * 9.04 + tilt * .35)); float m = texture(tO, q).a, k = 1. + .35 * s + .1 * sin(t.y * 9. + tilt * 7.); vec3 h = mix(vec3(1.), spec(t.y * .9 + tilt * 1.1), .4) * k; c = mix(h, vec3(1.), m * .78); c *= 1. - .25 * (smoothstep(.04, 0., X) + smoothstep(.96, 1., X)); } }
  vec2 g = (t - (f ? uLamp * .5 + .5 : vec2(.5 - uLamp.x * .5, uLamp.y * .5 + .5))) * vec2(1., .47); float lamp = exp(-dot(g, g) * 16.);
  if (uWm > 0.) { vec4 w = texture(tW, v); vec3 q = c * mix(vec3(1.), w.a > 0. ? w.rgb / w.a : vec3(1.), w.a); q = pow(max(q, 0.), vec3(.86)) * vec3(1.05, 1.02, .93) + vec3(1., .9, .6) * lamp * .2; c = mix(c, q, uWm); }
  if (uUv > 0.) { vec3 u = f ? texture(tU, t).rgb * (.62 + lamp * .95) : c * vec3(.3, .22, .66) + vec3(.4, .3, 1.) * lamp * .28; c = mix(c, u + vec3(.07, .03, .2) * lamp, uUv); }
  o = vec4(clamp(c, 0., 1.), 1.);
}`;
TB.bill = (box, cv) => {
  const gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
  const U = n => gl.getUniformLocation(pr, n), u = Object.fromEntries(['uRot', 'uK', 'uT', 'uBend', 'uCurl', 'uSh', 'uPrint', 'uUv', 'uWm', 'uLamp'].map(n => [n, U(n)])), NX = 80, NY = 24, P = [], I = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) P.push(i / NX * 2 - 1, j / NY * 2 - 1); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * (NX + 1) + i; I.push(k, k + 1, k + NX + 1, k + 1, k + NX + 2, k + NX + 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
  const an = gl.getExtension('EXT_texture_filter_anisotropic'), T = {}, SLOT = { tA: 0, tP: 1, tU: 2, tW: 3, tB: 4, tO: 5 };
  const bindT = (n, t) => { gl.activeTexture(gl.TEXTURE0 + SLOT[n]); gl.bindTexture(gl.TEXTURE_2D, t); };
  for (const n in SLOT) { T[n] = gl.createTexture(); bindT(n, T[n]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, n === 'tW' || n === 'tO' ? 0 : 255])); gl.uniform1i(U(n), SLOT[n]); }
  const put = (n, c) => { bindT(n, T[n]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); if (n !== 'tO') gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover:none)').matches, S = { x: 0, y: 0, vx: 0, vy: 0, lx: 0, ly: 0, print: 1, uv: 0, wm: 0, t: 2 }, G = { px: 0, py: 0, drag: 0, flip: 0, uv: 0, wm: 0 }; let W = 0, H = 0, run = false, last = 0, live = true;
  // Холст шире листа, чтобы поворот и тень не обрезались
  const EX = 1.36, EY = 1.9, size = () => { const d = Math.min(devicePixelRatio || 1, 2), bw = box.clientWidth, bh = box.clientHeight; if (!bw) return; W = cv.width = Math.round(bw * EX * d); H = cv.height = Math.round(bh * EY * d); if (!run) frame(); };
  const frame = () => { if (!W || !live) return; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const k = box.clientWidth / box.clientHeight; gl.uniform4f(u.uRot, S.x, S.y, -.021, 0); gl.uniform4f(u.uK, 1 / EX, k / EY, 0, 0); gl.uniform1f(u.uT, S.t); gl.uniform1f(u.uBend, still ? .5 : 1); gl.uniform1f(u.uCurl, Math.max(-.9, Math.min(.9, S.vy * .11))); gl.uniform1f(u.uPrint, S.print); gl.uniform1f(u.uUv, S.uv); gl.uniform1f(u.uWm, S.wm); gl.uniform2f(u.uLamp, S.lx, S.ly);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.uniform1f(u.uSh, 1); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0); gl.uniform1f(u.uSh, 0); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0); };
  const goal = () => [-.05 - G.py * .2, .1 + G.px * .3 + G.drag + G.flip * Math.PI];
  const snap = () => { [S.x, S.y] = goal(); S.vx = S.vy = 0; S.uv = G.uv; S.wm = G.wm; S.print = 1; S.lx = G.px; S.ly = G.py; frame(); };
  const tick = n => { if (!run) return; requestAnimationFrame(tick); if (document.hidden) { last = n; return; } let dt = Math.min(.05, (n - last) / 1000 || .016); last = n; S.t += dt; if (touch && !G.held) { G.px = Math.sin(S.t * .8) * .7; G.py = Math.cos(S.t * .63) * .5; }
    const [tx, ty] = goal(), q = G.held ? 260 : 62, m = G.held ? 26 : 10.5; for (let i = 0; i < 2; i++) { const h = dt / 2; S.vx += ((tx - S.x) * q - S.vx * m) * h; S.vy += ((ty - S.y) * q - S.vy * m) * h; S.x += S.vx * h; S.y += S.vy * h; } const e = 1 - Math.exp(-dt * 7); S.uv += (G.uv - S.uv) * e; S.wm += (G.wm - S.wm) * e; if (Math.abs(G.uv - S.uv) < .004) S.uv = G.uv; if (Math.abs(G.wm - S.wm) < .004) S.wm = G.wm; S.lx += (G.px - S.lx) * e; S.ly += (G.py - S.ly) * e; S.print = Math.min(1, S.print + dt / .75); frame(); };
  new ResizeObserver(size).observe(box); new IntersectionObserver(([e]) => { const on = e.isIntersecting && !still; if (on && !run) { run = true; last = performance.now(); requestAnimationFrame(tick); } else if (!on) run = false; }, { rootMargin: '80px' }).observe(box);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); live = run = false; api.onlost?.(); });
  // Указатель наклоняет, зажатый поворачивает; отпустили за половиной оборота, лист ложится другой стороной
  const lim = v => Math.max(-1, Math.min(1, v)); let sx = 0, id = null, moved = 0;
  if (!touch && !still) addEventListener('pointermove', e => { const b = box.getBoundingClientRect(); if (id !== null || b.bottom < -200 || b.top > innerHeight + 200) return; G.px = lim((e.clientX - b.left) / b.width * 2 - 1); G.py = lim((e.clientY - b.top) / b.height * 2 - 1); }, { passive: true });
  box.addEventListener('pointerdown', e => { if (e.button) return; id = e.pointerId; sx = e.clientX; moved = 0; box.setPointerCapture(id); G.held = 1; box.classList.add('held'); });
  box.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); G.drag = dx / box.clientWidth * 3.3; if (still) snap(); });
  const up = e => { if (e.pointerId !== id) return; id = null; G.held = 0; box.classList.remove('held'); const k = Math.round(G.drag / Math.PI) || (Math.abs(G.drag) > 1.1 ? Math.sign(G.drag) : 0); G.drag = 0; if (k) api.flip(G.flip + k); else if (moved < 6 && e.type === 'pointerup') api.flip(G.flip + 1); else if (still) snap(); };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  const api = { set(n, c, wipe) { if (!live) return; if (n === 'tA') { if (wipe && !still) { [T.tA, T.tP] = [T.tP, T.tA]; bindT('tP', T.tP); S.print = 0; } } put(n, c); if (!run) frame(); }, mode(uv, wm) { G.uv = uv ? 1 : 0; G.wm = wm ? 1 : 0; if (still) snap(); }, flip(k) { G.flip = k; if (still) snap(); api.onflip?.(!!(((k % 2) + 2) % 2)); }, get side() { return ((G.flip % 2) + 2) % 2; }, turn() { api.flip(G.flip + 1); }, state: S, goal: G };
  return api;
};

// Оборот: что взять с собой, адрес и QR-код на этот же расчёт
TB.billBack = async o => { // {w, pal, title, list, rows, qr, qrText, foot, gory}
  const { PAL, grad, rosette, field, load } = TB.nota, W = o.w, H = Math.round(W * .47), p = PAL[o.pal], k = W / 1600, F = 'geologica, sans-serif', c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; await document.fonts.load(`700 20px ${F}`, 'Аө1');
  x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, W, H * .4); p.slice(0, 3).forEach((q, i) => g.addColorStop(i / 2, q + '2b')); x.fillStyle = g; x.fillRect(0, 0, W, H); field(x, W, H, grad(x, W, [p[2], p[1], p[0]], .42), 46, 1.1 * k, 7, W * .5, H * .5); rosette(x, W * .5, H * .5, H * .62, 14, 4, p[1] + '2e', 1.1 * k, 6);
  const gI = await load(o.gory); if (gI) { const m = document.createElement('canvas'), q = m.getContext('2d'); m.width = W; m.height = H; const gh = W * gI.height / gI.width; q.drawImage(gI, 0, H - gh * .9, W, gh); q.globalCompositeOperation = 'source-in'; q.fillStyle = p[3]; q.fillRect(0, 0, W, H); x.globalAlpha = .16; x.drawImage(m, 0, 0); x.globalAlpha = 1; }
  const m = H * .05; x.fillStyle = '#fff'; x.beginPath(); x.rect(0, 0, W, H); x.rect(W - m, m, 2 * m - W, H - 2 * m); x.fill('evenodd'); x.strokeStyle = p[3] + '66'; x.lineWidth = 1.2 * k; x.strokeRect(m, m, W - 2 * m, H - 2 * m);
  x.fillStyle = p[3]; x.textBaseline = 'alphabetic'; const wide = o.qr ? W * .56 : W * .88, X = W * .06; let y = H * .2; x.font = `800 ${H * .088}px ${F}`; x.letterSpacing = `${-H * .003}px`; x.fillText(o.title, X, y); x.letterSpacing = '0px'; y += H * .115;
  const wrap = (s, w) => { const out = []; let l = ''; for (const q of s.split(' ')) { if (l && x.measureText(l + ' ' + q).width > w) { out.push(l); l = q; } else l = l ? l + ' ' + q : q; } return [...out, l]; };
  if (o.rows) { const cw = [0, wide * .42, wide * .72]; o.rows.forEach((r, i) => { x.font = `${i ? 650 : 500} ${H * (i ? .068 : .046)}px ${F}`; r.forEach((q, j) => x.fillText(q, X + cw[j], y)); y += H * (i ? .108 : .09); }); }
  if (o.list) { let fs = H * .06, L; for (;;) { x.font = `600 ${fs}px ${F}`; L = o.list.map(s => wrap(s, wide - H * .09)); if (L.flat().length * fs * 1.28 + L.length * fs * .3 < H * .5 || fs < H * .03) break; fs *= .94; } L.forEach(q => { x.strokeStyle = p[1]; x.lineWidth = fs * .14; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(X, y - fs * .32); x.lineTo(X + fs * .24, y - fs * .06); x.lineTo(X + fs * .72, y - fs * .66); x.stroke(); q.forEach(s => { x.fillText(s, X + H * .09, y); y += fs * 1.28; }); y += fs * .3; }); }
  x.font = `600 ${H * .042}px ${F}`; o.foot.forEach((s, i) => x.fillText(s, X, H * (.84 + i * .062)));
  if (o.qr) { const i = await load('data:image/svg+xml,' + encodeURIComponent(o.qr.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" '))), q = H * .56, qx = W * .94 - q, qy = H * .13; x.fillStyle = '#fff'; x.fillRect(qx, qy, q, q); if (i) x.drawImage(i, qx, qy, q, q); x.fillStyle = p[3]; x.textAlign = 'center'; x.font = `650 ${H * .046}px ${F}`; wrap(o.qrText, q * 1.05).forEach((s, j) => x.fillText(s, qx + q / 2, qy + q + H * (.068 + j * .056))); x.textAlign = 'left'; }
  return c;
};
})();
