// Seviye 4 · Mikrotübül (1 birim = 1 nm). Kafes ve triptofan konumları laboratuvarın fizik modülünden.
import * as THREE from 'three';
import * as P from '../../physics.js';
import { tissueMat, glowMat, glowPoints, lineMat, blobGeo, mulberry32, randomUnit } from '../util.js';

const V3 = THREE.Vector3;
const RINGS = 14;
export const HERO = { pf: 6, dimer: 7 };

export function lattice(rings) {
  const s = P.buildStructure({ size: rings, orient: 'native', templates: P.TEMPLATES });
  const monos = new Map();
  for (let i = 0; i < s.n; i++) {
    const mt = s.meta[i];
    const k = `${mt.pf}-${mt.dimer}-${mt.mono}`;
    const m = monos.get(k) || { pf: mt.pf, dimer: mt.dimer, mono: mt.mono, z: 0, c: 0, trp: [] };
    m.z += s.pos[3 * i + 2]; m.c++; m.trp.push(i);
    monos.set(k, m);
  }
  // Monomer merkezi: z = pf·kayma + 8k + 4m + 2 (buildStructure ile aynı ortalama kaydırması)
  let zmin = Infinity, zmax = -Infinity;
  for (let i = 0; i < s.n; i++) { const mt = s.meta[i], T = P.TEMPLATES[mt.mono][mt.site]; const z = mt.pf * P.RISE_NM + mt.dimer * P.DIMER_NM + mt.mono * P.MONO_NM + T.dz; zmin = Math.min(zmin, z); zmax = Math.max(zmax, z); }
  const zc = (zmin + zmax) / 2;
  for (const m of monos.values()) {
    m.z = m.pf * P.RISE_NM + m.dimer * P.DIMER_NM + m.mono * P.MONO_NM + 2 - zc;
    const phi = (2 * Math.PI * m.pf) / P.N_PF;
    m.er = new V3(Math.cos(phi), Math.sin(phi), 0);
    m.et = new V3(-Math.sin(phi), Math.cos(phi), 0);
    m.center = new V3(m.er.x * (P.R0_NM + 0.4), m.er.y * (P.R0_NM + 0.4), m.z);
  }
  return { s, monos: [...monos.values()] };
}

export default {
  id: 'mt',
  unit: 1e-9,
  fov: 38,
  bg: 0x04060f,
  bloom: [0.7, 0.45, 0.55],
  build(ctx) {
    const group = new THREE.Group();
    group.rotation.y = Math.PI / 2; // fiziksel z (eksen) → ekranda yatay
    const rng = mulberry32(17);
    const { s, monos } = lattice(RINGS);
    const half = s.length / 2;

    const mat = tissueMat({ color: 0xffffff, rim: 0xbfd6ff, rimStr: 0.45, spec: 0.3, wrap: 0.4 });
    const geoA = blobGeo(3, 11, [[30, 0.12, 0.4], [120, 0.05, 0.2]]), geoB = blobGeo(3, 23, [[30, 0.12, 0.4], [120, 0.05, 0.2]]);
    const As = monos.filter((m) => m.mono === 0), Bs = monos.filter((m) => m.mono === 1);
    const meshA = new THREE.InstancedMesh(geoA, mat, As.length), meshB = new THREE.InstancedMesh(geoB, mat, Bs.length);
    const mtx = new THREE.Matrix4(), scl = new THREE.Matrix4().makeScale(2.35, 2.75, 2.05);
    const colA = new THREE.Color(0x4f7fd0), colB = new THREE.Color(0xc9677c);
    const heroIdx = { a: -1, b: -1 };
    const place = (mesh, list, col, key) => list.forEach((m, i) => {
      mtx.makeBasis(m.er, m.et, new V3(0, 0, 1)).multiply(scl).setPosition(m.center);
      mesh.setMatrixAt(i, mtx);
      mesh.setColorAt(i, col);
      if (m.pf === HERO.pf && m.dimer === HERO.dimer) heroIdx[key] = i;
    });
    place(meshA, As, colA, 'a'); place(meshB, Bs, colB, 'b');
    group.add(meshA, meshB);

    // Triptofanlar
    const gm = glowMat({ gain: 1, minPx: 1.5 }); ctx.registerGlow(gm);
    const trp = glowPoints(s.n, gm);
    {
      const a = trp.geometry.attributes;
      for (let i = 0; i < s.n; i++) a.position.setXYZ(i, s.pos[3 * i], s.pos[3 * i + 1], s.pos[3 * i + 2]);
      a.position.needsUpdate = true;
    }
    group.add(trp);
    const trpT = new Float32Array(s.n); // UV dalgasının ulaşma anı

    // Fotonlar
    const pm = glowMat({ gain: 1 }); ctx.registerGlow(pm);
    const NPH = 400, pho = glowPoints(NPH, pm);
    const ph = Array.from({ length: NPH }, () => ({ life: 0, p: new V3(), v: new V3() }));
    group.add(pho);
    // UV dalga cephesi
    const waveMat = new THREE.MeshBasicMaterial({ color: 0xb48cff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const wave = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), waveMat);
    group.add(wave);

    // Kinezin: pf 3 üzerinde yürür (8 nm adım)
    const kin = new THREE.Group();
    const kMat = tissueMat({ color: 0x7cf2b0, emissive: 0x0b3320, rim: 0xd8ffe9, rimStr: 0.7, spec: 0.4 });
    const hg = blobGeo(2, 41, [[18, 0.15, 0.45]]);
    const h1 = new THREE.Mesh(hg, kMat), h2 = new THREE.Mesh(hg, kMat);
    h1.scale.set(1.9, 1.8, 3.2); h2.scale.copy(h1.scale);
    const stalk = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(), new V3(), new V3()]), lineMat({ color: 0xbaf7d6, opacity: 0.9 }));
    const coil = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 40 }, () => new V3())), lineMat({ color: 0x9fe8c4, opacity: 0.55 }));
    kin.add(h1, h2, stalk, coil);
    group.add(kin);
    const KPF = 3, kphi = (2 * Math.PI * KPF) / P.N_PF;
    const ker = new V3(Math.cos(kphi), Math.sin(kphi), 0), ket = new V3(-Math.sin(kphi), Math.cos(kphi), 0);
    const kz0 = -half + 6;
    const kst = { z: kz0, phase: 0 };
    const headPos = (z, lift = 0) => new V3(ker.x * (12.5 + 2.0 + lift), ker.y * (12.5 + 2.0 + lift), z + KPF * P.RISE_NM);

    // Serbest dimerler (+ uç yakınında)
    const free = [];
    const fMatA = tissueMat({ color: 0x5b8fe6, rim: 0xbfd6ff, rimStr: 0.5 }), fMatB = tissueMat({ color: 0xe0788e, rim: 0xffd0da, rimStr: 0.5 });
    for (let k = 0; k < 6; k++) {
      const g = new THREE.Group();
      const a = new THREE.Mesh(geoA, fMatA), b = new THREE.Mesh(geoB, fMatB);
      a.scale.set(2.35, 2.75, 2.05); b.scale.copy(a.scale); a.position.z = -2.05; b.position.z = 2.05;
      g.add(a, b);
      const u = randomUnit(rng);
      g.position.set(u[0] * 24, u[1] * 24, half + 14 + rng() * 22);
      g.rotation.set(rng() * 6, rng() * 6, rng() * 6);
      g.userData = { base: g.position.clone(), ph: rng() * 6.28, rv: new V3(rng() - 0.5, rng() - 0.5, rng() - 0.5).multiplyScalar(0.25) };
      free.push(g); group.add(g);
    }

    const heroA = As[heroIdx.a], heroB = Bs[heroIdx.b];
    const heroC = heroA.center.clone().lerp(heroB.center, 0.5);
    const enter = heroC.clone().add(heroA.er.clone().multiplyScalar(2.2));

    const labels = [
      { key: 'minus', pos: new V3(-6, -15, -half - 3) },
      { key: 'plus', pos: new V3(-6, -15, half + 3) },
      { key: 'alpha', pos: (() => { const m = As.find((q) => q.pf === 5 && q.dimer === 2); return m.center.clone().addScaledVector(m.er, 2.6); })() },
      { key: 'beta', pos: (() => { const m = Bs.find((q) => q.pf === 5 && q.dimer === 3); return m.center.clone().addScaledVector(m.er, 2.6); })() },
      { key: 'kin', pos: new V3(), dyn: () => h1.position.clone().add(ker.clone().multiplyScalar(4)) },
      { key: 'free', pos: free[0].position, normal: null },
    ];
    const state = { trp: false, kin: true, labels: true, uvT: -1, op: 1 };
    for (const l of labels) l.show = () => state.labels;
    const zmin = -half - 2;
    const tmpC = new THREE.Color(), heroCol = new THREE.Color();

    return {
      group,
      home: { pos: new V3(-212, 62, -8), target: new V3(0, 2, 6) },
      minD: 10, maxD: 700,
      enter,
      hotspots: [{ kind: 'dive', key: 'dive', pos: enter.clone().add(heroA.er.clone().multiplyScalar(1.2)), normal: heroA.er.clone() }],
      labels,
      showLabels: () => state.labels,
      chips: [
        { key: 'trp', get: () => state.trp, set: (v) => { state.trp = v; } },
        { key: 'uv', action: () => { state.trp = true; state.uvT = 0; ctx.refreshChips?.(); } },
        { key: 'kin', get: () => state.kin, set: (v) => { state.kin = v; kin.visible = v; } },
        { key: 'labels', get: () => state.labels, set: (v) => { state.labels = v; } },
      ],
      update(dt, time) {
        // saydamlık geçişi
        state.op += ((state.trp ? 0.13 : 1) - state.op) * Math.min(1, dt * 4);
        mat.uniforms.uOpacity.value = state.op;
        mat.transparent = state.op < 0.99; mat.depthWrite = state.op > 0.99;
        mat.uniforms.uRimAlpha.value = (1 - state.op) * 0.25;
        // vurgulu dimer nabzı
        const pulse = 0.5 + 0.5 * Math.sin(time * 2.6);
        heroCol.copy(colA).lerp(new THREE.Color(0xffffff), 0.35 + 0.35 * pulse); meshA.setColorAt(heroIdx.a, heroCol);
        heroCol.copy(colB).lerp(new THREE.Color(0xffffff), 0.35 + 0.35 * pulse); meshB.setColorAt(heroIdx.b, heroCol);
        meshA.instanceColor.needsUpdate = meshB.instanceColor.needsUpdate = true;
        // UV flaşı (temsilî)
        const a = trp.geometry.attributes;
        const base = state.trp ? 0.22 : 0.0;
        let uvOn = state.uvT >= 0;
        if (uvOn) {
          state.uvT += dt;
          const front = zmin + state.uvT * 260;
          wave.position.set(0, 0, front); wave.material.opacity = state.uvT < 0.55 ? 0.35 * (1 - state.uvT / 0.55) : 0;
          if (state.uvT > 6) { state.uvT = -1; uvOn = false; }
        }
        for (let i = 0; i < s.n; i++) {
          let e = 0;
          if (uvOn) {
            const tz = (s.pos[3 * i + 2] - zmin) / 260;
            const age = state.uvT - tz;
            if (age > 0) e = Math.exp(-age / 1.1) * (0.75 + 0.25 * Math.sin(time * 9 + i * 1.7));
            trpT[i] = age;
          }
          const b = base + 1.6 * e;
          tmpC.setRGB(0.55 * b, 0.36 * b, 1.0 * b);
          a.color.setXYZ(i, tmpC.r, tmpC.g, tmpC.b);
          a.size.setX(i, state.trp || e > 0.01 ? 0.55 + 1.3 * e : 0);
          if (uvOn && e > 0.05 && rng() < e * dt * 1.2) {
            const k = ph.findIndex((x) => x.life <= 0);
            if (k >= 0) {
              const u = randomUnit(rng);
              ph[k].life = 1; ph[k].p.set(s.pos[3 * i], s.pos[3 * i + 1], s.pos[3 * i + 2]); ph[k].v.set(u[0], u[1], u[2]).multiplyScalar(38 + 20 * rng());
            }
          }
        }
        a.color.needsUpdate = a.size.needsUpdate = true;
        const pa = pho.geometry.attributes;
        for (let k = 0; k < NPH; k++) {
          const x = ph[k];
          if (x.life > 0) {
            x.life -= dt / 1.6; x.p.addScaledVector(x.v, dt);
            const e = Math.max(0, x.life);
            pa.position.setXYZ(k, x.p.x, x.p.y, x.p.z); pa.color.setXYZ(k, 0.45 * e, 0.28 * e, 0.85 * e); pa.size.setX(k, 0.9 + 0.6 * e);
          } else pa.size.setX(k, 0);
        }
        pa.position.needsUpdate = pa.color.needsUpdate = pa.size.needsUpdate = true;
        // kinezin yürüyüşü: arka baş öne savrulur (16 nm), yük 8 nm ilerler
        if (state.kin) {
          kst.phase += dt / 0.55;
          if (kst.phase >= 1) { kst.phase -= 1; kst.z += 8; if (kst.z > half - 6) kst.z = kz0; }
          const swing = Math.min(1, kst.phase / 0.35), lift = Math.sin(Math.PI * swing) * 3.5;
          const lead = headPos(kst.z + 4), trail = headPos(kst.z - 4 + 16 * swing, lift);
          h1.position.copy(lead); h2.position.copy(trail);
          h1.lookAt(lead.clone().add(new V3(0, 0, 1))); h2.lookAt(trail.clone().add(new V3(0, 0, 1)));
          const mid = lead.clone().lerp(trail, 0.5).addScaledVector(ker, 4.5);
          const top = mid.clone().addScaledVector(ker, 7);
          const sp = stalk.geometry.attributes.position;
          sp.setXYZ(0, lead.x, lead.y, lead.z); sp.setXYZ(1, mid.x, mid.y, mid.z); sp.setXYZ(2, trail.x, trail.y, trail.z); sp.needsUpdate = true;
          const cp = coil.geometry.attributes.position;
          for (let i = 0; i < 40; i++) {
            const f = i / 39, p = mid.clone().addScaledVector(ker, 4 + f * 34).addScaledVector(ket, Math.sin(f * 30) * 0.5);
            cp.setXYZ(i, p.x, p.y, p.z + Math.cos(f * 30) * 0.5);
          }
          cp.needsUpdate = true;
        }
        for (const g of free) {
          const u = g.userData;
          g.position.copy(u.base).add(new V3(Math.sin(time * 0.6 + u.ph) * 2.2, Math.cos(time * 0.5 + u.ph) * 2.2, Math.sin(time * 0.4 + u.ph * 2) * 2.2));
          g.rotation.x += u.rv.x * dt; g.rotation.y += u.rv.y * dt; g.rotation.z += u.rv.z * dt;
        }
        for (const l of labels) if (l.dyn) l.pos.copy(l.dyn());
      },
    };
  },
};
