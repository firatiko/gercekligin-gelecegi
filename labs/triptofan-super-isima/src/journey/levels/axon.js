// Seviye 3 · Akson içi, Ranvier düğümü çevresi (1 birim = 10 nm). Kesitli görünüm.
import * as THREE from 'three';
import { tissueMat, glowMat, glowPoints, lineMat, tube, surface, mulberry32 } from '../util.js';

const V3 = THREE.Vector3;
const R = 50;           // akson yarıçapı: 0,5 µm
const LEN = 200;        // yarım uzunluk: ±2 µm
const NODE = 50;        // düğüm yarı genişliği: ±0,5 µm
const CUT_C = 1.15, CUT_W = 1.2; // kesik kama: merkez açı ve yarı genişlik (rad)
const TH0 = CUT_C + CUT_W, TH1 = CUT_C - CUT_W + Math.PI * 2; // kalan yay

// Silindir yüzeyi (x ekseni boyunca), açı θ: (y, z) = r (cos θ, sin θ)
function shell(r, x0, x1, nu = 60, nv = 90) {
  return surface((u, v, p) => {
    const x = x0 + (x1 - x0) * u, th = TH0 + (TH1 - TH0) * v;
    p.set(x, r * Math.cos(th), r * Math.sin(th));
  }, nu, nv);
}

const MT_FRAG = /* glsl */ `
  uniform vec3 uA, uB; uniform float uLen, uGlow, uTime;
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main(){
    vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(vV);
    float L = vUv.x * uLen * 10.0;            // nm
    float fd = L / 8.0;                        // dimer sayacı
    float aa = clamp(1.5 - fwidth(fd) * 3.0, 0.0, 1.0);
    float ab = step(0.5, fract(fd));
    float pf = 0.5 + 0.5 * cos(vUv.y * 6.2831853 * 13.0);
    float aa2 = clamp(1.5 - fwidth(vUv.y * 13.0) * 3.0, 0.0, 1.0);
    vec3 base = mix(mix(uA, uB, 0.5), mix(uA, uB, ab), aa) * mix(1.0, 0.75 + 0.25 * pf, aa2);
    vec3 L1 = normalize(vec3(-0.45, 0.65, 0.62));
    float d = max(0.0, (dot(N, L1) + 0.4) / 1.4);
    float fr = pow(1.0 - max(dot(N, V), 0.0), 2.4);
    vec3 c = base * (0.1 + 0.62 * d) + vec3(0.6, 0.8, 1.0) * fr * 0.22;
    c += uGlow * vec3(0.25, 0.85, 1.0) * (0.6 + 0.4 * sin(uTime * 2.4));
    gl_FragColor = vec4(c, 1.0);
  }`;
function mtMat(glow = 0) {
  return new THREE.ShaderMaterial({
    uniforms: { uA: { value: new THREE.Color(0x3a66c0) }, uB: { value: new THREE.Color(0xb05a74) }, uLen: { value: 420 }, uGlow: { value: glow }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vV = -mv.xyz; vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: MT_FRAG,
  });
}

export default {
  id: 'axon',
  unit: 1e-8,
  fov: 40,
  bg: 0x050a18,
  bloom: [0.55, 0.45, 0.5],
  build(ctx) {
    const group = new THREE.Group();
    const rng = mulberry32(31);

    // Zar (çift katman) — düğümde parlayabilen
    const memMat = tissueMat({ color: 0x4f6fb8, rim: 0x9fd8ff, rimStr: 0.35, opacity: 0.1, rimAlpha: 0.14, side: THREE.DoubleSide, spec: 0.3 });
    const memGroup = new THREE.Group();
    memGroup.add(new THREE.Mesh(shell(R, -LEN, LEN, 80, 100), memMat));
    memGroup.add(new THREE.Mesh(shell(R - 0.6, -LEN, LEN, 80, 100), memMat));
    group.add(memGroup);
    // Kesik kenar çizgileri
    const edgePts = [];
    for (const th of [TH0, TH1]) for (const r of [R, R - 0.6]) edgePts.push(new V3(-LEN, r * Math.cos(th), r * Math.sin(th)), new V3(LEN, r * Math.cos(th), r * Math.sin(th)));
    memGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(edgePts), lineMat({ color: 0x9fd8ff, opacity: 0.6 })));

    // Miyelin: dış yüzey yarı saydam; lameller kesik yüzlerde çizgi olarak (elektron mikroskobu görünümü)
    const myGroup = new THREE.Group();
    const NL = 9, myR = (k) => R + 1.6 + k * 1.75, myX0 = (k) => NODE + 4 + k * 2.6;
    const myMat = tissueMat({ color: 0x8c9cc8, rim: 0xcfe0ff, rimStr: 0.3, opacity: 0.07, rimAlpha: 0.1, side: THREE.DoubleSide, spec: 0.5, wrap: 0.6 });
    myGroup.add(new THREE.Mesh(shell(myR(NL - 1), myX0(NL - 1), LEN, 40, 90), myMat));
    myGroup.add(new THREE.Mesh(shell(myR(NL - 1), -LEN, -myX0(NL - 1), 40, 90), myMat));
    const lam = [];
    const arc = (x, r) => { const pts = []; for (let i = 0; i <= 48; i++) { const th = TH0 + ((TH1 - TH0) * i) / 48; pts.push(new V3(x, r * Math.cos(th), r * Math.sin(th))); } return pts; };
    for (let k = 0; k < NL; k++) {
      const r = myR(k), x0 = myX0(k);
      for (const sg of [-1, 1]) {
        for (const th of [TH0, TH1]) lam.push(new V3(sg * x0, r * Math.cos(th), r * Math.sin(th)), new V3(sg * LEN, r * Math.cos(th), r * Math.sin(th)));
        for (const x of [sg * x0, sg * LEN]) { const a = arc(x, r); for (let i = 0; i < a.length - 1; i++) lam.push(a[i], a[i + 1]); }
      }
    }
    myGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lam), lineMat({ color: 0xb8c8f0, opacity: 0.38 })));
    group.add(myGroup);

    // Aktin halkaları (≈190 nm aralık) + spektrin
    const actPts = [], spPts = [];
    const ringArc = (x, r) => { const pts = []; for (let i = 0; i <= 64; i++) { const th = TH0 + ((TH1 - TH0) * i) / 64; pts.push(new V3(x, r * Math.cos(th), r * Math.sin(th))); } return pts; };
    for (let x = -LEN + 6; x <= LEN; x += 19) {
      const pts = ringArc(x, R - 2.2);
      for (let i = 0; i < pts.length - 1; i++) actPts.push(pts[i], pts[i + 1]);
      if (x + 19 <= LEN) for (let j = 0; j < 8; j++) {
        const th = TH0 + ((TH1 - TH0) * (j + 0.5)) / 8, r = R - 2.4;
        spPts.push(new V3(x, r * Math.cos(th), r * Math.sin(th)), new V3(x + 19, r * Math.cos(th + 0.06), r * Math.sin(th + 0.06)));
      }
    }
    const actin = new THREE.Group();
    actin.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(actPts), lineMat({ color: 0xffb347, opacity: 0.75 })));
    actin.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(spPts), lineMat({ color: 0xc58a4a, opacity: 0.25 })));
    group.add(actin);

    // Na⁺ kanalları (düğüm) ve K⁺ kanalları (paranod yanı)
    const chanMat = tissueMat({ color: 0xffe066, emissive: 0x332600, rim: 0xfff2b0, rimStr: 0.6 });
    const kMat = tissueMat({ color: 0x5fd0ff, emissive: 0x062030, rim: 0xbff0ff, rimStr: 0.6 });
    const NNA = 520, NK = 220;
    const na = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.7, 0.7, 1.8, 8), chanMat, NNA);
    const kc = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.6, 0.6, 1.6, 8), kMat, NK);
    const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new V3(1, 1, 1);
    const naPos = [];
    for (let i = 0; i < NNA; i++) {
      const x = (rng() - 0.5) * 2 * (NODE - 3), th = TH0 + (TH1 - TH0) * rng();
      const p = new V3(x, R * Math.cos(th), R * Math.sin(th));
      q.setFromUnitVectors(new V3(0, 1, 0), new V3(0, Math.cos(th), Math.sin(th)));
      mtx.compose(p, q, one); na.setMatrixAt(i, mtx); naPos.push([x, th]);
    }
    for (let i = 0; i < NK; i++) {
      const sgn = rng() < 0.5 ? -1 : 1, x = sgn * (NODE + 30 + rng() * 40), th = TH0 + (TH1 - TH0) * rng();
      q.setFromUnitVectors(new V3(0, 1, 0), new V3(0, Math.cos(th), Math.sin(th)));
      mtx.compose(new V3(x, R * Math.cos(th), R * Math.sin(th)), q, one); kc.setMatrixAt(i, mtx);
    }
    group.add(na, kc);

    // Mikrotübüller
    const mts = [];
    const tries = 400;
    for (let t = 0; t < tries && mts.length < 17; t++) {
      const r = Math.sqrt(rng()) * 40, th = rng() * Math.PI * 2;
      const y = r * Math.cos(th), z = r * Math.sin(th);
      if (mts.some((m) => Math.hypot(m.y - y, m.z - z) < 10)) continue;
      mts.push({ y, z, ph: rng() * 6.28, amp: 0.8 + rng() * 1.6 });
    }
    // dalış hedefi: kesik açıklığına en yakın ve merkeze yakın olan
    const cutDir = new V3(0, Math.cos(CUT_C), Math.sin(CUT_C));
    let heroIdx = 0, best = -1e9;
    mts.forEach((m, i) => { const sc = m.y * cutDir.y + m.z * cutDir.z - 0.05 * Math.hypot(m.y, m.z); if (sc > best && Math.hypot(m.y, m.z) < 30) { best = sc; heroIdx = i; } });
    const mtGroup = new THREE.Group();
    const mtMats = [];
    const mtPath = (m) => {
      const pts = [];
      for (let i = 0; i <= 84; i++) { const x = -LEN - 8 + ((2 * LEN + 16) * i) / 84; pts.push(new V3(x, m.y + m.amp * Math.sin(x / 70 + m.ph), m.z + m.amp * Math.cos(x / 90 + m.ph))); }
      return pts;
    };
    mts.forEach((m, i) => {
      m.path = mtPath(m);
      const mat = mtMat(i === heroIdx ? 0.35 : 0);
      mtMats.push(mat);
      mtGroup.add(new THREE.Mesh(tube(m.path, () => 1.25, 14), mat));
    });
    group.add(mtGroup);

    // Nörofilamentler (yan kollarıyla)
    const nfPts = [];
    for (let k = 0; k < 46; k++) {
      const r = Math.sqrt(rng()) * 44, th = rng() * Math.PI * 2, y0 = r * Math.cos(th), z0 = r * Math.sin(th), ph = rng() * 6.28;
      let prev = null;
      for (let x = -LEN; x <= LEN; x += 4) {
        const p = new V3(x, y0 + 1.8 * Math.sin(x / 23 + ph), z0 + 1.8 * Math.cos(x / 31 + ph));
        if (prev) nfPts.push(prev, p);
        if (Math.abs(x) % 12 < 4) { const a = rng() * 6.28; nfPts.push(p, p.clone().add(new V3(0, 2.2 * Math.cos(a), 2.2 * Math.sin(a)))); }
        prev = p;
      }
    }
    const nfs = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(nfPts), lineMat({ color: 0x6f8fc8, opacity: 0.32 }));
    group.add(nfs);

    // Mitokondri (kristalarıyla)
    const mito = new THREE.Group();
    const mitoMat = tissueMat({ color: 0xff8a4a, emissive: 0x2a0e00, rim: 0xffc79a, rimStr: 0.7, opacity: 0.38, rimAlpha: 0.3, side: THREE.DoubleSide });
    const cap = new THREE.Mesh(new THREE.CapsuleGeometry(10, 95, 10, 28), mitoMat);
    cap.rotation.z = Math.PI / 2;
    mito.add(cap);
    const crMat = new THREE.MeshBasicMaterial({ color: 0xff9a5c, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    for (let k = 0; k < 11; k++) {
      const c = new THREE.Mesh(new THREE.CircleGeometry(8.2, 24), crMat);
      c.position.x = -45 + k * 9; c.rotation.y = Math.PI / 2 + (rng() - 0.5) * 0.5; c.scale.set(1, 0.55 + 0.4 * rng(), 1);
      mito.add(c);
    }
    mito.position.set(-118, -22, -16);
    group.add(mito);

    // Motor proteinler: kinezin (+ uca, sağa) ve dinein (− uca, sola)
    const motors = [];
    const motorGroup = new THREE.Group();
    const vesMat = tissueMat({ color: 0xb98cff, emissive: 0x1a0d33, rim: 0xe2d0ff, rimStr: 0.9, opacity: 0.55, rimAlpha: 0.35 });
    const headMat = tissueMat({ color: 0x7cf2b0, emissive: 0x0b3320, rim: 0xd8ffe9, rimStr: 0.6 });
    const dynMat = tissueMat({ color: 0xffd166, emissive: 0x332200, rim: 0xfff0c0, rimStr: 0.6 });
    const stalkMat = lineMat({ color: 0xbaf7d6, opacity: 0.9 });
    const pick = mts.map((m, i) => i).filter((i) => i !== heroIdx).sort(() => rng() - 0.5);
    for (let k = 0; k < 8; k++) {
      const mi = pick[k % pick.length], dyn = k >= 6;
      const ang = rng() * Math.PI * 2;
      const ves = new THREE.Mesh(new THREE.SphereGeometry(dyn ? 3.2 : 3.6 + rng() * 1.6, 20, 14), vesMat);
      const h1 = new THREE.Mesh(new THREE.SphereGeometry(dyn ? 1.3 : 0.75, 12, 8), dyn ? dynMat : headMat);
      const h2 = h1.clone();
      const stalk = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(), new V3()]), stalkMat);
      motorGroup.add(ves, h1, h2, stalk);
      motors.push({ mi, ang, dyn, x: -LEN + rng() * 2 * LEN, phase: rng(), ves, h1, h2, stalk });
    }
    group.add(motorGroup);

    // İyonlar
    const im = glowMat({ gain: 1 }); ctx.registerGlow(im);
    const NI = 700, ions = glowPoints(NI, im);
    const ist = Array.from({ length: NI }, () => ({ life: 0 }));
    group.add(ions);

    const hero = mts[heroIdx];
    const heroTop = (x) => {
      const i = Math.round(((x + LEN + 8) / (2 * LEN + 16)) * 84);
      return hero.path[Math.max(0, Math.min(84, i))].clone().addScaledVector(cutDir, 1.6);
    };
    const enter = heroTop(30);

    const labels = [
      { key: 'mt', pos: mts[pick[0]].path[70].clone().add(new V3(0, 1.6, 0)) },
      { key: 'nf', pos: new V3(150, -36, 12) },
      { key: 'mito', pos: new V3(-118, -22 + 11, -16).add(new V3(30, 0, 0)) },
      { key: 'kin', pos: new V3(0, 0, 0), dyn: () => motors[0].ves.position },
      { key: 'dyn', pos: new V3(0, 0, 0), dyn: () => motors[6].ves.position },
      { key: 'na', pos: new V3(-20, R * Math.cos(TH1 - 0.3), R * Math.sin(TH1 - 0.3)) },
      { key: 'myelin', pos: new V3(150, (R + 16) * Math.cos(TH1), (R + 16) * Math.sin(TH1)) },
      { key: 'actin', pos: new V3(-170, (R - 2) * Math.cos(TH0 + 0.4), (R - 2) * Math.sin(TH0 + 0.4)) },
    ];
    const state = { membrane: true, myelin: true, motors: true, ions: true, labels: true };
    for (const l of labels) l.show = () => state.labels;

    const PERIOD = 5.5;
    let cyc = 1.0;
    const tmp = new V3();
    return {
      group,
      home: { pos: new V3(120, 175, 330), target: new V3(0, -6, 0) },
      minD: 8, maxD: 1100,
      enter,
      hotspots: [{ kind: 'dive', key: 'dive', pos: enter.clone(), normal: cutDir.clone() }],
      labels,
      showLabels: () => state.labels,
      chips: [
        { key: 'membrane', get: () => state.membrane, set: (v) => { state.membrane = v; memGroup.visible = v; } },
        { key: 'myelin', get: () => state.myelin, set: (v) => { state.myelin = v; myGroup.visible = v; } },
        { key: 'motors', get: () => state.motors, set: (v) => { state.motors = v; motorGroup.visible = v; } },
        { key: 'ions', get: () => state.ions, set: (v) => { state.ions = v; ions.visible = v; } },
        { key: 'labels', get: () => state.labels, set: (v) => { state.labels = v; } },
      ],
      update(dt, time) {
        for (const m of mtMats) m.uniforms.uTime.value = time;
        // motorlar: 8 nm adım = 0,8 birim; adım süresi 0,3 s (yavaşlatılmış görünüm)
        if (state.motors) for (const mo of motors) {
          const dir = mo.dyn ? -1 : 1;
          mo.phase += dt / 0.3;
          if (mo.phase >= 1) { mo.phase -= 1; mo.x += dir * 0.8; if (mo.x > LEN) mo.x = -LEN; if (mo.x < -LEN) mo.x = LEN; }
          const m = mts[mo.mi];
          const base = (x) => { const i = Math.round(((x + LEN + 8) / (2 * LEN + 16)) * 84); return m.path[Math.max(0, Math.min(84, i))]; };
          const out = new V3(0, Math.cos(mo.ang), Math.sin(mo.ang));
          const lead = mo.x + dir * 0.4, trailFrom = mo.x - dir * 1.2, trailTo = mo.x + dir * 2.0;
          const sw = mo.phase, lift = Math.sin(Math.PI * sw) * 1.2;
          mo.h1.position.copy(base(lead)).addScaledVector(out, 1.25 + 0.7);
          mo.h2.position.copy(base(trailFrom + (trailTo - trailFrom) * sw)).addScaledVector(out, 1.25 + 0.7 + lift);
          tmp.copy(base(mo.x)).addScaledVector(out, 1.25 + 8.5);
          mo.ves.position.copy(tmp).addScaledVector(out, mo.ves.geometry.parameters.radius);
          const sp = mo.stalk.geometry.attributes.position;
          const mid = mo.h1.position.clone().lerp(mo.h2.position, 0.5);
          sp.setXYZ(0, mid.x, mid.y, mid.z); sp.setXYZ(1, tmp.x, tmp.y, tmp.z); sp.needsUpdate = true;
        }
        // düğümde aksiyon potansiyeli: Na⁺ içeri, ardından K⁺ dışarı
        cyc += dt; if (cyc > PERIOD) cyc -= PERIOD;
        const tAP = cyc - 1.0;
        const flash = tAP > 0 ? Math.exp(-tAP * 2.5) : 0;
        memMat.uniforms.uEmis.value.setRGB(0.02 + 0.25 * flash, 0.05 + 0.5 * flash, 0.08 + 0.55 * flash);
        chanMat.uniforms.uEmis.value.setRGB(0.2 + 1.2 * flash, 0.15 + 0.9 * flash, 0.0);
        const a = ions.geometry.attributes;
        if (state.ions) {
          const spawn = (kind) => {
            const k = ist.findIndex((s) => s.life <= 0); if (k < 0) return;
            const s = ist[k];
            if (kind === 'na') {
              const [x, th] = naPos[Math.floor(rng() * NNA)];
              Object.assign(s, { kind, life: 1, x, th, r: R + 6 + rng() * 4, v: -(16 + rng() * 10) });
            } else {
              const sgn = rng() < 0.5 ? -1 : 1, th = TH0 + (TH1 - TH0) * rng();
              Object.assign(s, { kind, life: 1, x: sgn * (NODE - 3) * rng(), th, r: R - 4 - rng() * 3, v: 12 + rng() * 6 });
            }
          };
          if (tAP > 0 && tAP < 0.5) for (let c = 0; c < dt * 900; c++) spawn('na');
          if (tAP > 0.45 && tAP < 1.1) for (let c = 0; c < dt * 380; c++) spawn('k');
        }
        for (let k = 0; k < NI; k++) {
          const s = ist[k];
          if (s.life > 0) {
            s.life -= dt / 1.4; s.r += s.v * dt;
            if (s.kind === 'na' && s.r < R - 12) s.life = Math.min(s.life, 0.25);
            a.position.setXYZ(k, s.x, s.r * Math.cos(s.th), s.r * Math.sin(s.th));
            const e = Math.max(0, s.life);
            if (s.kind === 'na') a.color.setXYZ(k, 1.0 * e, 0.75 * e, 0.15 * e); else a.color.setXYZ(k, 0.2 * e, 0.75 * e, 1.0 * e);
            a.size.setX(k, 1.1 + 0.6 * e);
          } else a.size.setX(k, 0);
        }
        a.position.needsUpdate = a.color.needsUpdate = a.size.needsUpdate = true;
        // dinamik etiket konumları
        for (const l of labels) if (l.dyn) l.pos.copy(l.dyn()).add(new V3(0, 5, 0));
      },
    };
  },
};
