// Seviye 2 · Tek piramidal nöron (1 birim = 1 µm). Korteksteki vurgulu nöronla aynı tohum.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { tissueMat, glowMat, glowPoints, lineMat, tube, walk, mulberry32, randomUnit } from '../util.js';
import { pyramidal } from '../morph.js';
import { BLOCK, HERO_SEED, HERO_DEPTH } from './cortex.js';

const V3 = THREE.Vector3;
const AX_LEN = 470;              // gösterilen akson uzunluğu (µm)
const AIS = 42, INTER = 80, NODE = 1.2;

function cutByArc(pts, maxS) {
  const out = [pts[0]]; let s = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = pts[i].distanceTo(pts[i - 1]);
    if (s + d > maxS) { out.push(pts[i - 1].clone().lerp(pts[i], (maxS - s) / d)); break; }
    s += d; out.push(pts[i]);
  }
  return out;
}
function resample(pts, step) {
  const curve = new THREE.CatmullRomCurve3(pts);
  const L = curve.getLength();
  return curve.getSpacedPoints(Math.max(2, Math.round(L / step)));
}
function pointAt(pts, s) {
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = pts[i].distanceTo(pts[i - 1]);
    if (acc + d >= s) { const f = (s - acc) / d; return { p: pts[i - 1].clone().lerp(pts[i], f), t: pts[i].clone().sub(pts[i - 1]).normalize() }; }
    acc += d;
  }
  const n = pts.length;
  return { p: pts[n - 1].clone(), t: pts[n - 1].clone().sub(pts[n - 2]).normalize() };
}
function slice(pts, a, b) {
  const out = [pointAt(pts, a).p]; let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    acc += pts[i].distanceTo(pts[i - 1]);
    if (acc > a && acc < b) out.push(pts[i].clone());
  }
  out.push(pointAt(pts, b).p);
  return out;
}

export default {
  id: 'neuron',
  unit: 1e-6,
  fov: 38,
  bg: 0x040a16,
  bloom: [0.62, 0.5, 0.42],
  build(ctx) {
    const group = new THREE.Group();
    const rng = mulberry32(5);
    const soma0 = new V3(-60, -HERO_DEPTH, 560);
    const m = pyramidal(HERO_SEED, { soma: soma0, piaY: 0, axonLen: BLOCK.CTX + BLOCK.WM + 200 + soma0.y });
    const sh = (p) => p.clone().sub(soma0);

    // Dendritler
    const dGeos = [], spines = [];
    for (const br of m.dend) {
      const pts = br.pts.map(sh);
      if (pts.length < 2) continue;
      const fine = resample(pts, 2.5);
      dGeos.push(tube(fine, (u) => br.r0 + (br.r1 - br.r0) * u, 8, br.s0));
      // Dikenler
      let acc = 0;
      for (let i = 1; i < fine.length; i++) {
        const d = fine[i].distanceTo(fine[i - 1]); acc += d;
        if (br.kind === 'apical' && br.s0 + acc < 60) continue;
        const rate = br.kind === 'apical' ? 0.35 : 0.9;
        if (rng() > rate * d / 1.6) continue;
        const t = fine[i].clone().sub(fine[i - 1]).normalize();
        const u = randomUnit(rng), n = new V3(u[0], u[1], u[2]);
        n.sub(t.clone().multiplyScalar(n.dot(t))).normalize();
        const r = br.r0 + (br.r1 - br.r0) * (acc / (fine.length * 2.5));
        spines.push({ p: fine[i].clone().addScaledVector(n, r + 0.65), s: 0.32 + 0.22 * rng() });
      }
    }
    const dendMat = tissueMat({ color: 0x3497b8, emissive: 0x031820, rim: 0x8feeff, rimStr: 0.6, spec: 0.35, arc: true, pulseColor: 0x9ff6ff });
    dendMat.uniforms.uFadeY.value.set(260, 420);
    dendMat.transparent = true;
    const dend = new THREE.Mesh(mergeGeometries(dGeos), dendMat);
    group.add(dend);
    const NS = Math.min(spines.length, 7000);
    const spineMat = tissueMat({ color: 0x4aa8c4, rim: 0x9ff6ff, rimStr: 0.35 });
    spineMat.uniforms.uFadeY.value.set(260, 420); spineMat.transparent = true;
    const spineMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), spineMat, NS);
    const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), scl = new V3();
    for (let i = 0; i < NS; i++) {
      const sp = spines[Math.floor((i * spines.length) / NS)];
      mtx.compose(sp.p, q, scl.setScalar(sp.s));
      spineMesh.setMatrixAt(i, mtx);
      spineMesh.setColorAt(i, new THREE.Color(1, 1, 1));
    }
    group.add(spineMesh);

    // Gövde (soma): damla biçimi
    const prof = [[0.01, -12.5], [2.2, -11.6], [6.5, -8.5], [9.2, -3.8], [9.4, 1.0], [7.6, 6.2], [4.6, 10.4], [2.8, 13.5], [2.6, 15]].map(([r, y]) => new THREE.Vector2(r, y));
    const somaGeo = new THREE.LatheGeometry(prof, 48);
    const somaMat = tissueMat({ color: 0x2a86a6, rim: 0x9ff6ff, rimStr: 0.6, opacity: 0.28, rimAlpha: 0.4, spec: 0.4, side: THREE.DoubleSide });
    const soma = new THREE.Mesh(somaGeo, somaMat);
    soma.renderOrder = 3;
    group.add(soma);
    const nucMat = tissueMat({ color: 0x7a5cff, emissive: 0x1a1040, rim: 0xc9a2ff, rimStr: 0.8, opacity: 0.75, rimAlpha: 0.2 });
    const nuc = new THREE.Mesh(new THREE.SphereGeometry(5.2, 32, 24), nucMat);
    nuc.position.set(0, -1, 0);
    group.add(nuc);
    const nucleolus = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 12), tissueMat({ color: 0xffffff, emissive: 0x9f86ff }));
    nucleolus.position.set(1.4, 0.2, 1.8);
    group.add(nucleolus);
    const mitoMat = tissueMat({ color: 0xffa14a, emissive: 0x3a1a00, rim: 0xffd29a, rimStr: 0.5 });
    for (let k = 0; k < 9; k++) {
      const mi = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.6 + rng(), 4, 10), mitoMat);
      const u = randomUnit(rng);
      mi.position.set(u[0] * 7.2, -2 + u[1] * 6.5, u[2] * 7.2);
      mi.lookAt(mi.position.clone().multiplyScalar(2)); mi.rotateX(Math.PI / 2 + rng());
      group.add(mi);
    }

    // Akson: AIS + miyelinli bölmeler + Ranvier düğümleri
    const axFull = cutByArc(m.axon.main.map(sh), AX_LEN + 10);
    const ax = resample(axFull, 1.5);
    const axMat = tissueMat({ color: 0xd99a52, emissive: 0x120a02, rim: 0xffe3b0, rimStr: 0.4, arc: true, pulseColor: 0xbff8ff });
    const axCore = new THREE.Mesh(tube(ax, (u, s) => (s < AIS ? 1.0 - 0.45 * (s / AIS) : 0.55), 10, 0), axMat);
    group.add(axCore);
    const myelinMat = tissueMat({ color: 0xaab8d8, rim: 0xbfd6ff, rimStr: 0.35, spec: 0.5, opacity: 0.8, rimAlpha: 0.1, wrap: 0.5 });
    const myelinGroup = new THREE.Group();
    const nodes = [];
    let s = AIS + 2;
    const internodes = [];
    while (s + INTER < AX_LEN) {
      const seg = slice(ax, s, s + INTER);
      const g = tube(resample(seg, 1.2), (u) => 0.62 + 0.78 * Math.min(1, Math.sin(Math.PI * u) * 4.5), 16);
      const mesh = new THREE.Mesh(g, myelinMat);
      myelinGroup.add(mesh);
      internodes.push([s, s + INTER]);
      s += INTER;
      nodes.push(s + NODE / 2);
      s += NODE;
    }
    group.add(myelinGroup);
    const nodeMats = [];
    const nodeMeshes = nodes.map((ns) => {
      const { p, t } = pointAt(ax, ns);
      const mat = tissueMat({ color: 0x2fdcff, emissive: 0x0a3340, rim: 0x9ff6ff, rimStr: 1.0, opacity: 0.85, rimAlpha: 0.2 });
      nodeMats.push(mat);
      const tor = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.32, 10, 28), mat);
      tor.position.copy(p);
      tor.quaternion.setFromUnitVectors(new V3(0, 0, 1), t);
      group.add(tor);
      return { s: ns, p, t, mesh: tor, mat };
    });
    // Yan dallar (akson gösterilen kısımda başlıyorsa)
    for (const br of m.axon.coll) {
      if (br.s0 > AX_LEN - 20) continue;
      const pts = br.pts.map(sh);
      if (pts.length > 2) group.add(new THREE.Mesh(tube(resample(pts, 3), () => 0.3, 6, br.s0), axMat));
    }

    // Arka plan: başka nöronların silik dalları + toz
    {
      const segs = [];
      for (let k = 0; k < 70; k++) {
        const p = new V3((rng() - 0.5) * 700, (rng() - 0.5) * 700, -150 - rng() * 400);
        const w = walk(rng, p, new V3(rng() - 0.5, rng() - 0.5, rng() - 0.5), 80 + 160 * rng(), 5, 0.25);
        for (let i = 0; i < w.length - 1; i++) segs.push(w[i], w[i + 1]);
      }
      group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(segs), lineMat({ color: 0x31508a, opacity: 0.45 })));
      const n = 2500, pos = new Float32Array(3 * n);
      for (let i = 0; i < n; i++) pos.set([(rng() - 0.5) * 1400, (rng() - 0.5) * 1100, (rng() - 0.5) * 1100], 3 * i);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      group.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0x4a5f9a, size: 1.4, sizeAttenuation: false, transparent: true, opacity: 0.5, depthWrite: false })));
    }

    // Sinaptik girdi kıvılcımları
    const gm = glowMat({ gain: 1 }); ctx.registerGlow(gm);
    const NSP = 90, sparks = glowPoints(NSP, gm);
    const spk = Array.from({ length: NSP }, () => ({ age: 9, i: 0 }));
    group.add(sparks);

    // Etiketler
    const trunk = m.dend.find((b) => b.kind === 'apical').pts.map(sh);
    const basalTip = m.dend.filter((b) => b.kind === 'basal').map((b) => b.pts.map(sh)).sort((a, b) => b[b.length - 1].x - a[a.length - 1].x)[0];
    const labels = [
      { key: 'soma', pos: new V3(9.5, 4, 0) },
      { key: 'nucleus', pos: new V3(-5, -1, 3), show: () => state.labels },
      { key: 'apical', pos: pointAt(trunk, 150).p },
      { key: 'basal', pos: basalTip[Math.floor(basalTip.length * 0.7)] },
      { key: 'ais', pos: pointAt(ax, 22).p.add(new V3(1.2, 0, 0)) },
      { key: 'myelin', pos: pointAt(ax, internodes[0][0] + 40).p.add(new V3(1.6, 0, 0)) },
    ];
    for (const l of labels) if (!l.show) l.show = () => state.labels;
    const diveNode = nodeMeshes[0];

    const state = { myelin: true, ap: true, spines: true, labels: true };
    const PERIOD = 6.5;
    let cyc = 0.5;
    const nodeTimes = () => {
      const t0 = 2.1 + 0.28;
      return nodeMeshes.map((_, k) => t0 + k * 0.42);
    };
    const NT = nodeTimes();
    return {
      group,
      home: { pos: new V3(190, 40, 330), target: new V3(0, -62, 0) },
      minD: 12, maxD: 1400,
      enter: diveNode.p.clone(),
      hotspots: [{ kind: 'dive', key: 'dive', pos: diveNode.p.clone().add(new V3(0, 0, 0)) }],
      labels,
      showLabels: () => state.labels,
      chips: [
        { key: 'myelin', get: () => state.myelin, set: (v) => { state.myelin = v; myelinGroup.visible = v; } },
        { key: 'ap', get: () => state.ap, set: (v) => { state.ap = v; } },
        { key: 'spines', get: () => state.spines, set: (v) => { state.spines = v; spineMesh.visible = v; } },
        { key: 'labels', get: () => state.labels, set: (v) => { state.labels = v; } },
      ],
      update(dt) {
        if (!state.ap) {
          axMat.uniforms.uPulse.value.z = 0; dendMat.uniforms.uPulse.value.z = 0;
          for (const n of nodeMeshes) n.mat.uniforms.uEmis.value.setRGB(0.04, 0.2, 0.25);
          return;
        }
        cyc += dt; if (cyc > PERIOD) cyc -= PERIOD;
        const t = cyc;
        // girdiler
        const a = sparks.geometry.attributes;
        if (t < 1.8) {
          const want = dt * 70;
          for (let c = 0; c < want; c++) {
            const k = spk.findIndex((x) => x.age > 0.5);
            if (k < 0) break;
            spk[k].age = 0; spk[k].i = Math.floor(rng() * NS);
          }
        }
        for (let k = 0; k < NSP; k++) {
          const x = spk[k]; x.age += dt;
          const e = x.age < 0.5 ? Math.exp(-x.age * 7) : 0;
          if (e > 0) {
            spineMesh.getMatrixAt(x.i, mtx); const p = new V3().setFromMatrixPosition(mtx);
            a.position.setXYZ(k, p.x, p.y, p.z);
          }
          a.color.setXYZ(k, 0.5 * e, 1.0 * e, 0.9 * e); a.size.setX(k, e > 0 ? 4 + 4 * e : 0);
        }
        a.position.needsUpdate = a.color.needsUpdate = a.size.needsUpdate = true;
        // gövde depolarizasyonu
        const dep = t > 1.5 && t < 2.5 ? Math.sin(((t - 1.5) / 1.0) * Math.PI) : 0;
        somaMat.uniforms.uEmis.value.setRGB(0.02 + 0.3 * dep, 0.08 + 0.7 * dep, 0.12 + 0.8 * dep);
        // aksiyon potansiyeli cephesi
        let front = -1e4;
        if (t >= 2.1) {
          const u = t - 2.1;
          if (u < 0.28) front = (u / 0.28) * AIS;
          else {
            let k = 0;
            while (k < NT.length - 1 && t >= NT[k + 1]) k++;
            const dtk = t - NT[k];
            const jump = Math.min(1, dtk / 0.07);
            front = k === 0 && t < NT[0] ? AIS : (k === 0 ? AIS : nodeMeshes[k - 1].s) + jump * (nodeMeshes[k].s - (k === 0 ? AIS : nodeMeshes[k - 1].s));
            if (t > NT[NT.length - 1] + 0.5) front = -1e4;
          }
        }
        axMat.uniforms.uPulse.value.set(front, 5, 1.6, 0);
        const bap = t >= 2.15 && t < 4.5 ? (t - 2.15) * 140 : -1e4;
        dendMat.uniforms.uPulse.value.set(bap, 14, 0.5 * Math.exp(-Math.max(0, t - 2.15) * 0.9), 0);
        nodeMeshes.forEach((n, k) => {
          const e = t >= NT[k] ? Math.exp(-(t - NT[k]) * 3.2) : 0;
          n.mat.uniforms.uEmis.value.setRGB(0.04 + 0.6 * e, 0.2 + 1.6 * e, 0.25 + 1.8 * e);
        });
      },
    };
  },
};
