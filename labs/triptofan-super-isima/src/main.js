import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import * as P from './physics.js';
import { STR } from './i18n.js';
import { plot, COL, setupCanvas, supTen } from './charts.js';
import { runInline } from './worker.js';
import { initJourney } from './journey/journey.js';
import { JT } from './journey/text.js';

/* global WORKER_SRC */
const $ = (id) => document.getElementById(id);

/* ================================================================ durum */
const st = {
  lang: (navigator.language || 'tr').toLowerCase().startsWith('tr') ? 'tr' : 'en',
  p: { size: 3, tpl: 'A', orient: 'native', W: 0, T: 298, real: 0 },
  exc: 'uv-par', clickSite: null,
  sol: null, c: null, origin: 0, psi: null, spreadCur: null,
  t: 0, s: -3.6, mode: 'log', playing: true, speed: 1,
  view: { shell: true, dip: false, photons: true, phase: true },
  sweepW: null, sweepN: null, tab: 'claims', tried: new Set(), busy: 0, lastSolveId: 0,
  uvCache: null,
};
const L = () => STR[st.lang];
const S_MIN = -3.6, S_MAX = 4; // log10(t/ps): <-3 → t = 0
const LIN_MAX = 3;            // ps

/* ================================================================ işçi */
let worker = null, reqId = 0;
const pending = new Map();
function initWorker() {
  try {
    const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }));
    worker = new Worker(url);
    URL.revokeObjectURL(url);
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.cmd === 'progress') return onProgress(m);
      const entry = pending.get(m.id);
      if (entry) { pending.delete(m.id); entry.res(m); }
    };
    worker.onerror = () => {
      worker = null;
      $('fallback').style.display = 'block';
      for (const [id, entry] of pending.entries()) {
        pending.delete(id);
        setTimeout(() => entry.res(runInline({ cmd: entry.cmd, id, p: entry.p }, onProgress)), 30);
      }
    };
  } catch {
    worker = null;
    $('fallback').style.display = 'block';
  }
}
function call(cmd, p) {
  const id = ++reqId;
  return new Promise((res) => {
    if (worker) { pending.set(id, { cmd, p, res }); worker.postMessage({ cmd, id, p }); }
    else setTimeout(() => res(runInline({ cmd, id, p }, onProgress)), 30);
  });
}
function onProgress(m) { setBusy(true, `${L().computing} ${Math.round(m.frac * 100)} %`); }
function setBusy(on, text) {
  const b = $('busy');
  b.textContent = text || L().computing;
  b.classList.toggle('on', on);
}

/* ================================================================ biçimlendirme */
const nf = (v, d = 2) => {
  const s = Number(v).toFixed(d);
  return st.lang === 'tr' ? s.replace('.', ',') : s;
};
function fmtTime(ps) {
  const u = L().units;
  if (!(ps > 0)) return `0 ${u.fs}`;
  const sec = ps * 1e-12;
  const pick = [[1e-15, u.fs], [1e-12, u.ps], [1e-9, u.ns], [1e-6, u.us], [1e-3, u.ms], [1, u.s]];
  let k = 0;
  for (let i = 0; i < pick.length; i++) if (sec >= pick[i][0] * 0.9999) k = i;
  const v = sec / pick[k][0];
  return `${nf(v, v >= 100 ? 0 : v >= 10 ? 1 : 2)} ${pick[k][1]}`;
}

function decadeLabel(v) {
  const e = Math.round(Math.log10(v)); // v: ps
  const map = { '-3': '1 fs', '-2': '10 fs', '-1': '100 fs', 0: '1 ps', 1: '10 ps', 2: '100 ps', 3: '1 ns', 4: '10 ns' };
  return map[e] ?? supTen(e);
}

/* ================================================================ 3D sahne */
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050914);
scene.fog = new THREE.FogExp2(0x050914, 0.0045);
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 4000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.minDistance = 8; controls.maxDistance = 600;
scene.add(new THREE.AmbientLight(0x6f80b0, 0.55));
const key = new THREE.DirectionalLight(0xbfd2ff, 1.1); key.position.set(40, 60, 50); scene.add(key);
const rim = new THREE.DirectionalLight(0x8f6bff, 0.6); rim.position.set(-60, -20, -40); scene.add(rim);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.75, 0.45, 0.14);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// Yıldız tozu (derinlik hissi)
{
  const n = 900, g = new THREE.BufferGeometry(), a = new Float32Array(n * 3);
  const rng = P.mulberry32(42);
  for (let i = 0; i < n; i++) {
    const r = 220 + 380 * rng(), th = 2 * Math.PI * rng(), z = 2 * rng() - 1, s = Math.sqrt(1 - z * z);
    a.set([r * s * Math.cos(th), r * z, r * s * Math.sin(th)], 3 * i);
  }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0x6f7fb8, size: 1.1, sizeAttenuation: false, transparent: true, opacity: 0.5 })));
}

const world = new THREE.Group();
world.rotation.y = Math.PI / 2; // fiziksel z ekseni → ekranda yatay
scene.add(world);

const glowMat = new THREE.ShaderMaterial({
  uniforms: { uScale: { value: 300 }, uDepth: { value: 70 } },
  vertexShader: `
    attribute float size; attribute vec3 color; varying vec3 vColor;
    uniform float uScale; uniform float uDepth;
    void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0);
      float cue = clamp(1.15 - (-mv.z - uDepth) / 22.0, 0.32, 1.25);   // ön duvar parlak, arka duvar sönük
      vColor = color * cue;
      gl_PointSize = size * uScale / -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `
    varying vec3 vColor;
    void main(){ vec2 d = gl_PointCoord - 0.5; float r2 = dot(d,d)*4.0; if (r2>1.0) discard;
      float a = exp(-r2*3.2) + 0.35*exp(-r2*14.0); gl_FragColor = vec4(vColor*a, a); }`,
  blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
});

let G = null; // sahnedeki yapı nesneleri
function disposeGroup() {
  if (!G) return;
  for (const o of G.objs) { world.remove(o); o.geometry?.dispose(); if (o.material && o.material !== glowMat) o.material.dispose(); }
  G = null;
}

function buildScene(sol) {
  disposeGroup();
  const n = sol.n, pos = sol.pos, dip = sol.dip, meta = sol.meta;
  const objs = [];
  // Protein kabuğu: her monomer için yarı saydam bir küre
  const monos = new Map();
  for (let i = 0; i < n; i++) {
    const k = `${meta[4 * i]}-${meta[4 * i + 1]}-${meta[4 * i + 2]}`;
    const m = monos.get(k) || { x: 0, y: 0, z: 0, c: 0, mono: meta[4 * i + 2], pf: meta[4 * i] };
    m.x += pos[3 * i]; m.y += pos[3 * i + 1]; m.z += pos[3 * i + 2]; m.c++;
    monos.set(k, m);
  }
  const shellGeo = new THREE.SphereGeometry(1, 24, 16);
  const shellMat = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.05, transparent: true, opacity: 0.11, depthWrite: false });
  const shell = new THREE.InstancedMesh(shellGeo, shellMat, monos.size);
  const mtx = new THREE.Matrix4(), col = new THREE.Color();
  let k = 0;
  for (const m of monos.values()) {
    const phi = (2 * Math.PI * m.pf) / P.N_PF, r = P.R0_NM + 0.4;
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), phi);
    mtx.compose(new THREE.Vector3(r * Math.cos(phi), r * Math.sin(phi), m.z / m.c), q, new THREE.Vector3(1.75, 2.2, 1.95));
    shell.setMatrixAt(k, mtx);
    shell.setColorAt(k, col.set(m.mono ? 0xff7a8a : 0x4ea8ff));
    k++;
  }
  shell.visible = st.view.shell;
  world.add(shell); objs.push(shell);

  // Trp çekirdekleri (tıklama için)
  const core = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }), n);
  for (let i = 0; i < n; i++) {
    mtx.makeTranslation(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]);
    core.setMatrixAt(i, mtx);
    core.setColorAt(i, col.setRGB(0.1, 0.13, 0.24));
  }
  world.add(core); objs.push(core);

  // Parıltı noktaları
  const gg = new THREE.BufferGeometry();
  gg.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(pos), 3));
  gg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(3 * n), 3));
  gg.setAttribute('size', new THREE.BufferAttribute(new Float32Array(n), 1));
  const glow = new THREE.Points(gg, glowMat);
  glow.frustumCulled = false;
  world.add(glow); objs.push(glow);

  // Dipol okları
  const lp = new Float32Array(6 * n), lc = new Float32Array(6 * n);
  for (let i = 0; i < n; i++) {
    for (let s = 0; s < 2; s++) {
      const sg = s ? 0.75 : -0.75;
      lp.set([pos[3 * i] + sg * dip[3 * i], pos[3 * i + 1] + sg * dip[3 * i + 1], pos[3 * i + 2] + sg * dip[3 * i + 2]], 6 * i + 3 * s);
      lc.set(s ? [1, 0.85, 0.45] : [0.35, 0.25, 0.1], 6 * i + 3 * s);
    }
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
  lg.setAttribute('color', new THREE.BufferAttribute(lc, 3));
  const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9 }));
  lines.visible = st.view.dip;
  world.add(lines); objs.push(lines);

  // Eksen çizgisi
  const ag = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, -sol.length / 2 - 6), new THREE.Vector3(0, 0, sol.length / 2 + 6)]);
  const axis = new THREE.Line(ag, new THREE.LineDashedMaterial({ color: 0x3a4a78, dashSize: 1.2, gapSize: 0.8 }));
  axis.computeLineDistances();
  world.add(axis); objs.push(axis);

  G = { objs, shell, core, glow, lines, n };
}

// Fotonlar
const PH_MAX = 3000;
const phGeo = new THREE.BufferGeometry();
const phPos = new Float32Array(PH_MAX * 3), phCol = new Float32Array(PH_MAX * 3), phSize = new Float32Array(PH_MAX);
const phVel = new Float32Array(PH_MAX * 3), phLife = new Float32Array(PH_MAX);
phGeo.setAttribute('position', new THREE.BufferAttribute(phPos, 3));
phGeo.setAttribute('color', new THREE.BufferAttribute(phCol, 3));
phGeo.setAttribute('size', new THREE.BufferAttribute(phSize, 1));
const photons = new THREE.Points(phGeo, glowMat);
photons.frustumCulled = false;
world.add(photons);
let phHead = 0;
function spawnPhoton(i) {
  const s = st.sol;
  const k = phHead; phHead = (phHead + 1) % PH_MAX;
  phPos.set([s.pos[3 * i], s.pos[3 * i + 1], s.pos[3 * i + 2]], 3 * k);
  // Işıma yönü: dipole dik düzlemde daha olası (sin²θ deseni, kaba)
  let v;
  for (let tries = 0; tries < 6; tries++) {
    const u = P.randomUnit(Math.random);
    const c = u[0] * s.dip[3 * i] + u[1] * s.dip[3 * i + 1] + u[2] * s.dip[3 * i + 2];
    if (Math.random() < 1 - c * c) { v = u; break; }
    v = u;
  }
  const sp = 26 + 10 * Math.random();
  phVel.set([v[0] * sp, v[1] * sp, v[2] * sp], 3 * k);
  phLife[k] = 1;
}
function updatePhotons(dt) {
  for (let k = 0; k < PH_MAX; k++) {
    if (phLife[k] <= 0) { phSize[k] = 0; continue; }
    phLife[k] -= dt / 2.2;
    phPos[3 * k] += phVel[3 * k] * dt; phPos[3 * k + 1] += phVel[3 * k + 1] * dt; phPos[3 * k + 2] += phVel[3 * k + 2] * dt;
    const a = Math.max(phLife[k], 0);
    phCol.set([0.42 * a, 0.26 * a, 0.75 * a], 3 * k);
    phSize[k] = st.view.photons ? 0.75 * a + 0.25 : 0;
  }
  phGeo.attributes.position.needsUpdate = true; phGeo.attributes.color.needsUpdate = true; phGeo.attributes.size.needsUpdate = true;
}

// UV dalga cephesi (kolektif uyarımda t ≈ 0 civarında)
const waveMat = new THREE.MeshBasicMaterial({ color: 0xb48cff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const wave = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), waveMat);
wave.rotation.y = Math.PI / 2; // fiziksel x'e dik düzlem
world.add(wave);
let waveAge = 99;

function fitCamera(axisView = false) {
  const len = st.sol ? st.sol.length : 16;
  const d = Math.max(48, len * 1.05 + 34) / Math.min(1, Math.max(camera.aspect, 0.45)) ** 0.85;
  controls.target.set(0, 0, 0);
  // Fiziksel z ekseni dünyada x eksenine denk gelir; "eksenden bak" kamerayı bu eksen üzerine koyar
  if (axisView) camera.position.set(d * 0.8, 0.01, 0.01);
  else camera.position.set(-d * 0.12, d * 0.22, d);
  camera.lookAt(0, 0, 0);
  controls.update();
}

function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  const w = Math.max(10, r.width), h = Math.max(10, r.height);
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  bloom.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  glowMat.uniforms.uScale.value = h * 0.9 * renderer.getPixelRatio() / (2 * Math.tan((camera.fov * Math.PI) / 360));
  drawCharts(true);
}
window.addEventListener('resize', resize);
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); st.playing = false; setPlayLabel(); setBusy(true, L().ctxLost); }, false);
canvas.addEventListener('webglcontextrestored', () => { setBusy(false); if (st.sol) { buildScene(st.sol); st.needFrame = true; } resize(); }, false);

/* ================================================================ ψ(t) ve görsel güncelleme */
function setExcitation() {
  const s = st.sol;
  if (!s) return;
  let psi;
  if (st.exc === 'center' || st.exc === 'end' || st.exc === 'click') {
    const site = st.exc === 'center' ? s.center : st.exc === 'end' ? s.ends.start : st.clickSite ?? s.center;
    st.origin = site;
    psi = P.initialState(s, 'local', { site });
  } else if (st.exc === 'bright' || st.exc === 'lowest') {
    const j = st.exc === 'bright' ? s.summary.jmax : 0;
    psi = { re: Float64Array.from(s.Vt.subarray(j * s.n, j * s.n + s.n)), im: new Float64Array(s.n) };
    st.origin = argmax(psi.re.map((x) => x * x));
  } else {
    psi = P.initialState(s, st.exc);
    st.origin = s.center;
  }
  st.c = P.project(s, psi);
  st.psi = { re: new Float64Array(s.n), im: new Float64Array(s.n) };
  st.dynCurve = null;
  if (st.exc === 'click' && st.clickSite != null) requestSpread(st.clickSite);
  else st.spreadCur = st.exc === 'end' ? s.spreadEnd : s.spreadCenter;
  if (st.exc.startsWith('uv')) waveAge = 0;
  photonsReset();
  $('caption').textContent = L().cap[st.exc];
  st.needFrame = true;
}
function argmax(a) { let k = 0; for (let i = 1; i < a.length; i++) if (a[i] > a[k]) k = i; return k; }
function photonsReset() { phLife.fill(0); }

async function requestSpread(site) {
  const r = await call('spread', { site });
  if (r.spread && st.clickSite === site) { st.spreadCur = r.spread; drawCharts(true); }
}

const tmpCol = new THREE.Color();
function updateGlow() {
  const s = st.sol;
  if (!s || !G) return;
  P.evolve(s, st.c, st.t, st.psi);
  const n = s.n, re = st.psi.re, im = st.psi.im;
  let pmax = 0, kmax = 0, Ptot = 0;
  for (let i = 0; i < n; i++) { const p = re[i] * re[i] + im[i] * im[i]; Ptot += p; if (p > pmax) { pmax = p; kmax = i; } }
  const ref = Math.atan2(im[kmax], re[kmax]);
  const colA = G.glow.geometry.attributes.color.array, sizeA = G.glow.geometry.attributes.size.array;
  const fade = Math.sqrt(Math.min(1, Ptot));
  // Yayılmış uyarımda her Trp'nin payı küçüktür; parlaklığı katılım oranına göre ölçekle (aşırı pozlamayı önler)
  let p4 = 0; for (let i = 0; i < n; i++) { const p = re[i] * re[i] + im[i] * im[i]; p4 += p * p; }
  const prNow = Ptot > 0 ? (Ptot * Ptot) / p4 : 1;
  const gain = fade / Math.sqrt(1 + prNow / 45);
  for (let i = 0; i < n; i++) {
    const p = re[i] * re[i] + im[i] * im[i];
    const inten = pmax > 0 ? Math.sqrt(p / pmax) * gain : 0;
    if (st.view.phase) {
      let ph = Math.atan2(im[i], re[i]) - ref;
      ph = ((ph % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      tmpCol.setHSL((0.52 + ph / (2 * Math.PI)) % 1, 0.95, 0.62);
    } else tmpCol.set(0x35e8ff);
    const base = 0.035;
    colA[3 * i] = base * 0.5 + tmpCol.r * inten * 1.5;
    colA[3 * i + 1] = base * 0.7 + tmpCol.g * inten * 1.5;
    colA[3 * i + 2] = base * 1.4 + tmpCol.b * inten * 1.5;
    sizeA[i] = 0.55 + 4.4 * inten;
  }
  G.glow.geometry.attributes.color.needsUpdate = true;
  G.glow.geometry.attributes.size.needsUpdate = true;
  const sp = P.spreadStats(s, st.psi, st.origin);
  st.live = { P: Ptot, pr: sp.pr, rms: sp.rms, norm: sp.norm };
}

/* ================================================================ zaman */
function sliderFromState() {
  const r = $('rngTime');
  if (st.mode === 'lin') r.value = Math.round((st.t / LIN_MAX) * 1000);
  else r.value = Math.round(((st.s - S_MIN) / (S_MAX - S_MIN)) * 1000);
  $('tval').textContent = fmtTime(st.t);
}
function stateFromSlider() {
  const v = +$('rngTime').value / 1000;
  if (st.mode === 'lin') st.t = v * LIN_MAX;
  else { st.s = S_MIN + v * (S_MAX - S_MIN); st.t = st.s < -3 ? 0 : 10 ** st.s; }
  photonsReset();
  st.needFrame = true;
}
function restart() {
  st.t = 0; st.s = S_MIN; photonsReset();
  if (st.exc.startsWith('uv')) waveAge = 0;
  st.playing = true; setPlayLabel(); st.needFrame = true;
}
function setPlayLabel() { $('btnPlay').textContent = st.playing ? `❚❚ ${L().pause}` : `▶ ${L().play}`; }

/* ================================================================ çözüm */
let wTimer = null;
async function solveNow() {
  const id = ++st.lastSolveId;
  st.busy++; setBusy(true);
  const r = await call('solve', { ...st.p });
  st.busy--; if (!st.busy) setBusy(false);
  if (id !== st.lastSolveId) return; // daha yeni bir istek var
  if (r.error) { setBusy(true, 'Hata: ' + r.error); return; }
  const firstOrResize = !st.sol || st.sol.n !== r.n || st.sol.length !== r.length;
  st.sol = r;
  st.sol.summary = P.summary(r, st.p.T);
  st.uvCache = null;
  buildScene(r);
  if (firstOrResize) fitCamera();
  setExcitation();
  restartIfNeeded();
  st.solveMs = Math.round(r.ms);
  renderResults();
  renderClaims();
  drawCharts(true);
}
function restartIfNeeded() { st.t = 0; st.s = S_MIN; sliderFromState(); }

function retherm() {
  if (!st.sol) return;
  st.sol.summary = P.summary(st.sol, st.p.T);
  renderResults(); renderClaims(); drawCharts(true);
}

/* ================================================================ sonuç kartı */
function renderResults() {
  const s = st.sol; if (!s) return;
  const sm = s.summary, l = L();
  const tauB = 1 / (sm.eta * P.GAMMA_PS);
  $('kv').innerHTML = `
    <span>${l.N}</span><b>${s.n}</b>
    <span>${l.length}</span><b>${nf(s.length, 1)} nm</b>
    <span>${l.eta}</span><b>${nf(sm.eta, 1)}</b>
    <span>${l.tauBright}</span><b>${fmtTime(tauB)}</b>
    <span>${l.gT} (${st.p.T} K)</span><b>${nf(sm.gammaT, 2)}</b>
    <span>${l.qy}</span><b>${nf(sm.qy * 100, 1)} %</b>
    <span class="exp">${l.qyExp}</span>
    <span class="exp">${l.computed(st.solveMs ?? '–')}</span>`;
}

/* ================================================================ grafikler */
let lastChartDraw = 0;
function logGrid(a, b, n) { const out = []; for (let i = 0; i < n; i++) out.push(10 ** (Math.log10(a) + ((Math.log10(b) - Math.log10(a)) * i) / (n - 1))); return out; }
const TGRID = logGrid(1e-3, 1e4, 141);

function survivalCurve(c) {
  return TGRID.map((t) => P.survival(st.sol, c, t).P);
}
function uvStats() {
  if (st.uvCache) return st.uvCache;
  const s = st.sol;
  const c = P.project(s, P.initialState(s, 'uv-par'));
  const curve = survivalCurve(c);
  let t1e = null;
  for (let i = 0; i < TGRID.length; i++) if (curve[i] < Math.exp(-1)) { t1e = TGRID[i]; break; }
  st.uvCache = { curve, t1e };
  return st.uvCache;
}

function drawCharts(force) {
  const now = performance.now();
  if (!force && now - lastChartDraw < 90) return;
  lastChartDraw = now;
  const s = st.sol; if (!s) return;
  const l = L();
  if (st.tab === 'spectrum') {
    const sm = s.summary, n = s.n;
    const kT = P.KB_CM * Math.max(st.p.T, 1e-6);
    const w = Array.from(s.E, (E) => Math.exp(-(E - sm.Emin) / kT));
    const wmax = Math.max(...w);
    const cw = Array.from({ length: n }, (_, j) => st.c.cr[j] ** 2 + st.c.ci[j] ** 2);
    const cmax = Math.max(...cw) || 1;
    const ymax = Math.max(10, sm.eta * 2.5);
    plot($('chSpec'), {
      title: l.spectrumTitle,
      x: { min: sm.Emin - 20, max: sm.Emax + 20, label: l.spectrumX },
      y: { min: 1e-4, max: ymax, log: true, label: l.spectrumY, fmt: (v) => supTen(Math.round(Math.log10(v))) },
      vlines: [{ x: sm.Emin + kT, label: `kT (${st.p.T} K)`, color: COL.amber }],
      hlines: [{ y: 1, label: 'Γ = γ', color: 'rgba(200,210,240,.5)', dash: [2, 4] }],
      series: [
        { x: Array.from(s.E), y: Array.from(s.gam, (g) => Math.max(g, 1.2e-4)), points: true, color: COL.cyan, alphas: w.map((v) => 0.18 + 0.82 * Math.sqrt(v / wmax)), r: 2.2 },
        { x: Array.from(s.E), y: Array.from(s.gam, (g) => Math.max(g, 1.2e-4)), points: true, color: COL.uv, alphas: cw.map((v) => (v / cmax > 0.02 ? Math.sqrt(v / cmax) : 0)), r: 4.2, label: st.lang === 'tr' ? 'Seçili uyarımın ağırlığı' : 'Weight of the selected excitation' },
        { x: [sm.Ebright], y: [sm.eta], points: true, color: COL.amber, r: 5, stroke: '#fff', label: `${st.lang === 'tr' ? 'En parlak' : 'Brightest'}: η = ${nf(sm.eta, 1)}` },
      ],
      legend: 'top',
    });
    $('specNote').textContent = l.spectrumNote(sm.bright, sm.dark, n);
  }
  if (st.tab === 'dynamics') {
    if (!st.dynCurve) st.dynCurve = survivalCurve(st.c);
    const uv = uvStats();
    plot($('chDyn'), {
      title: l.dynTitle,
      x: { min: 1e-3, max: 1e4, log: true, label: 't', fmt: decadeLabel },
      y: { min: 0, max: 1.02, label: 'P(t)' },
      series: [
        { x: TGRID, y: TGRID.map((t) => Math.exp(-P.GAMMA_PS * t)), color: COL.muted, dash: [5, 4], width: 1.5, label: l.dynRef },
        ...(st.exc !== 'uv-par' ? [{ x: TGRID, y: uv.curve, color: 'rgba(201,162,255,.45)', width: 1.5, label: l.exc['uv-par'] }] : []),
        { x: TGRID, y: st.dynCurve, color: COL.uv, width: 2.4, label: `${l.dynCur}: ${l.exc[st.exc]}` },
      ],
      marker: { x: st.t > 0 ? st.t : 1e-3 },
      legend: 'top',
    });
    const sp = st.spreadCur || s.spreadCenter;
    if (sp) {
      plot($('chPR'), {
        title: `${l.spreadPR} · ${st.exc === 'end' ? l.exc.end : st.exc === 'click' ? l.exc.click : st.exc === 'center' ? l.exc.center : `${l.refLabel}: ${l.exc.center}`}`,
        x: { min: 0, max: 3, label: 't (ps)' }, y: { min: 0, max: Math.max(5, Math.max(...sp.pr) * 1.1) },
        series: [{ x: sp.t, y: sp.pr, color: COL.cyan, width: 2 }],
        hlines: [{ y: s.n, label: `N = ${s.n}`, color: 'rgba(200,210,240,.5)' }],
        marker: { x: st.mode === 'lin' ? st.t : null },
      });
      plot($('chRMS'), {
        title: l.spreadRMS,
        x: { min: 0, max: 3, label: 't (ps)' }, y: { min: 0, max: Math.max(2, Math.max(...sp.rms) * 1.15) },
        series: [
          { x: sp.t, y: sp.rms, color: COL.green, width: 2 },
          ...(sp.far && sp.far.length ? [{ x: sp.t, y: sp.far.map((f) => f * Math.max(...sp.rms) * 1.1), color: COL.amber, width: 1.4, dash: [4, 3], label: st.lang === 'tr' ? 'Uzak uçta olma olasılığı (ölçekli)' : 'Probability at the far end (scaled)' }] : []),
        ],
        marker: { x: st.mode === 'lin' ? st.t : null }, legend: sp.far && sp.far.length ? 'top' : false,
      });
    }
  }
  if (st.tab === 'sweeps') drawSweeps();
  if (st.tab === 'scales') drawScales();
}

function drawSweeps() {
  const l = L();
  const sw = st.sweepW;
  const cvW = $('chSW'), cvN = $('chSN');
  if (sw) {
    plot(cvW, {
      title: sw.usedSize && sw.usedSize !== st.p.size ? `${l.sweepW} (${sw.usedSize === 'dimer' ? '8' : sw.usedSize * 104} Trp)` : l.sweepW,
      x: { min: 0, max: 1000, label: `W (${l.units.cm})` },
      y: { min: 1, max: Math.max(...sw.rows.map((r) => r.eta)) * 2, log: true, label: 'η' },
      vlines: [{ x: P.KB_CM * 298, label: 'kT (298 K)', color: COL.amber }],
      series: [
        { x: sw.rows.map((r) => r.W), y: sw.rows.map((r) => r.eta), color: COL.cyan, width: 2, label: 'η = Γmax/γ' },
        { x: sw.rows.map((r) => r.W), y: sw.rows.map((r) => r.eta), color: COL.cyan, points: true, r: 3 },
      ],
      legend: 'top',
    });
    const qs = sw.rows.map((r) => r.qy * 100);
    plot($('chSW2'), {
      title: st.lang === 'tr' ? 'Isıl floresans verimi · düzensizliğe göre' : 'Thermal fluorescence yield · versus disorder',
      x: { min: 0, max: 1000, label: `W (${l.units.cm})` },
      y: { min: Math.min(...qs, 12.4) - 1.5, max: Math.max(...qs, 12.4) + 1.5, label: '%' },
      vlines: [{ x: P.KB_CM * 298, label: 'kT', color: COL.amber }],
      hlines: [{ y: 12.4, label: st.lang === 'tr' ? 'tek Trp %12,4' : 'single Trp 12.4 %', color: 'rgba(200,210,240,.5)' }],
      series: [
        { x: sw.rows.map((r) => r.W), y: qs, color: COL.green, width: 2 },
        { x: sw.rows.map((r) => r.W), y: qs, color: COL.green, points: true, r: 3 },
      ],
    });
  } else {
    for (const cv of [cvW, $('chSW2')]) { const { ctx, h } = setupCanvas(cv); ctx.fillStyle = COL.muted; ctx.font = '12px Inter, sans-serif'; ctx.fillText(l.runSweepW + ' ↑', 14, h / 2); }
  }
  const sn = st.sweepN;
  const exp = [{ n: 1, q: 12.4 }, { n: 8, q: 10.6 }, { n: 1e5, q: 17.6 }];
  if (sn) {
    const ys = sn.rows.map((r) => r.qy * 100).concat(exp.map((e) => e.q));
    plot(cvN, {
      title: l.sweepN,
      x: { min: 0.8, max: 2e5, log: true, label: st.lang === 'tr' ? 'Trp sayısı N' : 'Number of Trp N' },
      y: { min: Math.min(...ys) - 2, max: Math.max(...ys) + 2, label: '%' },
      series: [
        { x: sn.rows.map((r) => r.n), y: sn.rows.map((r) => r.qy * 100), color: COL.cyan, width: 2, label: l.modelPts },
        { x: sn.rows.map((r) => r.n), y: sn.rows.map((r) => r.qy * 100), color: COL.cyan, points: true, r: 3 },
        { x: exp.map((e) => e.n), y: exp.map((e) => e.q), color: COL.amber, points: true, r: 5, stroke: '#fff', label: l.expPts },
      ],
      vlines: [{ x: 1e5, label: st.lang === 'tr' ? 'µm boyunda mikrotübül' : 'µm-long microtubule', color: 'rgba(255,179,71,.6)', align: 'right' }],
      legend: 'top',
    });
  } else { const { ctx, h } = setupCanvas(cvN); ctx.fillStyle = COL.muted; ctx.font = '12px Inter, sans-serif'; ctx.fillText(l.runSweepN + ' ↑', 14, h / 2); }
}

function drawScales() {
  const s = st.sol, l = L(), sm = s.summary;
  const { ctx, w, h } = setupCanvas($('chScale'));
  const lo = -15, hi = 0, m = { l: 18, r: 18 };
  const tx = (sec) => m.l + ((Math.log10(sec) - lo) / (hi - lo)) * (w - m.l - m.r);
  const y0 = h - 40;
  ctx.strokeStyle = COL.axis; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(m.l, y0); ctx.lineTo(w - m.r, y0); ctx.stroke();
  ctx.font = '10.5px Inter, sans-serif'; ctx.fillStyle = COL.muted; ctx.textAlign = 'center';
  const lab = { '-15': 'fs', '-12': 'ps', '-9': 'ns', '-6': 'µs', '-3': 'ms', '0': 's' };
  for (let e = lo; e <= hi; e++) {
    const x = tx(10 ** e);
    ctx.beginPath(); ctx.moveTo(x, y0 - 4); ctx.lineTo(x, y0 + 4); ctx.stroke();
    if (lab[e] || e % 3 === 0) ctx.fillText(lab[e] ? `1 ${lab[e]}` : supTen(e), x, y0 + 17);
  }
  const prT = (() => { const sp = s.spreadCenter; const mx = Math.max(...sp.pr); const k = sp.pr.findIndex((v) => v >= 0.5 * mx); return sp.t[Math.max(k, 1)] * 1e-12; })();
  const items = [
    { t: prT, c: COL.green, k: 'spread' },
    { t: 3e-13, c: 'rgba(201,162,255,.75)', k: 'paper' },
    { t: 1 / (sm.eta * P.GAMMA_S), c: COL.cyan, k: 'bright' },
    { t: 1 / P.GAMMA_S, c: COL.muted, k: 'single' },
    { t: 1 / (sm.gammaT * P.GAMMA_S), c: COL.amber, k: 'thermal' },
    { t: 1e-3, c: COL.red, k: 'ap' },
  ].sort((a, b) => a.t - b.t);
  ctx.textAlign = 'left';
  items.forEach((it, i) => {
    const x = tx(it.t), y = 26 + i * ((y0 - 60) / items.length);
    ctx.strokeStyle = it.c; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x, y0); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = it.c; ctx.beginPath(); ctx.arc(x, y0, 4, 0, 7); ctx.fill();
    const text = `${l.scaleItems[it.k]} · ${fmtTime(it.t * 1e12)}`;
    ctx.font = '11.5px Inter, sans-serif';
    const tw = ctx.measureText(text).width;
    const xt = Math.min(Math.max(x - 6, m.l), w - m.r - tw);
    ctx.fillText(text, xt, y);
  });
  ctx.fillStyle = COL.text; ctx.font = '11.5px Inter, sans-serif';
  ctx.fillText(l.scalesTitle, m.l, 12);
}

/* ================================================================ iddialar */
function evalClaims() {
  const s = st.sol, l = L(), tr = st.lang === 'tr';
  if (!s) return [];
  const sm = s.summary, n = s.n, W = st.p.W;
  const out = [];
  // 1
  out.push({ v: 'yes', why: tr
    ? 'Literatürle uyumlu: α- ve β-tübülinin her birinde 4 triptofan var; bir dimerde 8. "Dene", tek bir dimeri gösterir.'
    : 'Consistent with the literature: α- and β-tubulin each contain 4 tryptophans, 8 per dimer. "Try it" shows a single dimer.' });
  // 2
  const prMax = Math.max(...s.spreadCenter.pr);
  let v2 = prMax >= 0.3 * n ? 'yes' : prMax >= 15 ? 'partial' : 'no';
  if (W < 150 && v2 === 'yes') v2 = 'partial';
  out.push({ v: v2, why: tr
    ? `W = ${W} cm⁻¹ iken ortadaki tek Trp'den başlayan uyarım 3 ps içinde en fazla <b>~${Math.round(prMax)} Trp</b>'ye yayılıyor (yapıda ${n} var). ${W < 150 ? 'Bu düzensizliğin az olduğu ideal bir koşul; oda sıcaklığı ölçeği için W ≈ 200 cm⁻¹ dene. ' : 'Düzensizlik yayılmayı sınırlıyor (Anderson yerelleşmesi). '}Tarayıcı modeli en fazla 624 Trp çözebildiği için "binlerce" burada doğrudan sınanamıyor.`
    : `At W = ${W} cm⁻¹ the excitation started on the central Trp spreads over at most <b>~${Math.round(prMax)} Trp</b> within 3 ps (the structure has ${n}). ${W < 150 ? 'This is an idealised, low-disorder case; try W ≈ 200 cm⁻¹ for the room-temperature scale. ' : 'Disorder limits the spreading (Anderson localisation). '}The browser model solves at most 624 Trp, so "thousands" cannot be tested directly here.` });
  // 3
  const bf = (100 * sm.bright) / n, df = (100 * sm.dark) / n;
  out.push({ v: bf > 50 ? 'yes' : 'partial', why: tr
    ? `Yapıcı girişim yalnızca birkaç özdurumda: ${n} durumun <b>${sm.bright}</b> tanesi (%${nf(bf, 1)}) tek Trp'den parlak; en parlağı η = ${nf(sm.eta, 1)}. Karanlık durumların payı <b>%${nf(df, 0)}</b>: orada fazlar birbirini söndürüyor. "Dene", en parlak durumun faz desenini gösterir (aynı renk = aynı faz).`
    : `Constructive interference happens only in a few eigenstates: <b>${sm.bright}</b> of ${n} states (${nf(bf, 1)} %) are brighter than a single Trp; the brightest has η = ${nf(sm.eta, 1)}. <b>${nf(df, 0)} %</b> of the states are dark: there the phases cancel. "Try it" shows the phase pattern of the brightest state (same colour = same phase).` });
  // 4
  const uv = uvStats();
  const tauB = 1 / (sm.eta * P.GAMMA_PS), tauT = 1 / (sm.gammaT * P.GAMMA_PS), tau1 = 1 / P.GAMMA_PS;
  out.push({ v: 'partial', why: tr
    ? `UV ışıkla topluca uyarılan durumun olasılığı <b>${uv.t1e ? fmtTime(uv.t1e) : '> 10 ns'}</b>'de 1/e'ye iniyor; en parlak durumun ömrü ${fmtTime(tauB)} (tek Trp: ${fmtTime(tau1)}). Ama oda sıcaklığında ısıl dengeye gelen uyarım ortalama <b>${fmtTime(tauT)}</b>'de ışıyor; ölçülen verim artışı (%12,4 → %17,6) bu ortalamayı yansıtır. Makale 10⁵ Trp'lik yapılarda en parlak durumlar için yüzlerce femtosaniye hesaplıyor.`
    : `The state excited collectively by UV light drops to 1/e in <b>${uv.t1e ? fmtTime(uv.t1e) : '> 10 ns'}</b>; the brightest state lives ${fmtTime(tauB)} (single Trp: ${fmtTime(tau1)}). But at room temperature an excitation that has reached thermal equilibrium emits after <b>${fmtTime(tauT)}</b> on average; the measured yield increase (12.4 % → 17.6 %) reflects this average. The paper computes hundreds of femtoseconds for the brightest states of 10⁵-Trp structures.` });
  // 5
  if (!s.spreadEnd) out.push({ v: 'na', why: tr ? 'Tek dimerde uzun mesafe iletimi sınanamaz; en az 2 sarmal seç.' : 'Long-range transfer cannot be tested on a single dimer; choose at least 2 spirals.' });
  else {
    const farMax = Math.max(...s.spreadEnd.far);
    const rms1 = s.spreadCenter.rms[50];
    out.push({ v: 'no', why: tr
      ? `1 ps'de uyarım başlangıçtan ortalama <b>~${nf(rms1, 1)} nm</b> uzakta; ${nf(s.ends.length, 0)} nm ötedeki uca 3 ps içinde ulaşma olasılığı en fazla <b>%${nf(farMax * 100, 1)}</b>. Bir akson ~1 mm (10⁶ nm) uzunluğunda. Deneyde ölçülen enerji göçü ~6,6 nm (Kalra 2023). Işıma süresi bir iletim hızı değildir; milisaniyelik sinir sinyalleriyle karşılaştırmak farklı şeyleri karşılaştırmaktır.`
      : `After 1 ps the excitation is on average <b>~${nf(rms1, 1)} nm</b> from its start; the probability of reaching the end ${nf(s.ends.length, 0)} nm away within 3 ps is at most <b>${nf(farMax * 100, 1)} %</b>. An axon is ~1 mm (10⁶ nm) long. The measured energy migration is ~6.6 nm (Kalra 2023). An emission time is not a transfer speed; comparing it with millisecond nerve signals compares different things.` });
  }
  // 6
  const sw = st.sweepW;
  if (!sw || sw.key !== sweepKey()) out.push({ v: 'pending', why: tr ? '"Dene"ye bas: düzensizlik taraması çalışır ve sonuç burada görünür.' : 'Press "Try it": a disorder sweep runs and the result appears here.' });
  else {
    const r0 = sw.rows[0], r2 = sw.rows.find((r) => r.W === 200);
    const keep = r2.eta / r0.eta;
    const clampNote = sw.usedSize && sw.usedSize !== st.p.size
      ? (tr ? ` (Hız için ${sw.usedSize} sarmal / ${sw.usedSize * 104} Trp ile hesaplandı.)` : ` (Computed with ${sw.usedSize} spirals / ${sw.usedSize * 104} Trp for speed.)`)
      : '';
    out.push({ v: keep > 0.5 ? 'yes' : 'partial', why: tr
      ? `Oda sıcaklığı ölçeğinde (W = 200 cm⁻¹) süper ışıma çarpanı <b>${nf(r0.eta, 1)} → ${nf(r2.eta, 1)}</b> (%${nf(keep * 100, 0)} kalıyor). Isıl floresans verimi ise neredeyse aynı: %${nf(r0.qy * 100, 1)} → %${nf(r2.qy * 100, 1)}. Etki yok olmuyor ama ciddi biçimde zayıflıyor; makalede de sentriyolde ~3600 → ~20.${clampNote}`
      : `At the room-temperature scale (W = 200 cm⁻¹) the superradiance factor goes <b>${nf(r0.eta, 1)} → ${nf(r2.eta, 1)}</b> (${nf(keep * 100, 0)} % remains). The thermal yield barely changes: ${nf(r0.qy * 100, 1)} % → ${nf(r2.qy * 100, 1)} %. The effect survives but weakens a lot; in the paper a centriole goes ~3600 → ~20.${clampNote}` });
  }
  return out;
}
function sweepKey() { const p = st.p; return `${p.size}|${p.tpl}|${p.orient}|${p.T}`; }

function renderClaims() {
  const l = L();
  const ev = evalClaims();
  const pane = $('pane-claims');
  pane.innerHTML = `<p class="note">${l.claimsIntro}</p>` + l.claims.map((c, i) => {
    const e = ev[i] || { v: 'pending', why: '' };
    return `<div class="claim"><p class="q">${c.q}</p>
      <div class="foot"><span class="badge ${e.v}">${l.verdict[e.v]}</span><button class="btn small" data-claim="${i}">${l.tryIt}</button></div>
      <p class="why">${e.why}</p></div>`;
  }).join('') + `<p class="note">${l.claimsNote}</p>`;
  pane.querySelectorAll('[data-claim]').forEach((b) => b.addEventListener('click', () => tryClaim(+b.dataset.claim)));
}

async function tryClaim(i) {
  const set = (k, v) => { st.p[k] = v; };
  if (i === 0) { set('size', 'dimer'); syncControls(); await solveNow(); st.exc = 'center'; setExcitation(); setMode('lin'); restart(); }
  if (i === 1) { if (st.p.size === 'dimer') set('size', 3); set('W', 200); syncControls(); await solveNow(); st.exc = 'center'; syncControls(); setExcitation(); setMode('lin'); restart(); }
  if (i === 2) { st.exc = 'bright'; st.view.phase = true; syncControls(); setExcitation(); setMode('lin'); restart(); }
  if (i === 3) { st.exc = 'uv-par'; syncControls(); setExcitation(); setMode('log'); restart(); }
  if (i === 4) { if (st.p.size === 'dimer') { set('size', 3); syncControls(); await solveNow(); } st.exc = 'end'; syncControls(); setExcitation(); setMode('lin'); restart(); }
  if (i === 5) { await runSweepW(); }
  renderClaims();
}

/* ================================================================ taramalar */
async function runSweepW() {
  const b1 = $('btnSW'), b2 = $('btnSN');
  if (b1.disabled) return;
  b1.disabled = b2.disabled = true;
  st.busy++; setBusy(true);
  try {
    const usedSize = st.p.size === 'dimer' ? 'dimer' : Math.min(st.p.size, 4);
    const r = await call('sweepW', { ...st.p, size: usedSize, R: 3 });
    if (r.rows) { st.sweepW = { rows: r.rows, key: sweepKey(), usedSize }; renderClaims(); drawCharts(true); }
  } finally {
    st.busy--; if (!st.busy) setBusy(false);
    b1.disabled = b2.disabled = false;
  }
}
async function runSweepN() {
  const b1 = $('btnSW'), b2 = $('btnSN');
  if (b2.disabled) return;
  b1.disabled = b2.disabled = true;
  st.busy++; setBusy(true);
  try {
    const r = await call('sweepN', { ...st.p, R: 2 });
    if (r.rows) { st.sweepN = { rows: r.rows }; drawCharts(true); }
  } finally {
    st.busy--; if (!st.busy) setBusy(false);
    b1.disabled = b2.disabled = false;
  }
}

/* ================================================================ kontroller */
function setMode(m) {
  st.mode = m; $('selMode').value = m;
  st.t = 0; st.s = S_MIN; sliderFromState(); photonsReset();
}
function syncControls() {
  const l = L();
  $('selSize').value = String(st.p.size);
  $('selTpl').value = st.p.tpl;
  $('selOrient').value = st.p.orient;
  $('rngW').value = st.p.W; $('outW').textContent = `${st.p.W} ${l.units.cm}`;
  $('rngT').value = st.p.T; $('outT').textContent = `${st.p.T} K · kT=${nf(P.KB_CM * st.p.T, 0)}`;
  document.querySelectorAll('input[name=exc]').forEach((r) => { r.checked = r.value === st.exc; });
  $('vShell').checked = st.view.shell; $('vDip').checked = st.view.dip; $('vPho').checked = st.view.photons; $('vPhase').checked = st.view.phase;
  $('selMode').value = st.mode;
}

function applyLang() {
  const l = L();
  document.documentElement.lang = st.lang;
  document.title = l.docTitle;
  $('jr').setAttribute('aria-label', l.aria.journey);
  $('selMode').setAttribute('aria-label', l.aria.timeMode);
  $('selSpeed').setAttribute('aria-label', l.aria.speed);
  $('timeline').setAttribute('aria-label', l.aria.timeline);
  $('asideLeft').setAttribute('aria-label', l.aria.settings);
  $('asideRight').setAttribute('aria-label', l.aria.panels);
  document.querySelectorAll('[data-t]').forEach((el) => { const v = l[el.dataset.t]; if (typeof v === 'string') el.textContent = v; });
  $('btnLang').textContent = l.lang;
  $('btnLang').setAttribute('aria-label', JT[st.lang].langAria);
  $('btnJourney').textContent = JT[st.lang].toBrain;
  for (const id of ['btnBackPlatform', 'btnJBack']) {
    $(id).innerHTML = `<span aria-hidden="true">←</span><span class="bp-t">${JT[st.lang].backPlatform.replace(/^←\s*/, '')}</span>`;
    $(id).title = JT[st.lang].backPlatformAria;   // görünen ad "Platform"; açıklama ipucu olarak
  }
  journey?.applyLang();
  $('legPho').textContent = st.lang === 'tr' ? 'UV foton' : 'UV photon';
  $('legTxt').textContent = st.lang === 'tr' ? 'Tübülin:' : 'Tubulin:';
  const fill = (sel, obj, keys) => { const cur = sel.value; sel.innerHTML = keys.map((k) => `<option value="${k}">${obj[k]}</option>`).join(''); if (cur) sel.value = cur; };
  fill($('selSize'), l.sizes, ['dimer', '1', '2', '3', '4', '6']);
  fill($('selTpl'), l.tpls, ['A', 'B', 'C']);
  fill($('selOrient'), l.orients, ['native', 'axial', 'random']);
  fill($('selMode'), l.timeMode, ['lin', 'log']);
  $('excRadios').innerHTML = ['center', 'end', 'uv-par', 'uv-perp', 'bright', 'lowest', 'click']
    .map((k) => `<label><input type="radio" name="exc" value="${k}" ${k === 'click' && st.clickSite == null ? 'disabled' : ''}> ${l.exc[k]}</label>`).join('');
  document.querySelectorAll('input[name=exc]').forEach((r) => r.addEventListener('change', () => { st.exc = r.value; setExcitation(); restart(); drawCharts(true); }));
  $('tabs').innerHTML = Object.entries(l.tabs).map(([k, v]) => `<button role="tab" id="tab-${k}" aria-controls="pane-${k}" aria-selected="${st.tab === k}" tabindex="${st.tab === k ? 0 : -1}" data-tab="${k}" class="${st.tab === k ? 'on' : ''}">${v}</button>`).join('');
  const tabBtns = Array.from(document.querySelectorAll('[data-tab]'));
  tabBtns.forEach((b, idx) => {
    b.addEventListener('click', () => setTab(b.dataset.tab));
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = tabBtns[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabBtns.length) % tabBtns.length];
      setTab(next.dataset.tab); next.focus();
    });
  });
  $('dlgBody').innerHTML = l.modelBody;
  $('caption').textContent = l.cap[st.exc];
  syncControls(); setPlayLabel(); sliderFromState(); renderResults(); renderClaims(); drawCharts(true);
}
function setTab(t) {
  st.tab = t;
  document.querySelectorAll('[data-tab]').forEach((b) => {
    const on = b.dataset.tab === t;
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
  });
  document.querySelectorAll('.pane').forEach((p) => p.classList.toggle('on', p.id === `pane-${t}`));
  drawCharts(true);
}

function bind() {
  $('btnLang').onclick = () => { st.lang = st.lang === 'tr' ? 'en' : 'tr'; applyLang(); };
  $('btnModel').onclick = () => $('dlg').showModal();
  $('btnJourney').onclick = () => openJourney(0);
  $('dlgClose').onclick = () => $('dlg').close();
  $('selSize').onchange = (e) => { st.p.size = e.target.value === 'dimer' ? 'dimer' : +e.target.value; solveNow(); };
  $('selTpl').onchange = (e) => { st.p.tpl = e.target.value; solveNow(); };
  $('selOrient').onchange = (e) => { st.p.orient = e.target.value; solveNow(); };
  $('rngW').oninput = (e) => { st.p.W = +e.target.value; syncControls(); clearTimeout(wTimer); wTimer = setTimeout(solveNow, 260); };
  $('rngT').oninput = (e) => { st.p.T = +e.target.value; syncControls(); retherm(); };
  $('btnReal').onclick = () => { st.p.real = (st.p.real + 1) % 1000; solveNow(); };
  $('vShell').onchange = (e) => { st.view.shell = e.target.checked; if (G) G.shell.visible = st.view.shell; };
  $('vDip').onchange = (e) => { st.view.dip = e.target.checked; if (G) G.lines.visible = st.view.dip; };
  $('vPho').onchange = (e) => { st.view.photons = e.target.checked; };
  $('vPhase').onchange = (e) => { st.view.phase = e.target.checked; st.needFrame = true; };
  $('btnCam').onclick = () => fitCamera(false);
  $('btnAxis').onclick = () => fitCamera(true);
  $('btnPlay').onclick = () => {
    if (!st.playing && ((st.mode === 'lin' && st.t >= LIN_MAX) || (st.mode === 'log' && st.s >= S_MAX))) restart();
    else { st.playing = !st.playing; setPlayLabel(); }
  };
  $('btnRestart').onclick = restart;
  $('selMode').onchange = (e) => { setMode(e.target.value); st.playing = true; setPlayLabel(); drawCharts(true); };
  $('selSpeed').onchange = (e) => { st.speed = +e.target.value; };
  $('rngTime').oninput = () => { st.playing = false; setPlayLabel(); stateFromSlider(); sliderFromState(); };
  $('btnSW').onclick = runSweepW;
  $('btnSN').onclick = runSweepN;
  window.addEventListener('keydown', (e) => {
    if (journey?.isOpen()) return;
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName) && document.activeElement.type !== 'checkbox' && document.activeElement.type !== 'radio') return;
    if (e.code === 'Space') { e.preventDefault(); $('btnPlay').click(); }
    if (e.key === 'r' || e.key === 'R') restart();
  });
  // Trp seçimi ve ipucu
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  let downAt = null;
  const pick = (ev) => {
    if (!G) return null;
    const r = canvas.getBoundingClientRect();
    mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObject(G.core, false)[0];
    return hit ? hit.instanceId : null;
  };
  let lastMove = 0;
  canvas.addEventListener('pointermove', (ev) => {
    const now = performance.now(); if (now - lastMove < 50) return; lastMove = now;
    const i = pick(ev), tip = $('tip');
    if (i == null || !st.sol) { tip.style.display = 'none'; canvas.style.cursor = 'grab'; return; }
    const s = st.sol, m = { pf: s.meta[4 * i], dimer: s.meta[4 * i + 1], mono: s.meta[4 * i + 2], site: s.meta[4 * i + 3] };
    const p = st.psi ? st.psi.re[i] ** 2 + st.psi.im[i] ** 2 : 0;
    tip.innerHTML = L().tipSite(m, nf(s.eps[i], 1), nf(p, 4));
    const r = canvas.getBoundingClientRect();
    tip.style.left = `${ev.clientX - r.left + 14}px`; tip.style.top = `${ev.clientY - r.top + 10}px`; tip.style.display = 'block';
    canvas.style.cursor = 'pointer';
  });
  canvas.addEventListener('pointerleave', () => { $('tip').style.display = 'none'; });
  canvas.addEventListener('pointerdown', (ev) => { downAt = [ev.clientX, ev.clientY]; });
  canvas.addEventListener('pointerup', (ev) => {
    if (!downAt || Math.hypot(ev.clientX - downAt[0], ev.clientY - downAt[1]) > 5) return;
    const i = pick(ev);
    if (i == null) return;
    st.clickSite = i; st.exc = 'click';
    const r = document.querySelector('input[name=exc][value=click]'); if (r) { r.disabled = false; }
    syncControls(); setExcitation(); restart(); drawCharts(true);
  });
}

/* ================================================================ döngü */
const clock = new THREE.Clock();
let hudTimer = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (journey?.isOpen()) return;
  controls.update();
  glowMat.uniforms.uDepth.value = camera.position.distanceTo(controls.target);
  if (st.sol) {
    const tPrev = st.t;
    if (st.playing) {
      if (st.mode === 'lin') {
        st.t = Math.min(LIN_MAX, st.t + dt * 0.5 * st.speed);
        if (st.t >= LIN_MAX) { st.playing = false; setPlayLabel(); }
      } else {
        st.s = Math.min(S_MAX, st.s + dt * 0.55 * st.speed);
        st.t = st.s < -3 ? 0 : 10 ** st.s;
        if (st.s >= S_MAX) { st.playing = false; setPlayLabel(); }
      }
      sliderFromState();
    }
    if (st.playing || st.needFrame) { updateGlow(); st.needFrame = false; }
    // fotonlar: bu karede yayılan olasılık × görsel çarpan
    if (st.playing && st.t > tPrev && st.view.photons) {
      const a = P.survival(st.sol, st.c, tPrev).P, b = P.survival(st.sol, st.c, st.t).P;
      let k = (a - b) * 380;
      const cnt = Math.floor(k) + (Math.random() < k % 1 ? 1 : 0);
      if (cnt > 0) {
        const n = st.sol.n, w = new Float64Array(n);
        let tot = 0;
        for (let i = 0; i < n; i++) { tot += st.psi.re[i] ** 2 + st.psi.im[i] ** 2; w[i] = tot; }
        for (let c = 0; c < Math.min(cnt, 40); c++) {
          const r = Math.random() * tot;
          let lo = 0, hi = n - 1;
          while (lo < hi) { const mid = (lo + hi) >> 1; if (w[mid] < r) lo = mid + 1; else hi = mid; }
          spawnPhoton(lo);
        }
      }
    }
    updatePhotons(dt);
    // UV dalga cephesi
    if (waveAge < 1.2) {
      waveAge += dt;
      const len = st.sol.length + 30;
      wave.scale.set(len, 60, 1);
      wave.position.set(-60 + waveAge * 100, 0, 0); // fiziksel x boyunca ilerler
      waveMat.opacity = Math.max(0, 0.22 * (1 - waveAge / 1.2));
    } else waveMat.opacity = 0;
    hudTimer += dt;
    if (hudTimer > 0.08) { hudTimer = 0; renderHUD(); if (st.tab === 'dynamics') drawCharts(); }
  }
  composer.render();
}

function renderHUD() {
  const l = L(), lv = st.live; if (!lv || !st.sol) return;
  const R = P.survival(st.sol, st.c, st.t);
  const alive = R.P > 1e-12 && lv.norm > 0;
  const rel = R.P > 1e-9 ? R.R / R.P / P.GAMMA_PS : 0;
  $('hud').innerHTML = `<div class="big">${l.hud.t} = ${fmtTime(st.t)}</div>
    <div class="row"><span>${l.hud.P}</span><b>${nf(R.P, 3)}</b></div>
    <div class="row"><span>${l.hud.pr}</span><b>${alive ? `${nf(lv.pr, 1)} / ${st.sol.n}` : '—'}</b></div>
    <div class="row"><span>${l.hud.rms}</span><b>${alive ? `${nf(lv.rms, 1)} nm` : '—'}</b></div>
    <div class="row"><span>${l.hud.rate}</span><b>${nf(rel, 2)} × γ</b></div>`;
}

/* ================================================================ başlat */
let journey = null;
function openJourney(level) {
  journey.open(level);
}
bind();
journey = initJourney({
  getLang: () => st.lang,
  setLang: (l) => { st.lang = l; applyLang(); },
  getCtxLost: () => L().ctxLost,
  onEnterLab: () => {
    resize();
    if (st.sol) { st.exc = 'uv-par'; syncControls(); setExcitation(); restart(); drawCharts(true); }
  },
});
{
  const back = new URLSearchParams(location.search).get('back');
  const isFile = location.protocol === 'file:';
  let href = null;
  // Yalnızca bilinen iki dönüş adresi kabul edilir (dışarıdan verilen adresle başka siteye yönlendirme olmasın)
  if (back === 'tr') { st.lang = 'tr'; href = isFile ? '../index.html' : '../'; }
  else if (back === 'en') { st.lang = 'en'; href = isFile ? '../en/index.html' : '../en/'; }
  if (href) {
    for (const id of ['btnBackPlatform', 'btnJBack']) {
      const a = $(id); a.href = href; a.style.display = 'inline-block';
    }
  }
}
// Test kancası yalnızca ?debug ile açılır
if (/[?&]debug(?:[=&]|$)/.test(location.search)) window.__journey = journey;
applyLang();
setTab('claims');
resize();
initWorker();
solveNow();
frame();
{
  const m = /^#j(\d)/.exec(location.hash);
  if (m) { openJourney(0); setTimeout(() => journey.show(Math.min(5, +m[1])), 50); }
  else if (!/^#lab/.test(location.hash)) openJourney(0);
}
