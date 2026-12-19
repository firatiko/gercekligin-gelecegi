// Seviye 5 · Tubulin dimeri (1 birim = 1 nm). 8 triptofan için laboratuvarla aynı modelin tam hesabı.
import * as THREE from 'three';
import * as P from '../../physics.js';
import { tissueMat, glowMat, glowPoints, lineMat, blobGeo, mulberry32 } from '../util.js';

const V3 = THREE.Vector3;
// İndol halkası (Å): altıgen + beşgen; P1 = N1, P3 = C3 (yan zincir buradan)
const HEX = Array.from({ length: 6 }, (_, k) => [1.4 * Math.cos(((30 + 60 * k) * Math.PI) / 180), 1.4 * Math.sin(((30 + 60 * k) * Math.PI) / 180)]);
const PYR = [[2.544, 1.133], [3.367, 0], [2.544, -1.133]];
const ATOMS = [...HEX, ...PYR];
const CX = ATOMS.reduce((a, p) => a + p[0], 0) / ATOMS.length;
const BONDS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 7], [7, 8], [8, 5]];

export default {
  id: 'dimer',
  unit: 1e-9,
  fov: 36,
  bg: 0x05040f,
  bloom: [0.8, 0.5, 0.45],
  build(ctx) {
    const group = new THREE.Group();
    // fiziksel x (dış yüz) → kameraya, fiziksel z (eksen, + uç) → sağa: (1,0,1) ekseni etrafında 180°
    group.quaternion.setFromAxisAngle(new V3(1, 0, 1).normalize(), Math.PI);
    const rng = mulberry32(3);
    const s = P.buildStructure({ size: 'dimer', orient: 'native', templates: P.TEMPLATES });
    const sol = P.solve(s, 0, 7);
    const { D } = P.buildCoupling(s);
    const n = s.n;
    // Merkezleme: dimer merkezi z = 4 − zc (buildStructure'ın ortalama kaydırmasıyla)
    let zmin = Infinity, zmax = -Infinity;
    for (let i = 0; i < n; i++) { const mt = s.meta[i]; const z = mt.mono * P.MONO_NM + P.TEMPLATES[mt.mono][mt.site].dz; zmin = Math.min(zmin, z); zmax = Math.max(zmax, z); }
    const c0 = new V3(P.R0_NM + 0.4, 0, 4 - (zmin + zmax) / 2);
    const pos = [], dip = [];
    for (let i = 0; i < n; i++) {
      pos.push(new V3(s.pos[3 * i], s.pos[3 * i + 1], s.pos[3 * i + 2]).sub(c0));
      dip.push(new V3(s.dip[3 * i], s.dip[3 * i + 1], s.dip[3 * i + 2]).normalize());
    }
    const cA = new V3(0, 0, -2), cB = new V3(0, 0, 2);

    // Protein yüzeyleri
    const mkSurf = (seed, col, rim) => tissueMat({ color: col, rim, rimStr: 0.85, opacity: 0.15, rimAlpha: 0.32, side: THREE.DoubleSide, spec: 0.35, depthWrite: false });
    const matA = mkSurf(1, 0x5b8fe6, 0xa9c8ff), matB = mkSurf(2, 0xe0788e, 0xffc3cf);
    const sA = new THREE.Mesh(blobGeo(5, 11, [[50, 0.1, 0.33], [240, 0.045, 0.16]]), matA);
    const sB = new THREE.Mesh(blobGeo(5, 23, [[50, 0.1, 0.33], [240, 0.045, 0.16]]), matB);
    for (const [m, c] of [[sA, cA], [sB, cB]]) { m.scale.set(2.2, 2.45, 1.78); m.position.copy(c); m.renderOrder = 5; group.add(m); }

    // İndol halkaları
    const bondPts = [], atomList = [];
    const frames = pos.map((p, i) => {
      const d = dip[i];
      let r = p.clone().normalize(); if (Math.abs(r.dot(d)) > 0.95) r = new V3(0, 1, 0);
      const e2 = new V3().crossVectors(d, r).normalize();
      return { e1: d, e2 };
    });
    const at = (i, k) => {
      const [x, y] = k < 9 ? ATOMS[k] : [3.1, -2.45];
      const f = frames[i];
      return pos[i].clone().addScaledVector(f.e1, (x - CX) * 0.1).addScaledVector(f.e2, y * 0.1);
    };
    for (let i = 0; i < n; i++) {
      for (const [a, b] of BONDS) bondPts.push(at(i, a), at(i, b));
      bondPts.push(at(i, 8), at(i, 9));
      for (let k = 0; k < 10; k++) atomList.push({ p: at(i, k), kind: k === 6 ? 'N' : k === 9 ? 'CB' : 'C' });
    }
    const bondMat = lineMat({ color: 0xe6dcff, opacity: 0.85 });
    group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(bondPts), bondMat));
    const atomMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 10, 8), tissueMat({ color: 0xffffff, rimStr: 0.3, spec: 0.6 }), atomList.length);
    const mtx = new THREE.Matrix4();
    atomList.forEach((a, k) => {
      mtx.makeTranslation(a.p.x, a.p.y, a.p.z); atomMesh.setMatrixAt(k, mtx);
      atomMesh.setColorAt(k, new THREE.Color(a.kind === 'N' ? 0x6fa8ff : a.kind === 'CB' ? 0x8a93b0 : 0xd8ddf0));
    });
    group.add(atomMesh);

    // Dipol okları
    const dp = [];
    for (let i = 0; i < n; i++) {
      const a = pos[i].clone().addScaledVector(dip[i], -0.55), b = pos[i].clone().addScaledVector(dip[i], 0.55);
      dp.push(a, b);
      const side = frames[i].e2;
      dp.push(b, b.clone().addScaledVector(dip[i], -0.16).addScaledVector(side, 0.09), b, b.clone().addScaledVector(dip[i], -0.16).addScaledVector(side, -0.09));
    }
    const dipLines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(dp), lineMat({ color: 0xffb347, opacity: 0.95 }));
    dipLines.visible = false;
    group.add(dipLines);

    // Parıltı (|ψ|²)
    const gm = glowMat({ gain: 1, minPx: 2 }); ctx.registerGlow(gm);
    const glow = glowPoints(n, gm);
    pos.forEach((p, i) => glow.geometry.attributes.position.setXYZ(i, p.x, p.y, p.z));
    glow.geometry.attributes.position.needsUpdate = true;
    group.add(glow);
    // Tıklama vekilleri
    const proxies = pos.map((p, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6)); m.position.copy(p); m.userData.i = i; return m; });
    const proxyGroup = new THREE.Group(); proxyGroup.add(...proxies); proxyGroup.visible = false;
    group.add(proxyGroup);

    // GTP / GDP
    const nucMat = tissueMat({ color: 0xb8823a, emissive: 0x140900, rim: 0xffe3a8, rimStr: 0.35 });
    const nucleotide = (c) => {
      const g = new THREE.Group();
      for (let k = 0; k < 7; k++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(k < 3 ? 0.2 : 0.16, 12, 8), k < 3 ? nucMat : tissueMat({ color: 0x7f9bb0, rim: 0xffffff, rimStr: 0.25 }));
        m.position.set(0.0, Math.sin(k * 0.9) * 0.35, (k - 3) * 0.28);
        g.add(m);
      }
      g.position.copy(c);
      group.add(g);
      return g;
    };
    const gtpN = nucleotide(cA.clone().add(new V3(-0.6, 0.4, 1.75)));
    const gtpE = nucleotide(cB.clone().add(new V3(-0.4, 0.6, 1.9)));

    // C-uç kuyrukları (E-kancaları)
    const tails = [cA, cB].map((c, k) => {
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 18 }, () => new V3())), lineMat({ color: k ? 0xff9fb2 : 0x9fbfff, opacity: 0.8 }));
      group.add(line);
      return { line, base: c.clone().add(new V3(2.25, -0.6 + 1.2 * k, 0.4 - 0.8 * k)), ph: k * 2.1 };
    });

    // UV fotonu (dalgalı çizgi)
    const NPh = 80;
    const phLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: NPh }, () => new V3())), lineMat({ color: 0xc9a2ff, opacity: 0 }));
    group.add(phLine);
    // Yayılan foton parçacıkları
    const pm = glowMat({ gain: 1 }); ctx.registerGlow(pm);
    const NE = 60, emit = glowPoints(NE, pm);
    const em = Array.from({ length: NE }, () => ({ life: 0, p: new V3(), v: new V3() }));
    group.add(emit);

    // Fizik durumu
    const st = { site: null, s: -3.2, c: null, psi: { re: new Float64Array(n), im: new Float64Array(n) }, incoming: -1, auto: 2.0, done: false };
    const excite = (i) => { st.site = i; st.incoming = 0; st.c = null; st.s = -3.2; st.done = false; st.auto = -1; };
    const tps = () => (st.s < -3 ? 0 : 10 ** st.s);

    // Sabit gösterge değerleri
    let maxJ = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) maxJ = Math.max(maxJ, Math.abs(D[i * n + j]));
    const gmax = Math.max(...sol.gam), dark = [...sol.gam].filter((g) => g < 0.1).length;

    // Kart grafikleri
    let cv = null, chartTimer = 0;
    const prep = (c) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), W = c.clientWidth, H = c.clientHeight;
      if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
      const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      g.font = '11px Inter, system-ui, sans-serif';
      return { g, W, H };
    };
    let cv2 = null;
    const drawCharts = () => {
      if (!cv || !cv.isConnected) return;
      const l = ctx.T().lv.dimer;
      { // durumlar: x = enerji, çubuk = Γ/γ
        const { g, W, H } = prep(cv), top = 24, bot = H - 20;
        g.fillStyle = '#9fb0d8'; g.fillText(l.charts.states, 8, 14);
        const Es = [...sol.E], e0 = Math.min(...Es), e1 = Math.max(...Es), span = Math.max(1, e1 - e0), gm2 = Math.max(2, gmax);
        g.strokeStyle = 'rgba(140,165,230,.25)'; g.beginPath(); g.moveTo(8, bot); g.lineTo(W - 8, bot); g.stroke();
        g.setLineDash([3, 3]); const y1 = bot - (1 / gm2) * (bot - top); g.beginPath(); g.moveTo(8, y1); g.lineTo(W - 8, y1); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#6f7fa8'; g.fillText('1 γ', 10, y1 - 3);
        for (let j = 0; j < n; j++) {
          const x = 18 + ((sol.E[j] - e0) / span) * (W - 40), h = (sol.gam[j] / gm2) * (bot - top);
          g.fillStyle = sol.gam[j] > 1 ? '#c9a2ff' : sol.gam[j] < 0.1 ? '#4a5a8c' : '#8a99bf';
          g.fillRect(x - 4, bot - Math.max(1.5, h), 8, Math.max(1.5, h));
        }
        g.fillStyle = '#6f7fa8'; g.fillText(`${ctx.nf(e0, 0)}`, 8, H - 6);
        g.textAlign = 'right'; g.fillText(`${ctx.nf(e1, 0)} cm⁻¹`, W - 8, H - 6); g.textAlign = 'center'; g.fillText(l.charts.energy, W / 2, H - 6); g.textAlign = 'left';
      }
      if (cv2) { // popülasyonlar
        const { g, W, H } = prep(cv2), top = 24, bot = H - 20;
        g.fillStyle = '#9fb0d8'; g.fillText(l.charts.pop, 8, 14);
        g.textAlign = 'right'; g.fillStyle = '#35e8ff'; g.fillText(`${l.charts.t} = ${fmtT(tps())}`, W - 8, 14); g.textAlign = 'left';
        const bw = (W - 16) / n;
        g.strokeStyle = 'rgba(140,165,230,.25)'; g.beginPath(); g.moveTo(8, bot); g.lineTo(W - 8, bot); g.stroke();
        for (let i = 0; i < n; i++) {
          const p = st.psi.re[i] ** 2 + st.psi.im[i] ** 2;
          g.fillStyle = s.meta[i].mono ? '#e0788e' : '#5b8fe6';
          g.fillRect(8 + i * bw + 3, bot - p * (bot - top), bw - 6, p * (bot - top));
          g.fillStyle = st.site === i ? '#fff' : '#6f7fa8'; g.textAlign = 'center';
          g.fillText(`${s.meta[i].mono ? 'β' : 'α'}${s.meta[i].site + 1}`, 8 + i * bw + bw / 2, H - 6);
        }
        g.textAlign = 'left';
      }
    };
    const fmtT = (ps) => {
      if (!(ps > 0)) return '0 fs';
      if (ps < 1) return `${ctx.nf(ps * 1000, ps < 0.01 ? 1 : 0)} fs`;
      return `${ctx.nf(ps, ps < 10 ? 2 : 1)} ps`;
    };

    const labels = [
      { key: 'alpha', pos: cA.clone().add(new V3(1.6, 3.1, -0.6)) },
      { key: 'beta', pos: cB.clone().add(new V3(1.6, 3.1, 0.6)) },
      { key: 'gtpN', pos: gtpN.position.clone().add(new V3(0, -0.5, 0)) },
      { key: 'gtpE', pos: gtpE.position.clone().add(new V3(0, 0.4, 0.6)) },
      { key: 'tail', pos: new V3(), dyn: () => tails[1].base.clone().add(new V3(3.6, -0.6, 0.4)) },
    ];
    const state = { surface: true, dip: false, labels: true };
    for (const l of labels) l.show = () => state.labels;
    const tmpC = new THREE.Color();
    const ray0 = new THREE.Raycaster();

    return {
      group,
      trpPos: pos,
      home: { pos: new V3(19, -5, 4), target: new V3(0, -0.6, 0) },
      minD: 3, maxD: 200,
      hotspots: [{ kind: 'lab', key: 'lab', pos: new V3(1.5, -5.3, -1.2) }],
      labels,
      showLabels: () => state.labels,
      facts: () => {
        const l = ctx.T().lv.dimer.dyn;
        return [[l.maxJ, `${ctx.nf(maxJ, 1)} cm⁻¹`], [l.bright, `${ctx.nf(gmax, 2)} × γ`], [l.dark, `${dark} / ${n}`]];
      },
      cardExtra(el) { el.innerHTML = '<canvas></canvas><canvas></canvas>'; [cv, cv2] = el.querySelectorAll('canvas'); drawCharts(); },
      extraTop: true,
      chips: [
        { key: 'surface', get: () => state.surface, set: (v) => { state.surface = v; } },
        { key: 'dip', get: () => state.dip, set: (v) => { state.dip = v; dipLines.visible = v; } },
        { key: 'labels', get: () => state.labels, set: (v) => { state.labels = v; } },
        { key: 'replay', action: () => excite(st.site ?? 0) },
      ],
      hover(ray) {
        proxyGroup.visible = true; proxyGroup.updateMatrixWorld(true);
        const hit = ray.intersectObjects(proxies, false)[0];
        proxyGroup.visible = false;
        if (!hit) return null;
        const i = hit.object.userData.i, l = ctx.T().lv.dimer;
        return { title: l.trp(s.meta[i].mono, s.meta[i].site), body: l.trpTip, click: true };
      },
      click(ray) {
        proxyGroup.visible = true; proxyGroup.updateMatrixWorld(true);
        const hit = ray.intersectObjects(proxies, false)[0];
        proxyGroup.visible = false;
        if (hit) excite(hit.object.userData.i);
        return !!hit;
      },
      onShow() { st.auto = 1.6; st.site = null; st.c = null; st.psi.re.fill(0); st.psi.im.fill(0); },
      update(dt, time) {
        // yüzey saydamlığı
        const op = state.surface ? 0.15 : 0.0;
        for (const m of [matA, matB]) { m.uniforms.uOpacity.value += (op - m.uniforms.uOpacity.value) * Math.min(1, dt * 5); m.uniforms.uRimAlpha.value = state.surface ? 0.32 : 0.06; }
        // otomatik ilk uyarım
        if (st.auto > 0) { st.auto -= dt; if (st.auto <= 0) excite(0); }
        // gelen foton
        const pl = phLine.geometry.attributes.position;
        if (st.incoming >= 0) {
          st.incoming += dt / 0.75;
          const tgt = pos[st.site];
          const from = tgt.clone().add(new V3(16, 6, -4));
          const head = Math.min(1, st.incoming);
          for (let k = 0; k < NPh; k++) {
            const f = head - (1 - k / (NPh - 1)) * 0.35;
            const q = from.clone().lerp(tgt, Math.max(0, f));
            const perp = new V3(0, 1, 0).multiplyScalar(0.35 * Math.sin(f * 60) * (1 - Math.max(0, f) ** 6));
            pl.setXYZ(k, q.x + perp.x, q.y + perp.y, q.z + perp.z);
          }
          pl.needsUpdate = true;
          phLine.material.opacity = st.incoming < 1 ? 0.95 : Math.max(0, 1 - (st.incoming - 1) * 4);
          if (st.incoming >= 1 && !st.c) st.c = P.project(sol, P.initialState(s, 'local', { site: st.site }));
          if (st.incoming > 1.3) st.incoming = -1;
        } else phLine.material.opacity = 0;
        // zaman evrimi (log zaman: 1 fs → 10 ps, ≈ 7 s)
        if (st.c && !st.done) {
          st.s += dt * 0.6;
          if (st.s >= 1) { st.s = 1; st.done = true; }
          P.evolve(sol, st.c, tps(), st.psi);
        }
        const a = glow.geometry.attributes;
        for (let i = 0; i < n; i++) {
          const p = st.c ? st.psi.re[i] ** 2 + st.psi.im[i] ** 2 : 0;
          const e = Math.sqrt(p);
          tmpC.setRGB(0.12 + 0.75 * e, 0.1 + 0.95 * e, 0.3 + 1.2 * e);
          a.color.setXYZ(i, tmpC.r, tmpC.g, tmpC.b);
          a.size.setX(i, 0.6 + 2.6 * e);
          if (e > 0.25 && rng() < dt * e * 0.25) {
            const k = em.findIndex((x) => x.life <= 0);
            if (k >= 0) { em[k].life = 1; em[k].p.copy(pos[i]); const u = new V3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize(); em[k].v.copy(u).multiplyScalar(6 + 4 * rng()); }
          }
        }
        a.color.needsUpdate = a.size.needsUpdate = true;
        const ea = emit.geometry.attributes;
        for (let k = 0; k < NE; k++) {
          const x = em[k];
          if (x.life > 0) { x.life -= dt / 1.4; x.p.addScaledVector(x.v, dt); const e = Math.max(0, x.life); ea.position.setXYZ(k, x.p.x, x.p.y, x.p.z); ea.color.setXYZ(k, 0.45 * e, 0.28 * e, 0.9 * e); ea.size.setX(k, 0.35 + 0.3 * e); }
          else ea.size.setX(k, 0);
        }
        ea.position.needsUpdate = ea.color.needsUpdate = ea.size.needsUpdate = true;
        // kuyruklar
        for (const t of tails) {
          const tp = t.line.geometry.attributes.position;
          for (let k = 0; k < 18; k++) {
            const f = k / 17;
            tp.setXYZ(k, t.base.x + f * 3.6, t.base.y + Math.sin(time * 1.3 + t.ph + f * 5) * 0.5 * f, t.base.z + Math.cos(time * 1.1 + t.ph + f * 4) * 0.5 * f);
          }
          tp.needsUpdate = true;
        }
        for (const l of labels) if (l.dyn) l.pos.copy(l.dyn());
        chartTimer -= dt; if (chartTimer <= 0) { chartTimer = 0.1; drawCharts(); }
      },
    };
  },
};
