// Ölçek yolculuğu: beyin → korteks → nöron → akson → mikrotübül → dimer → laboratuvar
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { JT } from './text.js';
import { ease, clamp01 } from './util.js';
import { LEVELS } from './levels/index.js';

const V3 = THREE.Vector3;

export function initJourney(opt) {
  const $ = (id) => document.getElementById(id);
  const root = $('jr'), canvas = $('jgl'), warp = $('jwarp'), hsLayer = $('jhs');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 2000);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.autoRotateSpeed = 0.4;
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.6, 0.5, 0.2);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const T = () => JT[opt.getLang()];
  const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const nf = (v, d) => { const s = Number(v).toFixed(d); return opt.getLang() === 'tr' ? s.replace('.', ',') : s; };
  const glowMats = new Set();
  let autoRot = true, userTouched = false;
  const uScale = () => (canvas.clientHeight || 600) * 0.9 * renderer.getPixelRatio() / (2 * Math.tan((camera.fov * Math.PI) / 360));
  const ctx = {
    T, nf, renderer, camera,
    lang: () => opt.getLang(),
    registerGlow(m) { glowMats.add(m); m.uniforms.uScale.value = uScale(); },
    getAutoRotate: () => autoRot,
    setAutoRotate(v) { autoRot = v; controls.autoRotate = v && !trans; },
    refreshCard: () => renderCard(),
    refreshChips: () => renderChips(),
    enterLab: () => goLab(),
  };

  const insts = new Array(LEVELS.length).fill(null);
  let cur = -1, isOpen = false, trans = null, time = 0, hsEls = [], labEls = [];
  const clock = new THREE.Clock();

  /* -------------------------------------------------------------- seviye kurulumu */
  function ensure(i) {
    if (insts[i]) return insts[i];
    const t0 = performance.now();
    const I = LEVELS[i].build(ctx);
    I.group.visible = false;
    scene.add(I.group);
    I.group.updateMatrixWorld(true);
    insts[i] = I;
    I.buildMs = Math.round(performance.now() - t0);
    return I;
  }
  function precompile(i) {
    const I = insts[i]; if (!I) return;
    const was = I.group.visible;
    I.group.visible = true;
    try { renderer.compile(scene, camera); } catch { /* yok say */ }
    I.group.visible = was;
  }
  const W = (I, v) => v.clone().applyMatrix4(I.group.matrixWorld);
  // Dar (dikey) ekranlarda kamerayı geri çek
  function home(I) {
    const pos = W(I, I.home.pos), target = W(I, I.home.target);
    const k = camera.aspect < 1.25 ? (1.25 / Math.max(0.4, camera.aspect)) ** 0.85 : 1;
    return { pos: target.clone().add(pos.sub(target).multiplyScalar(k)), target };
  }

  function setLevel(i) {
    if (cur >= 0 && insts[cur]) { insts[cur].group.visible = false; insts[cur].onHide?.(); }
    cur = i;
    const L = LEVELS[i], I = ensure(i);
    I.group.visible = true;
    I.onShow?.();
    scene.background = new THREE.Color(L.bg);
    [bloom.strength, bloom.radius, bloom.threshold] = L.bloom;
    camera.fov = L.fov;
    camera.near = I.minD * 0.02; camera.far = I.maxD * 40;
    camera.updateProjectionMatrix();
    controls.minDistance = I.minD; controls.maxDistance = I.maxD;
    autoRot = !!I.autoRotate && !userTouched;
    for (const m of glowMats) m.uniforms.uScale.value = uScale();
    buildHotspots(); renderCard(); renderChips(); renderLadder();
  }

  /* -------------------------------------------------------------- arayüz */
  function buildHotspots() {
    hsLayer.innerHTML = ''; hsEls = []; labEls = [];
    const I = insts[cur], t = T().lv[LEVELS[cur].id];
    for (const hs of I.hotspots || []) {
      const b = document.createElement('button');
      b.className = `jhs ${hs.kind}`;
      const label = hs.kind === 'info' ? t.info[hs.key][0] : (t.hs[hs.key] || '');
      b.innerHTML = `<i></i><span>${label}</span>`;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (hs.kind === 'dive') dive();
        else if (hs.kind === 'lab') goLab();
        else showPop(hs, b);
      });
      hsLayer.appendChild(b);
      hsEls.push({ hs, el: b });
    }
    for (const lb of I.labels || []) {
      const d = document.createElement('div');
      d.className = `jlab ${lb.cls || ''}`;
      d.textContent = typeof lb.text === 'function' ? lb.text() : (t.lab?.[lb.key] ?? lb.key);
      hsLayer.appendChild(d);
      labEls.push({ lb, el: d });
    }
  }
  const tmpV = new V3(), tmpN = new V3();
  function placeOverlay() {
    const I = insts[cur]; if (!I) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const m = I.group.matrixWorld;
    const place = (o, pos, normal, show, isLab) => {
      if (!show || trans) { o.el.style.display = 'none'; return; }
      tmpV.copy(pos).applyMatrix4(m);
      let back = false;
      if (normal) {
        tmpN.copy(normal).transformDirection(m);
        back = tmpN.dot(camera.position.clone().sub(tmpV)) < 0;
      }
      tmpV.project(camera);
      if (tmpV.z > 1 || Math.abs(tmpV.x) > 1.2 || Math.abs(tmpV.y) > 1.2) { o.el.style.display = 'none'; return; }
      o.el.style.display = '';
      o.el.style.transform = `translate(${((tmpV.x * 0.5 + 0.5) * w).toFixed(1)}px,${((-tmpV.y * 0.5 + 0.5) * h).toFixed(1)}px)`;
      o.el.classList.toggle('back', back);
      if (isLab) o.el.style.opacity = back ? '0.25' : '';
    };
    for (const o of hsEls) place(o, o.hs.pos, o.hs.normal, !o.hs.show || o.hs.show(), false);
    const showLabels = I.showLabels ? I.showLabels() : true;
    for (const o of labEls) place(o, o.lb.pos, o.lb.normal, showLabels && (!o.lb.show || o.lb.show()), true);
  }

  function renderCard() {
    const I = insts[cur]; if (!I) return;
    const l = T(), t = l.lv[LEVELS[cur].id], n = LEVELS.length + 1;
    const facts = [...t.facts, ...(I.facts ? I.facts() : [])];
    $('jcard').innerHTML = `
      <div class="jc-head"><span class="jc-step">${cur + 1} / ${n}</span><h2>${t.name}</h2><span class="jc-size">${t.size}</span></div>
      <div class="jc-body">
        <p class="jc-what">${t.what}</p>
        <div class="jc-facts">${facts.map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join('')}</div>
        ${I.extraTop ? '<div id="jcExtra"></div>' : ''}
        <div class="jc-box link"><b>${l.sec.link}</b><p>${t.link}</p></div>
        <div class="jc-box note"><b>${l.sec.note}</b><p>${t.note}</p></div>
        <p class="jc-hint"><b>${l.sec.hint}:</b> ${t.hint}</p>
        ${t.src ? `<p class="jc-src"><b>${l.sec.src}:</b> ${t.src}</p>` : ''}
        ${I.extraTop ? '' : '<div id="jcExtra"></div>'}
      </div>`;
    I.cardExtra?.($('jcExtra'));
  }
  function renderChips() {
    const I = insts[cur], t = T().lv[LEVELS[cur].id], box = $('jchips');
    box.innerHTML = '';
    for (const c of I.chips || []) {
      const b = document.createElement('button');
      b.className = 'chip' + (c.action ? ' act' : '');
      b.textContent = t.chips[c.key];
      if (!c.action) b.setAttribute('aria-pressed', String(!!c.get()));
      b.addEventListener('click', () => {
        if (c.action) { c.action(); return; }
        c.set(!c.get());
        b.setAttribute('aria-pressed', String(!!c.get()));
      });
      box.appendChild(b);
    }
    $('btnJUp').disabled = cur <= 0;
  }
  function renderLadder() {
    const l = T(), box = $('jladder');
    const rows = LEVELS.map((L, i) => ({ name: l.lv[L.id].name, size: l.lv[L.id].size, i }));
    rows.push({ name: l.labRung.name, size: l.labRung.size, i: LEVELS.length });
    box.innerHTML = `<h2>${l.ladder}</h2>` + rows.map((r) => `<button class="rung${r.i === cur ? ' on' : ''}${r.i === LEVELS.length ? ' lab' : ''}" data-i="${r.i}"><i></i><span>${r.name}</span><em>${r.size}</em></button>`).join('');
    box.querySelectorAll('.rung').forEach((b) => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      if (i === LEVELS.length) goLab(); else goTo(i);
    }));
  }
  function applyTop() {
    const l = T();
    $('jTitle').textContent = l.title; $('jSub').textContent = l.subtitle;
    $('btnJLab').innerHTML = `<span class="lg">${l.lab}</span><span class="sh">${l.labShort}</span>`; $('btnJLang').textContent = l.lang; $('btnJLang').setAttribute('aria-label', l.langAria);
    $('jcard').setAttribute('aria-label', l.cardAria);
    $('btnJUp').textContent = l.up; $('jKeys').textContent = l.keys;
    $('btnJCard').textContent = l.info;
  }

  // Bilgi açılır kutusu
  const pop = $('jpop');
  function showPop(hs, el) {
    const t = T().lv[LEVELS[cur].id].info[hs.key];
    pop.innerHTML = `<b>${t[0]}</b><p>${t[1]}</p>`;
    const r = el.getBoundingClientRect(), rr = root.getBoundingClientRect();
    pop.style.left = `${Math.min(rr.width - 270, r.left - rr.left + 18)}px`;
    pop.style.top = `${Math.max(60, r.top - rr.top - 10)}px`;
    pop.style.display = 'block';
  }
  const hidePop = () => { pop.style.display = 'none'; };

  /* -------------------------------------------------------------- ölçek çubuğu */
  function fmtLen(m) {
    const u = [[1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
    let k = u.length - 1;
    for (let i = 0; i < u.length; i++) if (m >= u[i][0] * 0.999) { k = i; break; }
    const v = m / u[k][0];
    return `${nf(v, v < 1 ? 1 : 0)} ${u[k][1]}`;
  }
  let scaleTimer = 0;
  function updScale(dt) {
    scaleTimer -= dt; if (scaleTimer > 0) return; scaleTimer = 0.1;
    const I = insts[cur]; if (!I) return;
    const d = camera.position.distanceTo(controls.target);
    const mPerPx = (2 * d * Math.tan((camera.fov * Math.PI) / 360) / Math.max(1, canvas.clientHeight)) * LEVELS[cur].unit;
    const want = mPerPx * 110, e = Math.floor(Math.log10(want));
    let best = null;
    for (const k of [1, 2, 5, 10]) { const Lm = k * 10 ** e, px = Lm / mPerPx; if (px >= 60 && px <= 190 && (!best || Math.abs(px - 110) < Math.abs(best.px - 110))) best = { Lm, px }; }
    if (!best) return;
    $('jscale').querySelector('i').style.width = `${best.px.toFixed(0)}px`;
    $('jscale').querySelector('span').textContent = fmtLen(best.Lm);
  }

  /* -------------------------------------------------------------- geçiş efekti */
  const wctx = warp.getContext('2d');
  const streaks = Array.from({ length: 170 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random(), s: 0.4 + Math.random() * 0.9, c: Math.random() < 0.5 ? '160,220,255' : '190,160,255' }));
  function drawWarp(k, dir, dt) {
    const w = warp.width, h = warp.height;
    wctx.clearRect(0, 0, w, h);
    if (k < 0.01 || reducedMotion()) return;
    const R = Math.hypot(w, h) / 2, cx = w / 2, cy = h / 2, sgn = dir === 'out' ? -1 : 1;
    wctx.lineCap = 'round';
    for (const s of streaks) {
      s.r += dt * s.s * sgn * (0.4 + 2.6 * k);
      if (s.r > 1.1) s.r = 0.04 + Math.random() * 0.1; if (s.r < 0.03) s.r = 1.05;
      const r0 = s.r * R, len = (12 + 190 * k * k) * s.s * (warp.width / 1400 + 0.4);
      const x0 = cx + Math.cos(s.a) * r0, y0 = cy + Math.sin(s.a) * r0;
      const x1 = cx + Math.cos(s.a) * (r0 + len), y1 = cy + Math.sin(s.a) * (r0 + len);
      wctx.strokeStyle = `rgba(${s.c},${(0.55 * k * Math.min(1, s.r * 3)).toFixed(3)})`;
      wctx.lineWidth = 1 + 1.6 * s.s * k;
      wctx.beginPath(); wctx.moveTo(x0, y0); wctx.lineTo(x1, y1); wctx.stroke();
    }
  }

  function setOverlay(flash, label, labelA) {
    $('jflash').style.opacity = (reducedMotion() ? flash * 0.15 : flash).toFixed(3);
    const tr = $('jtrans');
    tr.style.opacity = labelA.toFixed(3);
    if (label) tr.innerHTML = label;
  }
  function levelLabel(i) {
    const t = T().lv[LEVELS[i].id];
    return `<b>${t.name}</b><span>${t.size}</span>`;
  }

  async function ready(i) {
    if (insts[i]) return;
    $('jload').textContent = T().loading; $('jload').classList.add('on');
    await new Promise((r) => setTimeout(r, 40));
    ensure(i); precompile(i);
    $('jload').classList.remove('on');
  }

  async function startTrans(to, dir) {
    if (trans) return;
    trans = { busy: true };
    hidePop();
    await ready(to);
    const I = insts[cur];
    const from = { pos: camera.position.clone(), target: controls.target.clone() };
    let end;
    if (dir === 'in' && to === cur + 1 && I.enter) {
      const goal = W(I, I.enter);
      const v = goal.clone().sub(from.pos).normalize();
      end = { pos: goal.clone().addScaledVector(v, -I.minD * 0.12), target: goal };
    } else if (dir === 'in') {
      const v = from.target.clone().sub(from.pos).normalize();
      end = { pos: from.target.clone().addScaledVector(v, -I.minD * 0.3), target: from.target.clone() };
    } else {
      end = { pos: from.target.clone().add(from.pos.clone().sub(from.target).multiplyScalar(6)), target: from.target.clone() };
    }
    trans = { phase: 1, t: 0, dur: dir === 'in' ? 1.15 : 0.95, from, end, to, dir, fromLevel: cur, label: levelLabel(to) };
    controls.enabled = false; controls.autoRotate = false;
  }
  function phase2() {
    const tr = trans, prev = tr.fromLevel;
    setLevel(tr.to);
    const I = insts[cur], H = home(I);
    let start;
    if (tr.dir === 'in') {
      start = { pos: H.target.clone().add(H.pos.clone().sub(H.target).multiplyScalar(7)), target: H.target.clone() };
    } else if (tr.to === prev - 1 && I.enter) {
      const E = W(I, I.enter);
      start = { pos: E.clone().add(H.pos.clone().sub(E).normalize().multiplyScalar(I.minD * 0.15)), target: E };
    } else {
      start = { pos: H.target.clone().add(H.pos.clone().sub(H.target).multiplyScalar(0.25)), target: H.target.clone() };
    }
    Object.assign(tr, { phase: 2, t: 0, dur: 1.35, from: start, end: H });
    camera.position.copy(start.pos); controls.target.copy(start.target); camera.lookAt(start.target);
  }
  function stepTrans(dt) {
    const tr = trans;
    if (!tr || tr.busy) return;
    tr.t = Math.min(1, tr.t + dt / tr.dur);
    const t = tr.t;
    if (tr.phase === 1) {
      const k = ease.inCubic(t), kt = ease.outCubic(Math.min(1, t * 1.8));
      camera.position.lerpVectors(tr.from.pos, tr.end.pos, k);
      controls.target.lerpVectors(tr.from.target, tr.end.target, kt);
      setOverlay(clamp01((t - 0.62) / 0.38), tr.label, clamp01((t - 0.45) / 0.4));
      drawWarp(ease.inCubic(t), tr.dir, dt);
    } else {
      const k = ease.outCubic(t);
      camera.position.lerpVectors(tr.from.pos, tr.end.pos, k);
      controls.target.lerpVectors(tr.from.target, tr.end.target, k);
      setOverlay(clamp01(1 - t / 0.35), null, clamp01(1 - (t - 0.25) / 0.4));
      drawWarp(1 - ease.outCubic(t), tr.dir, dt);
    }
    camera.lookAt(controls.target);
    if (t >= 1) {
      if (tr.phase === 1) phase2();
      else {
        trans = null;
        controls.enabled = true;
        controls.autoRotate = autoRot;
        setOverlay(0, null, 0); drawWarp(0, 'in', 0);
        controls.update();
      }
    }
  }

  function dive() { if (cur < LEVELS.length - 1) startTrans(cur + 1, 'in'); else goLab(); }
  function up() { if (cur > 0) startTrans(cur - 1, 'out'); }
  function goTo(i) { if (i !== cur) startTrans(i, i > cur ? 'in' : 'out'); }
  function goLab() {
    if (trans && !trans.busy && trans.phase) return;
    close();
    opt.onEnterLab?.();
  }

  /* -------------------------------------------------------------- etkileşim */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let lastMove = 0, downAt = null;
  function setRay(ev) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  }
  canvas.addEventListener('pointermove', (ev) => {
    const now = performance.now(); if (now - lastMove < 60 || trans) return; lastMove = now;
    const I = insts[cur]; if (!I?.hover) return;
    setRay(ev);
    const h = I.hover(ray), tip = $('jtip');
    if (!h) { tip.style.display = 'none'; canvas.style.cursor = 'grab'; return; }
    tip.innerHTML = `<b>${h.title}</b>${h.body ? `<span>${h.body}</span>` : ''}`;
    const r = root.getBoundingClientRect();
    tip.style.left = `${ev.clientX - r.left + 16}px`; tip.style.top = `${ev.clientY - r.top + 12}px`;
    tip.style.display = 'block';
    canvas.style.cursor = h.click ? 'pointer' : 'grab';
  });
  canvas.addEventListener('pointerleave', () => { $('jtip').style.display = 'none'; });
  canvas.addEventListener('pointerdown', (ev) => { downAt = [ev.clientX, ev.clientY]; hidePop(); });
  canvas.addEventListener('pointerup', (ev) => {
    if (!downAt || Math.hypot(ev.clientX - downAt[0], ev.clientY - downAt[1]) > 5 || trans) return;
    const I = insts[cur]; if (!I?.click) return;
    setRay(ev);
    I.click(ray);
  });
  controls.addEventListener('start', () => {
    if (trans) return;
    if (autoRot) { autoRot = false; userTouched = true; controls.autoRotate = false; renderChips(); }
  });
  window.addEventListener('keydown', (e) => {
    if (!isOpen || e.target.closest?.('input,select,textarea')) return;
    if (e.key === 'Escape') { if (pop.style.display === 'block') hidePop(); else up(); }
    else if (e.key === 'Enter' && !e.target.closest?.('button')) dive();
  });
  $('btnJUp').addEventListener('click', up);
  $('btnJLab').addEventListener('click', goLab);
  $('btnJLang').addEventListener('click', () => opt.setLang(opt.getLang() === 'tr' ? 'en' : 'tr'));
  $('btnJCard').addEventListener('click', () => root.classList.toggle('card-open'));

  /* -------------------------------------------------------------- boyut ve döngü */
  function resize() {
    if (!isOpen) return;
    const w = Math.max(10, root.clientWidth), h = Math.max(10, root.clientHeight);
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    // Görünüm merkezini yan paneller arasındaki boş alana kaydır
    if (w > 900) {
      const lad = $('jladder').getBoundingClientRect(), card = $('jcard').getBoundingClientRect();
      const off = ((card.width + 14) - (lad.width + 14)) / 2;
      camera.setViewOffset(w, h, off, 0, w, h);
    } else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    warp.width = Math.round(w * pr); warp.height = Math.round(h * pr);
    for (const m of glowMats) m.uniforms.uScale.value = uScale();
  }
  window.addEventListener('resize', resize);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); $('jload').textContent = opt.getCtxLost?.() || 'WebGL context lost…'; $('jload').classList.add('on'); }, false);
  canvas.addEventListener('webglcontextrestored', () => { $('jload').classList.remove('on'); resize(); }, false);

  // Uyarlanır kalite: kare süresi uzun kalırsa piksel oranını düşür
  let perfAcc = 0, perfN = 0, pr = renderer.getPixelRatio();
  function adapt(rawDt) {
    if (trans || rawDt > 0.5) return;
    perfAcc += rawDt; perfN++;
    if (perfN < 90) return;
    const avg = perfAcc / perfN; perfAcc = 0; perfN = 0;
    if (avg > 1 / 38 && pr > 1) { pr = Math.max(1, pr - 0.25); renderer.setPixelRatio(pr); resize(); }
  }
  function frame() {
    if (!isOpen) return;
    requestAnimationFrame(frame);
    const raw = clock.getDelta();
    adapt(raw);
    const dt = Math.min(raw, 0.05);
    time += dt;
    if (trans) stepTrans(dt); else controls.update();
    const I = insts[cur];
    if (I) I.update?.(dt, time, camera);
    placeOverlay();
    updScale(dt);
    composer.render();
  }

  async function prebuild() {
    for (let i = 0; i < LEVELS.length; i++) {
      if (!isOpen) return;
      if (!insts[i]) {
        await new Promise((r) => setTimeout(r, 160));
        if (!isOpen || trans) { i--; await new Promise((r) => setTimeout(r, 400)); continue; }
        ensure(i); precompile(i);
      }
    }
  }

  async function open(i = 0) {
    isOpen = true;
    root.classList.add('on');
    applyTop();
    resize();
    clock.getDelta();
    frame();
    await ready(i);
    setLevel(i);
    const I = insts[i], H = home(I);
    trans = { phase: 2, t: 0, dur: 1.8, dir: 'in', from: { pos: H.target.clone().add(H.pos.clone().sub(H.target).multiplyScalar(4)), target: H.target.clone() }, end: H, to: i, fromLevel: i };
    camera.position.copy(trans.from.pos); controls.target.copy(H.target); camera.lookAt(H.target);
    controls.enabled = false;
    setOverlay(0.8, levelLabel(i), 0.9);
    prebuild();
  }
  function close() {
    isOpen = false;
    trans = null;
    root.classList.remove('on');
    hidePop();
  }
  function applyLang() {
    if (!isOpen && cur < 0) return;
    applyTop();
    if (cur >= 0) { buildHotspots(); renderCard(); renderChips(); renderLadder(); }
  }

  // Geçişsiz doğrudan gösterim (bağlantı ve test için)
  async function show(i) {
    trans = null;
    await ready(i);
    setLevel(i);
    const H = home(insts[i]);
    camera.position.copy(H.pos); controls.target.copy(H.target); camera.lookAt(H.target);
    controls.enabled = true; setOverlay(0, null, 0); drawWarp(0, 'in', 0);
  }
  // Test/hata ayıklama: yerel noktanın ekran konumu
  function toScreen(x, y, z) {
    const I = insts[cur]; if (!I) return null;
    const v = new V3(x, y, z).applyMatrix4(I.group.matrixWorld).project(camera);
    const r = canvas.getBoundingClientRect();
    return [r.left + (v.x * 0.5 + 0.5) * r.width, r.top + (-v.y * 0.5 + 0.5) * r.height];
  }
  return { toScreen, stats: () => insts.map((I) => I?.buildMs ?? null), inst: () => insts[cur], open, close, show, applyLang, isOpen: () => isOpen, goTo: (i) => goTo(i), level: () => cur, busy: () => !!trans };
}
