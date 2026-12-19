// Seviye 0 · Beyin (1 birim = 1 cm). Yıldız biçimli örtük yüzey + GPU'da girus/sulkus deseni.
import * as THREE from 'three';
import { NOISE, BUMP, SHADE, tissueMat, glowMat, glowPoints, lineMat, tube, weldNormals, mulberry32 } from '../util.js';

const V3 = THREE.Vector3;
// Yarıküre yerel koordinatları: x yanal (orta hattan dışa, ≥ 0), y yukarı, z öne
const HC = new V3(3.0, 0.6, -0.4);
const ELL = [
  { c: [3.1, 0.95, -0.4], r: [3.35, 4.55, 8.05] },          // ana gövde (yumurta biçimi)
  { c: [3.95, -1.95, 0.75], r: [2.3, 2.15, 4.25], a: 0.22 }, // şakak (temporal) lobu, önü aşağı eğik
];
const K_SMOOTH = 3.2;
const MEDIAL_X = 0.1;

function farHit(o, d, e) {
  let ox = o.x - e.c[0], oy = o.y - e.c[1], oz = o.z - e.c[2];
  let dx = d.x, dy = d.y, dz = d.z;
  if (e.a) {
    const ca = Math.cos(-e.a), sa = Math.sin(-e.a);
    [oy, oz] = [oy * ca - oz * sa, oy * sa + oz * ca];
    [dy, dz] = [dy * ca - dz * sa, dy * sa + dz * ca];
  }
  ox /= e.r[0]; oy /= e.r[1]; oz /= e.r[2]; dx /= e.r[0]; dy /= e.r[1]; dz /= e.r[2];
  const A = dx * dx + dy * dy + dz * dz, B = 2 * (ox * dx + oy * dy + oz * dz), C = ox * ox + oy * oy + oz * oz - 1;
  const disc = B * B - 4 * A * C;
  if (disc < 0) return -Infinity;
  return (-B + Math.sqrt(disc)) / (2 * A);
}
function radial(d) {
  const ts = ELL.map((e) => farHit(HC, d, e));
  const m = Math.max(...ts);
  let s = 0;
  for (const t of ts) if (t > -1e9) s += Math.exp(K_SMOOTH * (t - m));
  let r = m + Math.log(s) / K_SMOOTH;
  if (d.x < -1e-6) {
    const tm = (MEDIAL_X - HC.x) / d.x, k = 5, mn = Math.min(r, tm);
    r = mn - Math.log(Math.exp(-k * (r - mn)) + Math.exp(-k * (tm - mn))) / k;
  }
  return r;
}
// Yerel (sağ) koordinatta yüzey noktası
export function surfacePoint(target) {
  const d = target.clone().sub(HC).normalize();
  return deform(HC.clone().addScaledVector(d, radial(d)));
}

const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Kutuplara doğru daralma, ön tabanda (orbitofrontal) düzleşme, tepede hafif basıklık
function deform(v) {
  const w = 1 - 0.3 * sstep(-2.5, -8.6, v.z) - 0.14 * sstep(2.5, 8.2, v.z);
  v.x = MEDIAL_X + (v.x - MEDIAL_X) * w;
  if (v.z > 0.5 && v.y < -1.9) v.y = -1.9 + (v.y + 1.9) * (1 - 0.65 * sstep(0.5, 3.5, v.z) * sstep(4.6, 3.2, v.x));
  v.y -= 0.35 * sstep(-6, -8.6, v.z) * sstep(0, 4, v.y);
  return v;
}
function hemiGeo(seg, rings, mirror) {
  const g = new THREE.SphereGeometry(1, seg, rings);
  const p = g.attributes.position, d = new V3(), v = new V3();
  for (let i = 0; i < p.count; i++) {
    d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
    const r = radial(d);
    deform(v.copy(HC).addScaledVector(d, r));
    p.setXYZ(i, mirror ? -v.x : v.x, v.y, v.z);
  }
  if (mirror) {
    const idx = g.index.array;
    for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  }
  g.computeVertexNormals();
  weldNormals(g);
  return g;
}

// Beyincik: iki yanal elipsoit + vermis, aynı yıldız yöntemi
const CC_ = new V3(0, -3.9, -5.3);
const CELL = [
  { c: [2.5, -3.95, -5.4], r: [2.9, 1.9, 2.8] },
  { c: [-2.5, -3.95, -5.4], r: [2.9, 1.9, 2.8] },
  { c: [0, -3.7, -5.6], r: [1.5, 1.95, 2.6] },
];
function cerebGeo(seg, rings) {
  const g = new THREE.SphereGeometry(1, seg, rings);
  const p = g.attributes.position, d = new V3();
  for (let i = 0; i < p.count; i++) {
    d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
    const ts = CELL.map((e) => farHit(CC_, d, e)), m = Math.max(...ts);
    let s = 0; for (const t of ts) if (t > -1e9) s += Math.exp(3 * (t - m));
    const r = m + Math.log(s) / 3;
    p.setXYZ(i, CC_.x + d.x * r, CC_.y + d.y * r, CC_.z + d.z * r);
  }
  g.computeVertexNormals();
  weldNormals(g);
  return g;
}

// JS tarafı lob sınıflaması (gölgelendiricideki sınırların gürültüsüz hâli)
function lobeAt(p) {
  const xl = Math.abs(p.x), y = p.y, z = p.z;
  const ys = -1.3 + (3.6 - z) * 0.3;
  const zc = 1.6 - (y + 0.2) * 0.43;
  if (z < -4.6) return 'occipital';
  if (y < ys && z > -4.4 && xl > 0.6) return 'temporal';
  if (z > zc) return 'frontal';
  return 'parietal';
}

const BRAIN_H = /* glsl */ `
#ifdef IS_FRAG
float fwidthSafe(float x){ return fwidth(x); }
#else
float fwidthSafe(float x){ return 0.0; }
#endif
float Hf(vec3 p, out float crown, out float groove, out vec2 bnd){
#ifdef CEREB
  vec3 q = (p - vec3(0.0, -3.0, -3.7)) * vec3(0.55, 1.0, 1.0);
  float rho = length(q);
  float w = gnoise(p * 0.9 + 4.0);
  float ph = rho * 24.0 + w * 3.0;
  float aa = clamp(1.6 - fwidthSafe(ph) * 0.9, 0.0, 1.0);
  float c = 0.5 + 0.5 * cos(ph);
  crown = mix(0.75, smoothstep(0.0, 0.3, c), aa);
  groove = exp(-pow(p.x / 0.45, 2.0)) * 0.6;
  bnd = vec2(0.0);
  return crown * (1.0 - groove);
#else
  vec3 q = p * 0.5;
  vec3 w = vnoise(q * 0.6 + 11.3);
  vec3 qq = q + w * 0.85;
  float n = gnoise(qq) + 0.38 * gnoise(qq * 2.07 + 5.1);
  float g = abs(n);
  float h = 1.0 - pow(1.0 - min(g / 0.5, 1.0), 2.6);   // yuvarlak girus tepesi, dar V biçimli sulkus
  float xl = abs(p.x);
  bnd = vec2(0.22 * gnoise(p * 0.5 + 3.0), 0.18 * gnoise(p * 0.5 + 9.0));
  float zc = 1.6 - (p.y + 0.2) * 0.43 + bnd.x;
  float gc = exp(-pow((p.z - zc) / 0.2, 2.0)) * smoothstep(-0.6, 0.6, p.y) * smoothstep(0.6, 1.6, xl);
  float ys = -1.3 + (3.6 - p.z) * 0.3 + bnd.y;
  float gs = exp(-pow((p.y - ys) / 0.26, 2.0)) * smoothstep(-3.4, -2.6, p.z) * (1.0 - smoothstep(4.0, 4.8, p.z)) * smoothstep(2.6, 4.0, xl);
  crown = smoothstep(0.0, 0.09, g);
  groove = max(gc, gs);
  return h * (1.0 - 0.92 * groove) - 0.7 * gs - 0.35 * gc;
#endif
}
`;

const LOBE = /* glsl */ `
vec3 lobeCol(vec3 p, vec2 bnd){
#ifdef CEREB
  return vec3(1.0, 0.48, 0.56);
#else
  float xl = abs(p.x);
  float zc = 1.6 - (p.y + 0.2) * 0.43 + bnd.x;
  float ys = -1.3 + (3.6 - p.z) * 0.3 + bnd.y;
  vec3 fr = vec3(0.30, 0.60, 1.0), pa = vec3(0.34, 0.92, 0.6), te = vec3(1.0, 0.68, 0.26), oc = vec3(0.78, 0.6, 1.0);
  float tO = smoothstep(-4.45, -4.75, p.z);
  float tT = smoothstep(0.08, -0.08, p.y - ys) * smoothstep(-4.5, -4.2, p.z) * smoothstep(0.4, 0.8, xl);
  float tF = smoothstep(-0.08, 0.08, p.z - zc);
  vec3 c = mix(pa, fr, tF);
  c = mix(c, te, tT);
  c = mix(c, oc, tO);
  return c;
#endif
}
`;

function brainMat(U, cereb) {
  const m = new THREE.ShaderMaterial({
    uniforms: U,
    defines: cereb ? { CEREB: '' } : {},
    vertexShader: /* glsl */ `
      uniform float uDepth;
      varying vec3 vB; varying vec3 vN; varying vec3 vV;
      ${NOISE}
      ${BRAIN_H}
      void main(){
        vB = position;
        float cr, gr; vec2 bd;
        float h = Hf(position, cr, gr, bd);
        #ifdef CEREB
        float dep = uDepth * 0.35;
        #else
        float dep = uDepth;
        #endif
        vec3 p = position + normal * dep * (h - 1.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vV = -mv.xyz; vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      #define IS_FRAG
      uniform float uTime, uDepth, uLobes, uXray, uAct;
      uniform vec4 uSp[12]; uniform vec4 uHl;
      varying vec3 vB; varying vec3 vN; varying vec3 vV;
      ${NOISE}
      ${BUMP}
      ${SHADE}
      ${BRAIN_H}
      ${LOBE}
      void main(){
        float crown, groove; vec2 bnd;
        float h = Hf(vB, crown, groove, bnd);
        vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
        #ifdef CEREB
        N = bumpN(N, -vV, h * uDepth * 0.3);
        #else
        N = bumpN(N, -vV, h * uDepth * 1.15);
        #endif
        vec3 V = normalize(vV);
        float fr = pow(1.0 - max(dot(N, V), 0.0), 2.2);
        vec3 tissue = vec3(0.58, 0.43, 0.45);
        vec3 base = tissue;
        if (uLobes > 0.002) base = mix(tissue, lobeCol(vB, bnd) * 0.62, uLobes);
        float cav = mix(0.16, 1.0, crown) * mix(0.55, 1.0, smoothstep(0.0, 0.7, h));
        base *= cav;
        #ifndef CEREB
          if (uLobes < 0.998 && uXray < 0.998) {
            float v1 = abs(gnoise(vB * 0.34 + 17.0));
            float v2 = abs(gnoise(vB * 0.8 + 41.0)) + 0.5 * (0.5 + 0.5 * bnd.x / 0.22);
            float vessel = (1.0 - smoothstep(0.0, 0.028, v1)) + 0.55 * (1.0 - smoothstep(0.0, 0.02, v2));
            base = mix(base, vec3(0.42, 0.07, 0.1), clamp(vessel, 0.0, 1.0) * 0.55 * (1.0 - uLobes) * smoothstep(0.2, 0.7, h));
          }
        #endif
        vec3 col = shade(base, N, V, 0.32, 0.45);
        col += vec3(0.55, 0.42, 1.0) * fr * 0.22;
        // Etkinlik: genişleyen halkalar
        float act = 0.0;
        for (int i = 0; i < 12; i++) {
          vec4 s = uSp[i];
          float age = uTime - s.w;
          if (age < 0.0 || age > 2.6) continue;
          float d = length(vB - s.xyz);
          act += exp(-pow((d - age * 2.0) / 0.45, 2.0)) * exp(-age * 1.5) + 1.4 * exp(-d * d / 0.35) * exp(-age * 4.0);
        }
        act *= uAct * (0.35 + 0.65 * crown);
        col += act * vec3(0.32, 0.82, 1.0) * 0.85;
        // Dalış noktası halkası
        float hl = 0.0;
        #ifndef CEREB
          float dh = length(vB - uHl.xyz);
          hl = exp(-pow((dh - uHl.w * (0.75 + 0.25 * sin(uTime * 2.4))) / 0.1, 2.0)) * 0.9 + exp(-dh * dh / 0.18) * 0.75;
          hl *= step(0.0, vB.x * sign(uHl.x));
        #endif
        col += hl * vec3(0.4, 0.95, 1.0);
        float a = 1.0;
        if (uXray > 0.001) {
          vec3 xc = vec3(0.42, 0.52, 1.0) * (0.06 + fr * 1.05) + vec3(0.6, 0.5, 1.0) * (1.0 - cav) * 0.07 + act * vec3(0.32, 0.82, 1.0) * 0.55 + hl * vec3(0.4, 0.95, 1.0);
          col = mix(col, xc, uXray);
          a = mix(1.0, 0.03 + 0.42 * fr + hl * 0.5, uXray);
        }
        gl_FragColor = vec4(col, a);
      }`,
    transparent: true,
  });
  return m;
}

function bezier(p0, p1, p2, p3, n) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push(new V3()
      .addScaledVector(p0, u * u * u).addScaledVector(p1, 3 * u * u * t)
      .addScaledVector(p2, 3 * u * t * t).addScaledVector(p3, t * t * t));
  }
  return out;
}

export default {
  id: 'brain',
  unit: 0.01,
  fov: 38,
  bg: 0x040811,
  bloom: [0.5, 0.45, 0.62],
  build(ctx) {
    const group = new THREE.Group();
    const rng = mulberry32(2026);
    const U = {
      uTime: { value: 0 }, uDepth: { value: 0.34 }, uLobes: { value: 0 }, uXray: { value: 0 }, uAct: { value: 1 },
      uSp: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 0, -99)) },
      uHl: { value: new THREE.Vector4(0, 0, 0, 0.5) },
    };
    const mat = brainMat(U, false), cmat = brainMat(U, true);
    const gR = hemiGeo(300, 210, false), gL = hemiGeo(300, 210, true);
    const hemR = new THREE.Mesh(gR, mat), hemL = new THREE.Mesh(gL, mat);
    const cer = new THREE.Mesh(cerebGeo(200, 120), cmat);
    hemR.renderOrder = hemL.renderOrder = cer.renderOrder = 2;
    group.add(hemR, hemL, cer);

    // Beyin sapı
    const stemPath = new THREE.CatmullRomCurve3([new V3(0, -0.6, -0.9), new V3(0, -2.6, -1.3), new V3(0, -4.4, -1.7), new V3(0, -6.2, -2.2), new V3(0, -8.6, -2.6), new V3(0, -10.4, -2.7)]).getSpacedPoints(60);
    const stemGeo = tube(stemPath, (u) => {
      const pons = Math.exp(-(((u - 0.33) / 0.1) ** 2)) * 0.55;
      return 1.15 - 0.55 * u + pons;
    }, 28);
    const stemMat = tissueMat({ color: 0x7c6266, rim: 0x9d8cc0, rimStr: 0.18, spec: 0.2 });
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.renderOrder = 1;
    group.add(stem);

    // İç yapılar (yalnızca "içini göster" açıkken)
    const inner = new THREE.Group();
    inner.visible = false;
    group.add(inner);
    const ccPts = new THREE.CatmullRomCurve3([new V3(0, -0.2, 2.3), new V3(0, 0.6, 3.05), new V3(0, 1.45, 2.5), new V3(0, 1.85, 0.6), new V3(0, 1.8, -1.4), new V3(0, 1.45, -2.9), new V3(0, 0.75, -3.55)]).getSpacedPoints(70);
    const ccGeo = tube(ccPts, (u) => 0.28 + 0.12 * Math.exp(-(((u - 0.12) / 0.1) ** 2)) + 0.22 * Math.exp(-(((u - 0.95) / 0.1) ** 2)), 20);
    ccGeo.scale(3.2, 1, 1);
    const ccMat = tissueMat({ color: 0xdde6ff, emissive: 0x1a2450, rim: 0x9fd8ff, rimStr: 0.8, opacity: 0.55, rimAlpha: 0.4, spec: 0.4 });
    inner.add(new THREE.Mesh(ccGeo, ccMat));
    const thMat = tissueMat({ color: 0xffb070, emissive: 0x2a1404, rim: 0xffd2a0, rimStr: 0.7, opacity: 0.6, rimAlpha: 0.35 });
    for (const s of [-1, 1]) {
      const th = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), thMat);
      th.scale.set(0.75, 0.72, 1.45); th.position.set(0.8 * s, 0.15, -0.9);
      inner.add(th);
      const hp = new THREE.CatmullRomCurve3([new V3(2.45 * s, -2.45, 1.5), new V3(2.35 * s, -2.1, 0.0), new V3(2.05 * s, -1.4, -1.6), new V3(1.35 * s, -0.25, -2.6), new V3(0.6 * s, 0.9, -2.2)]).getSpacedPoints(50);
      const hip = new THREE.Mesh(tube(hp, (u) => 0.42 - 0.3 * u, 16), tissueMat({ color: 0xffd36e, emissive: 0x2a1e04, rim: 0xffe7a8, rimStr: 0.7, opacity: 0.62, rimAlpha: 0.3 }));
      inner.add(hip);
    }

    // DTI tarzı lif demetleri (renk: kırmızı sağ–sol, yeşil ön–arka, mavi yukarı–aşağı)
    const sample = (g, mirror, cond) => {
      const p = g.attributes.position, n = g.attributes.normal;
      for (let tries = 0; tries < 200; tries++) {
        const i = Math.floor(rng() * p.count);
        const v = new V3(p.getX(i), p.getY(i), p.getZ(i));
        if (!cond(v, mirror)) continue;
        return v.addScaledVector(new V3(n.getX(i), n.getY(i), n.getZ(i)), -0.55);
      }
      return null;
    };
    const fibers = [];
    const addFiber = (pts) => fibers.push(pts);
    for (const s of [-1, 1]) {
      const g = s > 0 ? gR : gL;
      for (let k = 0; k < 240; k++) {
        const T = sample(g, s < 0, (v) => Math.abs(v.x) > 0.8 && v.y > -2.4 && v.z > -7.5);
        if (!T) continue;
        const B = new V3(0.55 * s, -4.9, -1.95), C = new V3((1.55 + 0.25 * rng()) * s, -0.7 + 0.4 * rng(), -0.3 + 1.4 * (rng() - 0.5));
        addFiber(bezier(B, C.clone().add(new V3(0, -1.2, 0)), C.clone().lerp(T, 0.35), T, 16));
      }
      for (let k = 0; k < 80; k++) {
        const A = sample(g, s < 0, (v) => v.z > 2.4 && Math.abs(v.x) > 1.5 && v.y > -1), Bp = sample(g, s < 0, (v) => v.z < -2.8 && Math.abs(v.x) > 1.5 && v.y > -2.8);
        if (!A || !Bp) continue;
        const mid = new V3(3.1 * s, 1.0 + rng(), 0);
        addFiber(bezier(A, A.clone().lerp(mid, 0.7), Bp.clone().lerp(mid, 0.7), Bp, 16));
      }
    }
    for (let k = 0; k < 200; k++) {
      const A = sample(gL, true, (v) => v.y > 0.6 && v.z > -5.5 && v.z < 4);
      if (!A) continue;
      const Bp = new V3(-A.x, A.y, A.z);
      const z = A.z * 0.8;
      addFiber(bezier(A, new V3(-1.3, 1.85, z), new V3(1.3, 1.85, z), Bp, 18));
    }
    const segCount = fibers.reduce((a, f) => a + f.length - 1, 0);
    const fpos = new Float32Array(segCount * 6), fcol = new Float32Array(segCount * 6);
    let q = 0;
    for (const f of fibers) {
      for (let i = 0; i < f.length - 1; i++) {
        const a = f[i], b = f[i + 1];
        const d = new V3().subVectors(b, a).normalize();
        const r = Math.abs(d.x), gg = Math.abs(d.z), bb = Math.abs(d.y);
        const m = Math.max(r, gg, bb) || 1;
        for (const [p, w] of [[a, 1], [b, 1]]) {
          fpos.set([p.x, p.y, p.z], 3 * q);
          fcol.set([(r / m) * 0.5 * w, (gg / m) * 0.5 * w, (bb / m) * 0.62 * w], 3 * q);
          q++;
        }
      }
    }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
    fg.setAttribute('color', new THREE.BufferAttribute(fcol, 3));
    const fiberMat = lineMat({ vertexColors: true, opacity: 0.5 });
    inner.add(new THREE.LineSegments(fg, fiberMat));

    // Lifler boyunca ilerleyen sinyaller
    const pm = glowMat({ gain: 1 }); ctx.registerGlow(pm);
    const NP = 320, pulses = glowPoints(NP, pm);
    const pst = Array.from({ length: NP }, () => ({ f: Math.floor(rng() * fibers.length), u: rng(), v: 0.35 + 0.5 * rng() }));
    inner.add(pulses);

    // Dalış noktası (sağ yarıküre, merkez oluk yakını: motor/duyu korteksi)
    const hsLocal = surfacePoint(new V3(5.9, 2.7, 1.7));
    const hsN = hsLocal.clone().sub(HC).normalize();
    const enter = hsLocal.clone().addScaledVector(hsN, -0.05);
    U.uHl.value.set(enter.x, enter.y, enter.z, 0.55);

    // Vurgulama için kaba vekil ağlar
    const proxies = [
      Object.assign(new THREE.Mesh(hemiGeo(72, 48, false)), { name: 'hem' }),
      Object.assign(new THREE.Mesh(hemiGeo(72, 48, true)), { name: 'hem' }),
      Object.assign(new THREE.Mesh(cerebGeo(48, 32)), { name: 'cerebellum' }),
      Object.assign(new THREE.Mesh(tube(stemPath, () => 1.05, 12)), { name: 'brainstem' }),
    ];
    for (const p of proxies) { p.material.side = THREE.DoubleSide; p.updateMatrixWorld(true); }

    // Yüzey kıvılcımları için köşe havuzu
    const pickVert = () => {
      const g = rng() < 0.5 ? gR : gL, p = g.attributes.position;
      const i = Math.floor(rng() * p.count);
      return new V3(p.getX(i), p.getY(i), p.getZ(i));
    };
    let spHead = 0, spTimer = 0;

    const state = { lobes: false, xray: false, act: true };
    const inst = {
      group,
      home: { pos: new V3(23.5, 5.2, 11.5), target: new V3(0, -0.8, -0.9) },
      minD: 8, maxD: 70,
      enter, enterN: hsN,
      autoRotate: true,
      hotspots: [
        { kind: 'dive', key: 'dive', pos: enter.clone().addScaledVector(hsN, 0.15), normal: hsN },
        { kind: 'info', key: 'cc', pos: new V3(0, 2.25, -1.4), show: () => state.xray },
        { kind: 'info', key: 'th', pos: new V3(0.85, 0.2, -0.9), show: () => state.xray },
        { kind: 'info', key: 'hip', pos: new V3(2.5, -2.35, 0.9), show: () => state.xray },
        { kind: 'info', key: 'bs', pos: new V3(0, -6.2, -1.2), normal: new V3(0, 0, 1) },
        { kind: 'info', key: 'cb', pos: new V3(3.2, -4.4, -6.6), normal: new V3(0.4, -0.2, -0.9) },
      ],
      chips: [
        { key: 'lobes', get: () => state.lobes, set: (v) => { state.lobes = v; } },
        { key: 'xray', get: () => state.xray, set: (v) => { state.xray = v; } },
        { key: 'act', get: () => state.act, set: (v) => { state.act = v; } },
        { key: 'rotate', get: () => ctx.getAutoRotate(), set: (v) => ctx.setAutoRotate(v) },
      ],
      hover(ray) {
        const hit = ray.intersectObjects(proxies, false)[0];
        if (!hit) return null;
        const k = hit.object.name === 'hem' ? lobeAt(hit.point) : hit.object.name;
        const t = ctx.T().lv.brain.lobes[k];
        return t ? { title: t[0], body: t[1] } : null;
      },
      update(dt, time) {
        U.uTime.value = time;
        const ease = Math.min(1, dt * 4);
        U.uLobes.value += ((state.lobes ? 1 : 0) - U.uLobes.value) * ease;
        U.uXray.value += ((state.xray ? 1 : 0) - U.uXray.value) * ease;
        U.uAct.value += ((state.act ? 1 : 0) - U.uAct.value) * ease;
        const xr = U.uXray.value;
        const xray = xr > 0.02;
        mat.depthWrite = cmat.depthWrite = !xray;
        stemMat.uniforms.uOpacity.value = 1 - 0.9 * xr;
        stemMat.uniforms.uRimAlpha.value = 0.45 * xr;
        stemMat.transparent = true; stemMat.depthWrite = !xray;
        inner.visible = xray;
        fiberMat.opacity = 0.5 * xr;
        ccMat.uniforms.uOpacity.value = 0.55 * xr;
        // kıvılcımlar
        if (state.act) {
          spTimer -= dt;
          if (spTimer <= 0) {
            spTimer = 0.16 + 0.22 * rng();
            const v = pickVert();
            U.uSp.value[spHead].set(v.x, v.y, v.z, time);
            spHead = (spHead + 1) % 12;
          }
        }
        // lif darbeleri
        if (xray) {
          const pa = pulses.geometry.attributes;
          for (let i = 0; i < NP; i++) {
            const s = pst[i];
            s.u += dt * s.v;
            if (s.u >= 1) { s.u = 0; s.f = Math.floor(rng() * fibers.length); s.v = 0.35 + 0.5 * rng(); }
            const f = fibers[s.f], x = s.u * (f.length - 1), j = Math.floor(x), fr = x - j;
            const a = f[j], b = f[Math.min(j + 1, f.length - 1)];
            pa.position.setXYZ(i, a.x + (b.x - a.x) * fr, a.y + (b.y - a.y) * fr, a.z + (b.z - a.z) * fr);
            const e = Math.sin(Math.PI * s.u) * xr * U.uAct.value;
            pa.color.setXYZ(i, 0.55 * e, 0.85 * e, 1.0 * e);
            pa.size.setX(i, 0.22 + 0.12 * e);
          }
          pa.position.needsUpdate = pa.color.needsUpdate = pa.size.needsUpdate = true;
        }
      },
    };
    return inst;
  },
};
