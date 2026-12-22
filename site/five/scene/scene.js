// Живая сцена «Монеты»: 11 стопок по срокам вклада, одна монета = 0,25% годовых. Рисуется только когда что-то меняется
import * as T from 'three';
import { studio, faceMap, edgeMap } from './world.js';
const H = .095, R = .5, GAP = 1.16, SILVER = new T.Color(0xeef1f8), BRASS = new T.Color(0xffc440), MAX = 60;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
window.coinScene = async ({ canvas, orn, n, onPick, onFrame }) => {
  const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const img = new Image(); img.src = orn; await img.decode();
  const s = new T.Scene(), cam = new T.PerspectiveCamera(17, 1, 1, 90); s.environment = studio(r, 1); s.environmentIntensity = .92;
  const sun = new T.DirectionalLight(0xffffff, 2.1); sun.position.set(-6, 11, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 7; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 8, bottom: -6, near: 2, far: 30 }); s.add(sun);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 30).rotateX(-Math.PI / 2), new T.ShadowMaterial({ color: 0x050d45, opacity: .5 })); floor.receiveShadow = true; s.add(floor);
  const b = .014, prof = [[0, 0], [R - b * 2, 0], [R - b * .5, b * .4], [R, b * 1.5], [R, H - b * 1.5], [R - b * .5, H - b * .4], [R - b * 2, H - .001], [0, H - .001]].map(v => new T.Vector2(...v));
  const em = edgeMap(), side = new T.InstancedMesh(new T.LatheGeometry(prof, 48), new T.MeshStandardMaterial({ metalness: 1, roughness: .24, bumpMap: em, bumpScale: .28 }), n * MAX), top = new T.InstancedMesh(new T.CircleGeometry(R - .02, 56).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ metalness: 1, roughness: .28, bumpMap: faceMap(img, '10'), bumpScale: 4 }), n);
  for (const m of [side, top]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; s.add(m); }
  const X = i => (i - (n - 1) / 2) * GAP, Z = i => -(Math.abs(i - (n - 1) / 2) ** 1.6) * .05, st = Array.from({ length: n }, (_, i) => ({ c: 0, to: 0, w: 0, x: X(i), z: Z(i) })), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), one = new T.Vector3(1, 1, 1), zero = new T.Vector3(0, 0, 0), m4 = new T.Matrix4(), col = new T.Color();
  let sel = n - 1, look = 0, lookTo = 0, mx = 0, my = 0, mxT = 0, myT = 0, W = 1, Hh = 1, narrow = false, dirty = true, last = 0, first = true;
  const rnd = v => { const f = Math.sin(v) * 43758.5453; return f - Math.floor(f) - .5; }, jit = (i, k) => [rnd(k * 12.9898 + i * 78.233) * .034 + Math.sin(k * .16 + i * 2) * .012, rnd(k * 39.3468 + i * 11.135) * .034];
  function place(dt) {
    let go = false;
    st.forEach((a, i) => { const d = a.to - a.c; if (Math.abs(d) > .02) { a.c += Math.sign(d) * Math.min(Math.abs(d), Math.max(12, Math.abs(d) * 5) * dt); go = true; } else a.c = a.to; const wt = i === sel ? 1 : 0; if (Math.abs(wt - a.w) > .004) { a.w += Math.sign(wt - a.w) * Math.min(Math.abs(wt - a.w), dt * 2.6); go = true; } else a.w = wt;
      const cnt = Math.ceil(a.c - .001), mv = Math.min(1, Math.abs(d)); let ty = 0;
      for (let k = 0; k < MAX; k++) { const id = i * MAX + k; if (k >= cnt) { m4.compose(p.set(a.x, -5, a.z), q.identity(), zero); side.setMatrixAt(id, m4); continue; } const f = Math.max(0, (k - (a.c - 7)) / 7), y = k * H + f * f * 1.1 * mv, [jx, jz] = jit(i, k); e.set(0, k * .7 + i, 0); q.setFromEuler(e); m4.compose(p.set(a.x + jx, y, a.z + jz), q, one); side.setMatrixAt(id, m4); const h = Math.min(1, Math.max(0, a.w * (1 + cnt / 14) - (wt ? k : cnt - k) / 14)); col.lerpColors(SILVER, BRASS, h * h * (3 - 2 * h)); side.setColorAt(id, col); if (k === cnt - 1) { ty = y; e.set(0, .2 * Math.sin(i * 4), 0); q.setFromEuler(e); m4.compose(p.set(a.x + jx, y + H + .001, a.z + jz), q, one); top.setMatrixAt(i, m4); top.setColorAt(i, col); } }
      if (!cnt) { m4.compose(p.set(a.x, -5, a.z), q.identity(), zero); top.setMatrixAt(i, m4); } a.y = cnt ? ty + H : 0; });
    side.instanceMatrix.needsUpdate = top.instanceMatrix.needsUpdate = true; if (side.instanceColor) side.instanceColor.needsUpdate = top.instanceColor.needsUpdate = true; return go;
  }
  // На широком экране видны все стопки, на узком камера едет вдоль ряда за выбранной
  function camera(dt) { let go = false; const ease = (a, b2, k) => { const d = b2 - a; if (Math.abs(d) < .002) return b2; go = true; return a + d * Math.min(1, dt * k); }; look = ease(look, lookTo, 5); mx = ease(mx, mxT, 4); my = ease(my, myT, 4);
    const asp = W / Hh, fov = Math.tan(cam.fov * Math.PI / 360), span = narrow ? 4.7 : 13.5, dist = Math.max(span / 2 / (fov * asp), (narrow ? 8 : 7.4) / 2 / fov), pitch = narrow ? .3 : .36, mid = narrow ? 2.75 : 2.5;
    cam.aspect = asp; cam.position.set((narrow ? look : 0) + mx * 2.4, mid + Math.sin(pitch + my * .1) * dist, Math.cos(pitch) * dist); cam.lookAt((narrow ? look : 0) + mx * .2, mid, 0); cam.updateProjectionMatrix(); return go; }
  const v = new T.Vector3(), project = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * Hh]; };
  function frame(t) { const dt = still ? 9 : Math.min(.05, (t - last) / 1000 || .016); last = t; const a = place(dt), b2 = camera(dt); r.shadowMap.needsUpdate = true; r.render(s, cam); onFrame(st.map((x, i) => ({ top: project(x.x, x.y, x.z), foot: project(x.x, 0, x.z + R + .12), on: x.to > 0 })), first); first = false; if (a || b2) requestAnimationFrame(frame); else dirty = false; }
  const kick = () => { if (!dirty) { dirty = true; last = performance.now(); requestAnimationFrame(frame); } };
  const size = () => { const c = canvas.parentElement; W = c.clientWidth; Hh = c.clientHeight; if (!W) return; narrow = W < 760; r.setPixelRatio(Math.min(devicePixelRatio || 1, narrow ? 2 : 1.75)); r.setSize(W, Hh, false); lookTo = limit(X(sel)); kick(); };
  const limit = x => Math.max(X(1.4), Math.min(X(n - 2.4), x));
  new ResizeObserver(size).observe(canvas.parentElement);
  const ray = new T.Raycaster(), at = e2 => { const b3 = canvas.getBoundingClientRect(), x = e2.clientX - b3.left, y = e2.clientY - b3.top; let best = -1, bd = 1e9; st.forEach((a, i) => { if (!a.to) return; const [fx] = project(a.x, 0, a.z), ty = project(a.x, a.y, a.z)[1], [, fy] = project(a.x, 0, a.z); if (y > ty - 60 && y < fy + 60 && Math.abs(fx - x) < bd) { bd = Math.abs(fx - x); best = i; } }); return bd < W / n * (narrow ? 1.6 : .7) ? best : -1; };
  let down = null; canvas.addEventListener('pointerdown', e2 => { down = [e2.clientX, lookTo]; });
  addEventListener('pointermove', e2 => { if (e2.pointerType === 'mouse' && !narrow && !still) { mxT = e2.clientX / innerWidth - .5; myT = .5 - e2.clientY / innerHeight; if (scrollY < innerHeight) kick(); } if (e2.target === canvas) canvas.style.cursor = at(e2) >= 0 ? 'pointer' : ''; if (down && narrow) { lookTo = limit(down[1] - (e2.clientX - down[0]) / W * 4.7); kick(); } });
  addEventListener('pointerup', e2 => { if (down && Math.abs(e2.clientX - down[0]) < 6 && e2.target === canvas) { const i = at(e2); if (i >= 0) onPick(i); } down = null; });
  addEventListener('pointercancel', () => { down = null; });
  dirty = false; size();
  return { set(rates, i) { rates.forEach((v2, k) => { st[k].to = Math.round((v2 || 0) / .25); }); sel = i; lookTo = limit(X(i)); kick(); }, _dbg: { r, s, cam } };
};
