// Seviye 1 · Korteks bloğu (1 birim = 10 µm). Seyrek boyanmış nöronlar, katmanlar, ateşleme zincirleri.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { tissueMat, glowMat, glowPoints, lineMat, tube, walk, mulberry32 } from '../util.js';
import { pyramidal, interneuron, astrocyte } from '../morph.js';

const V3 = THREE.Vector3;
export const BLOCK = { W: 2600, D: 2000, CTX: 2500, WM: 800 }; // µm
export const HERO_SEED = 7331;
export const HERO_DEPTH = 1580; // µm, 5. katman
const LAYERS = [0, 0.1, 0.2, 0.42, 0.52, 0.74, 1.0];
const S = 0.1, YOFF = (BLOCK.CTX + BLOCK.WM) * S / 2; // pia y = +YOFF
const toU = (p) => new V3(p.x * S, p.y * S + YOFF, p.z * S);

const PALETTE = [0x4fd1ff, 0x7c8bff, 0xb47cff, 0xff7ad9, 0xff9a62, 0xffd166, 0x7cf2b0, 0x58e6c9, 0x9fd0ff, 0xff8fa3];

function inside(p) {
  return Math.abs(p.x) < BLOCK.W / 2 && Math.abs(p.z) < BLOCK.D / 2 && p.y < 0 && p.y > -(BLOCK.CTX + BLOCK.WM);
}
function clip(pts) {
  const out = [];
  for (const p of pts) { if (!inside(p)) break; out.push(p); }
  return out;
}

export default {
  id: 'cortex',
  unit: 1e-5,
  fov: 38,
  bg: 0x03070f,
  bloom: [0.62, 0.5, 0.16],
  build(ctx) {
    const group = new THREE.Group();
    const rng = mulberry32(99);
    const W = BLOCK.W * S, D = BLOCK.D * S, Hc = BLOCK.CTX * S, Hw = BLOCK.WM * S;

    // Blok kenarları
    const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W, Hc + Hw, D)), lineMat({ color: 0x3a4e86, opacity: 0.55 }));
    group.add(box);
    // Katman düzlemleri
    const layerGroup = new THREE.Group();
    const planeMat = new THREE.MeshBasicMaterial({ color: 0x35e8ff, transparent: true, opacity: 0.035, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    for (let i = 1; i < LAYERS.length; i++) {
      const y = YOFF - LAYERS[i] * Hc;
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), planeMat);
      pl.rotation.x = -Math.PI / 2; pl.position.y = y;
      layerGroup.add(pl);
      const edge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([new V3(-W / 2, y, -D / 2), new V3(W / 2, y, -D / 2), new V3(W / 2, y, D / 2), new V3(-W / 2, y, D / 2)]), lineMat({ color: 0x2f6f8f, opacity: 0.6 }));
      layerGroup.add(edge);
    }
    group.add(layerGroup);
    // Ak madde bölgesi hafif ton
    const wm = new THREE.Mesh(new THREE.BoxGeometry(W, Hw, D), new THREE.MeshBasicMaterial({ color: 0x9fb4ff, transparent: true, opacity: 0.035, depthWrite: false, blending: THREE.AdditiveBlending }));
    wm.position.y = YOFF - Hc - Hw / 2;
    group.add(wm);
    // Pia yüzeyi
    const pia = new THREE.Mesh(new THREE.PlaneGeometry(W, D, 1, 1), tissueMat({ color: 0x8a5a78, opacity: 0.1, rim: 0xc9a2ff, rimStr: 0.4, rimAlpha: 0.15, side: THREE.DoubleSide }));
    pia.rotation.x = -Math.PI / 2; pia.position.y = YOFF + 0.3;
    group.add(pia);

    // Damarlar: pial dallanma + dalan arteriyoller + kılcallar
    const vessels = new THREE.Group();
    const vLines = [];
    const vAdd = (pts) => { for (let i = 0; i < pts.length - 1; i++) vLines.push(pts[i], pts[i + 1]); };
    for (let k = 0; k < 5; k++) {
      let p = new V3((rng() - 0.5) * W, YOFF + 0.6, -D / 2 + rng() * 6);
      const main = walk(rng, p, new V3((rng() - 0.5) * 0.6, 0, 1), D * 1.1, 4, 0.12, null).map((q) => { q.y = YOFF + 0.6; return q; }).filter((q) => Math.abs(q.x) < W / 2 && Math.abs(q.z) < D / 2);
      vAdd(main);
      for (let b = 0; b < 4 && main.length > 8; b++) {
        const s0 = main[Math.floor(rng() * main.length)];
        const br = walk(rng, s0, new V3(rng() - 0.5, 0, rng() - 0.5), 30 + 40 * rng(), 3, 0.25).map((q) => { q.y = YOFF + 0.6; return q; }).filter((q) => Math.abs(q.x) < W / 2 && Math.abs(q.z) < D / 2);
        vAdd(br);
      }
    }
    for (let k = 0; k < 40; k++) {
      const p = new V3((rng() - 0.5) * W * 0.95, YOFF - rng() * (Hc + Hw * 0.8), (rng() - 0.5) * D * 0.95);
      const c = walk(rng, p, new V3(rng() - 0.5, rng() - 0.5, rng() - 0.5), 20 + 30 * rng(), 1.5, 0.45).filter((q) => Math.abs(q.x) < W / 2 && Math.abs(q.z) < D / 2 && q.y < YOFF && q.y > YOFF - Hc - Hw);
      vAdd(c);
    }
    const vg = new THREE.BufferGeometry().setFromPoints(vLines);
    vessels.add(new THREE.LineSegments(vg, lineMat({ color: 0xa8324a, opacity: 0.4 })));
    const artMat = tissueMat({ color: 0x5a1422, emissive: 0x140204, rim: 0xff6b81, rimStr: 0.3, opacity: 0.3, rimAlpha: 0.12 });
    for (let k = 0; k < 4; k++) {
      const top = new V3((rng() - 0.5) * W * 0.8, YOFF + 0.5, (rng() - 0.5) * D * 0.8);
      const pts = walk(rng, top, new V3(0, -1, 0), Hc * (0.6 + 0.35 * rng()), 3, 0.06, new V3(0, -0.02, 0));
      vessels.add(new THREE.Mesh(tube(pts, (u) => 1.6 - 0.9 * u, 10), artMat));
    }
    group.add(vessels);

    // Nöron listesi
    const cells = [];
    const rndXZ = () => [(rng() - 0.5) * (BLOCK.W - 300), (rng() - 0.5) * (BLOCK.D - 300)];
    for (let k = 0; k < 26; k++) { const [x, z] = rndXZ(); cells.push({ type: 'pyr', soma: new V3(x, -(0.13 + 0.27 * rng()) * BLOCK.CTX, z), seed: 1000 + k }); }
    for (let k = 0; k < 19; k++) { const [x, z] = rndXZ(); cells.push({ type: 'pyr', soma: new V3(x, -(0.55 + 0.17 * rng()) * BLOCK.CTX, z), seed: 2000 + k }); }
    cells.push({ type: 'pyr', soma: new V3(-60, -HERO_DEPTH, 560), seed: HERO_SEED, hero: true });
    for (let k = 0; k < 18; k++) { const [x, z] = rndXZ(); cells.push({ type: 'int', soma: new V3(x, -(0.12 + 0.85 * rng()) * BLOCK.CTX, z), seed: 3000 + k }); }
    for (let k = 0; k < 14; k++) { const [x, z] = rndXZ(); cells.push({ type: 'astro', soma: new V3(x, -(0.05 + 0.9 * rng()) * BLOCK.CTX, z), seed: 4000 + k }); }

    const lp = [], lc = [], lid = [], ls = [];
    const glia = { p: [], c: [] };
    const col = new THREE.Color();
    let nid = 0;
    const neurons = [];
    let heroMorph = null;
    for (const c of cells) {
      const isNeuron = c.type !== 'astro';
      const axonLen = BLOCK.CTX + BLOCK.WM + 200 + c.soma.y;
      const m = c.type === 'pyr' ? pyramidal(c.seed, { soma: c.soma, piaY: 0, axonLen })
        : c.type === 'int' ? interneuron(c.seed, { soma: c.soma }) : astrocyte(c.seed, { soma: c.soma });
      if (c.hero) heroMorph = m;
      const id = isNeuron ? nid++ : -1;
      col.set(c.type === 'astro' ? 0x5fdc9a : c.hero ? 0xffffff : PALETTE[Math.floor(rng() * PALETTE.length)]);
      const dim = c.type === 'astro' ? 0.13 : c.hero ? 0.5 : 0.22;
      const tgt = c.type === 'astro' ? glia : null;
      const pushSeg = (pts, isAxon, s0) => {
        const q = clip(pts);
        let s = s0;
        for (let i = 0; i < q.length - 1; i++) {
          const a = toU(q[i]), b = toU(q[i + 1]);
          const ds = a.distanceTo(b);
          const arr = tgt || { p: lp, c: lc };
          arr.p.push(a.x, a.y, a.z, b.x, b.y, b.z);
          const k = isAxon ? 0.75 : 1;
          const r = isAxon ? col.r * 0.6 + 0.4 : col.r, g = isAxon ? col.g * 0.6 + 0.4 : col.g, bb = isAxon ? col.b * 0.6 + 0.4 : col.b;
          arr.c.push(r * dim * k, g * dim * k, bb * dim * k, r * dim * k, g * dim * k, bb * dim * k);
          if (!tgt) { lid.push(id, id); ls.push(isAxon ? s : -1, isAxon ? s + ds : -1); }
          s += ds;
        }
      };
      for (const br of m.dend) pushSeg(br.pts, false, 0);
      if (m.axon.main.length) pushSeg(m.axon.main, true, 1.2);
      for (const br of m.axon.coll) pushSeg(br.pts, true, br.s0 * S);
      if (isNeuron) neurons.push({ id, soma: toU(c.soma), color: col.clone(), type: c.type, hero: !!c.hero, next: 1 + rng() * 10, refr: -9, targets: [] });
    }
    // Komşular (ateşleme zinciri)
    for (const n of neurons) {
      n.targets = neurons.filter((o) => o !== n).map((o) => [o, o.soma.distanceTo(n.soma)]).sort((a, b) => a[1] - b[1]).slice(0, 3).map((x) => x[0]);
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    lineGeo.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3));
    lineGeo.setAttribute('aId', new THREE.Float32BufferAttribute(lid, 1));
    lineGeo.setAttribute('aS', new THREE.Float32BufferAttribute(ls, 1));
    const NF = 64;
    const fire = new Float32Array(NF).fill(-100);
    const lineShader = new THREE.ShaderMaterial({
      uniforms: { uFire: { value: fire }, uTime: { value: 0 }, uAct: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute float aId; attribute float aS;
        uniform float uFire[${NF}]; uniform float uTime; uniform float uAct;
        varying vec3 vC;
        void main(){
          int id = int(aId + 0.5);
          float age = id >= 0 ? uTime - uFire[id] : 100.0;
          float flash = 0.0, pulse = 0.0;
          if (age > 0.0 && age < 6.0) {
            if (aS < 0.0) flash = exp(-age * 2.2);
            else pulse = exp(-pow((aS - age * 95.0) / 7.0, 2.0)) + 0.25 * exp(-age * 3.0);
          }
          vC = color * (1.0 + flash * 1.8 * uAct) + vec3(0.75, 0.95, 1.0) * pulse * 1.6 * uAct;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.0); }`,
      vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const lines = new THREE.LineSegments(lineGeo, lineShader);
    lines.frustumCulled = false;
    group.add(lines);
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(glia.p, 3));
    gg.setAttribute('color', new THREE.Float32BufferAttribute(glia.c, 3));
    const gliaLines = new THREE.LineSegments(gg, lineMat({ vertexColors: true, opacity: 1 }));
    group.add(gliaLines);

    // Gövdeler (parıltı)
    const sm = glowMat({ gain: 1 }); ctx.registerGlow(sm);
    const somaPts = glowPoints(neurons.length + 14, sm);
    {
      const a = somaPts.geometry.attributes;
      neurons.forEach((n, i) => { a.position.setXYZ(i, n.soma.x, n.soma.y, n.soma.z); });
      let k = neurons.length;
      for (const c of cells.filter((c) => c.type === 'astro')) { const u = toU(c.soma); a.position.setXYZ(k, u.x, u.y, u.z); a.color.setXYZ(k, 0.1, 0.35, 0.2); a.size.setX(k, 1.6); k++; }
      a.position.needsUpdate = true;
    }
    group.add(somaPts);

    // Vurgulu nöron: ince tüplerle
    const heroGeos = [];
    const heroClip = (pts) => clip(pts).map(toU);
    for (const br of heroMorph.dend) { const q = heroClip(br.pts); if (q.length > 1) heroGeos.push(tube(q, (u) => (br.kind === 'apical' ? 0.55 - 0.3 * u : 0.32 - 0.15 * u), 6)); }
    { const q = heroClip(heroMorph.axon.main); if (q.length > 1) heroGeos.push(tube(q, () => 0.22, 6)); }
    for (const br of heroMorph.axon.coll) { const q = heroClip(br.pts); if (q.length > 1) heroGeos.push(tube(q, () => 0.16, 5)); }
    const heroMat = tissueMat({ color: 0xbfeeff, emissive: 0x1d4a66, rim: 0x9ff6ff, rimStr: 0.9, spec: 0.5 });
    const hero = new THREE.Mesh(mergeGeometries(heroGeos), heroMat);
    group.add(hero);
    const heroN = neurons.find((n) => n.hero);
    const heroSoma = new THREE.Mesh(new THREE.SphereGeometry(1.4, 20, 14), heroMat);
    heroSoma.position.copy(heroN.soma); heroSoma.scale.set(1, 1.35, 1);
    group.add(heroSoma);

    // Nöropil sisi
    {
      const n = 16000, pos = new Float32Array(3 * n), cc = new Float32Array(3 * n);
      for (let i = 0; i < n; i++) {
        const y = YOFF - rng() * (Hc + Hw);
        pos.set([(rng() - 0.5) * W, y, (rng() - 0.5) * D], 3 * i);
        const inWM = y < YOFF - Hc, l4 = Math.abs(y - (YOFF - 0.47 * Hc)) < 0.05 * Hc;
        const b = inWM ? 0.05 : l4 ? 0.09 : 0.06;
        cc.set(inWM ? [b * 0.8, b * 0.9, b * 1.3] : [b * 0.7, b * 0.8, b * 1.2], 3 * i);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.BufferAttribute(cc, 3));
      group.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.5, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    }

    // Etiketler (katmanlar sol ön kenarda)
    const labels = [];
    const keys = ['I', 'II', 'IV', 'V', 'VI'];
    const mids = [[0, 0.1], [0.1, 0.42], [0.42, 0.52], [0.52, 0.74], [0.74, 1]];
    mids.forEach(([a, b], i) => labels.push({ key: keys[i], pos: new V3(-W / 2 - 2, YOFF - ((a + b) / 2) * Hc, D / 2), cls: 'layer', show: () => state.layers }));
    labels.push({ key: 'wm', pos: new V3(-W / 2 - 2, YOFF - Hc - Hw / 2, D / 2), cls: 'layer', show: () => state.layers });
    labels.push({ key: 'pia', pos: new V3(-W / 2 - 2, YOFF + 4, D / 2), cls: 'layer', show: () => state.layers });

    const state = { layers: true, act: true, vessels: true, glia: true };
    const events = [];
    const fireNeuron = (n, t) => {
      if (t - n.refr < 1.6) return;
      n.refr = t; fire[n.id] = t;
      for (const o of n.targets) if (rng() < 0.42) events.push({ n: o, t: t + 0.5 + n.soma.distanceTo(o.soma) / 120 + 0.3 * rng() });
    };
    const somaCol = new THREE.Color();
    return {
      group,
      home: { pos: new V3(390, 150, 610), target: new V3(0, -6, 0) },
      minD: 40, maxD: 1500,
      enter: heroN.soma.clone(),
      hotspots: [{ kind: 'dive', key: 'dive', pos: heroN.soma.clone().add(new V3(0, 2.5, 0)) }],
      labels,
      chips: [
        { key: 'layers', get: () => state.layers, set: (v) => { state.layers = v; layerGroup.visible = v; } },
        { key: 'act', get: () => state.act, set: (v) => { state.act = v; } },
        { key: 'vessels', get: () => state.vessels, set: (v) => { state.vessels = v; vessels.visible = v; } },
        { key: 'glia', get: () => state.glia, set: (v) => { state.glia = v; gliaLines.visible = v; } },
      ],
      update(dt, time) {
        lineShader.uniforms.uTime.value = time;
        lineShader.uniforms.uAct.value += ((state.act ? 1 : 0) - lineShader.uniforms.uAct.value) * Math.min(1, dt * 4);
        if (state.act) {
          for (const n of neurons) if (time > n.next) { n.next = time + 4 + rng() * 14; fireNeuron(n, time); }
          for (let i = events.length - 1; i >= 0; i--) if (time >= events[i].t) { fireNeuron(events[i].n, events[i].t); events.splice(i, 1); }
          if (events.length > 60) events.splice(0, events.length - 60);
        }
        const a = somaPts.geometry.attributes, act = lineShader.uniforms.uAct.value;
        for (let i = 0; i < neurons.length; i++) {
          const n = neurons[i], age = time - fire[n.id];
          const f = age > 0 && age < 4 ? Math.exp(-age * 2.4) * act : 0;
          somaCol.copy(n.color).multiplyScalar(n.hero ? 0.9 : 0.55 + 2.2 * f);
          a.color.setXYZ(i, somaCol.r, somaCol.g, somaCol.b);
          a.size.setX(i, (n.type === 'pyr' ? 2.6 : 1.8) * (1 + 0.6 * f));
        }
        a.color.needsUpdate = a.size.needsUpdate = true;
        heroMat.uniforms.uEmis.value.setRGB(0.07, 0.19, 0.26).multiplyScalar(1 + 0.35 * Math.sin(time * 2.2));
      },
    };
  },
};
