// Yolculuk modülü için ortak araçlar: GLSL gürültü/aydınlatma parçaları, malzemeler, konik tüp, yüzey üreticileri.
import * as THREE from 'three';
import { mulberry32, randomUnit } from '../physics.js';

export { mulberry32, randomUnit };

/* ---------------------------------------------------------------- GLSL parçaları */
// Tamsayı karması (PCG tarzı 3B karma; Jarzynski & Olano 2020 yaklaşımı) + gradyan gürültüsü.
export const NOISE = /* glsl */ `
uvec3 _pcg3(uvec3 v){
  v = v * 1664525u + 1013904223u;
  v.x += v.y*v.z; v.y += v.z*v.x; v.z += v.x*v.y;
  v ^= v >> 16u;
  v.x += v.y*v.z; v.y += v.z*v.x; v.z += v.x*v.y;
  return v;
}
vec3 _g(uint h){ return vec3(float(h & 1023u), float((h >> 10u) & 1023u), float((h >> 20u) & 1023u)) / 511.5 - 1.0; }
uvec3 _h(vec3 c){ return _pcg3(uvec3(ivec3(c) + 32768)); }
float gnoise(vec3 p){
  vec3 i = floor(p), f = p - i;
  vec3 u = f*f*f*(f*(f*6.0-15.0)+10.0);
  float a = dot(_g(_h(i).x), f);
  float b = dot(_g(_h(i+vec3(1,0,0)).x), f-vec3(1,0,0));
  float c = dot(_g(_h(i+vec3(0,1,0)).x), f-vec3(0,1,0));
  float d = dot(_g(_h(i+vec3(1,1,0)).x), f-vec3(1,1,0));
  float e = dot(_g(_h(i+vec3(0,0,1)).x), f-vec3(0,0,1));
  float g = dot(_g(_h(i+vec3(1,0,1)).x), f-vec3(1,0,1));
  float h = dot(_g(_h(i+vec3(0,1,1)).x), f-vec3(0,1,1));
  float k = dot(_g(_h(i+vec3(1,1,1)).x), f-vec3(1,1,1));
  return 1.4 * mix(mix(mix(a,b,u.x), mix(c,d,u.x), u.y), mix(mix(e,g,u.x), mix(h,k,u.x), u.y), u.z);
}
vec3 _d3(uvec3 h, vec3 f){ return vec3(dot(_g(h.x), f), dot(_g(h.y), f), dot(_g(h.z), f)); }
vec3 vnoise(vec3 p){
  vec3 i = floor(p), f = p - i;
  vec3 u = f*f*f*(f*(f*6.0-15.0)+10.0);
  vec3 a = _d3(_h(i), f);
  vec3 b = _d3(_h(i+vec3(1,0,0)), f-vec3(1,0,0));
  vec3 c = _d3(_h(i+vec3(0,1,0)), f-vec3(0,1,0));
  vec3 d = _d3(_h(i+vec3(1,1,0)), f-vec3(1,1,0));
  vec3 e = _d3(_h(i+vec3(0,0,1)), f-vec3(0,0,1));
  vec3 g = _d3(_h(i+vec3(1,0,1)), f-vec3(1,0,1));
  vec3 h = _d3(_h(i+vec3(0,1,1)), f-vec3(0,1,1));
  vec3 k = _d3(_h(i+vec3(1,1,1)), f-vec3(1,1,1));
  return 1.4 * mix(mix(mix(a,b,u.x), mix(c,d,u.x), u.y), mix(mix(e,g,u.x), mix(h,k,u.x), u.y), u.z);
}
`;

// Türev tabanlı tümsek eşleme (Mikkelsen yaklaşımı): yükseklik alanından piksel başına normal.
export const BUMP = /* glsl */ `
vec3 bumpN(vec3 N, vec3 vpos, float H){
  vec3 dpx = dFdx(vpos), dpy = dFdy(vpos);
  float dhx = dFdx(H), dhy = dFdy(H);
  vec3 r1 = cross(dpy, N), r2 = cross(N, dpx);
  float det = dot(dpx, r1);
  vec3 g = sign(det) * (dhx * r1 + dhy * r2);
  return normalize(abs(det) * N - g);
}
`;

// Görüş uzayında ışıklandırma (kamera ile dönen anahtar ışık → her açıdan okunur).
export const SHADE = /* glsl */ `
vec3 shade(vec3 base, vec3 N, vec3 V, float spec, float wrap){
  vec3 L1 = normalize(vec3(-0.45, 0.65, 0.62));
  vec3 L2 = normalize(vec3(0.75, -0.25, 0.35));
  float d1 = max(0.0, (dot(N, L1) + wrap) / (1.0 + wrap));
  float d2 = max(0.0, (dot(N, L2) + wrap) / (1.0 + wrap));
  vec3 H = normalize(L1 + V);
  float s = pow(max(dot(N, H), 0.0), 42.0) * spec;
  vec3 amb = mix(vec3(0.07, 0.08, 0.14), vec3(0.16, 0.18, 0.28), N.y * 0.5 + 0.5);
  return base * (amb + d1 * vec3(1.0, 0.96, 0.92) * 0.95 + d2 * vec3(0.42, 0.48, 0.9) * 0.35) + s * vec3(1.0);
}
`;

/* ---------------------------------------------------------------- malzemeler */
// Genel doku malzemesi: örnekleme (instancing), köşe rengi, kenar ışığı, yarı saydamlık, yay boyu boyunca darbe.
export function tissueMat(o = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(o.color ?? 0xffffff) },
      uRim: { value: new THREE.Color(o.rim ?? 0x8f6bff) },
      uEmis: { value: new THREE.Color(o.emissive ?? 0x000000) },
      uPulseCol: { value: new THREE.Color(o.pulseColor ?? 0x9ff6ff) },
      uOpacity: { value: o.opacity ?? 1 },
      uRimPow: { value: o.rimPow ?? 2.6 },
      uRimStr: { value: o.rimStr ?? 0.55 },
      uRimAlpha: { value: o.rimAlpha ?? 0 },
      uSpec: { value: o.spec ?? 0.25 },
      uWrap: { value: o.wrap ?? 0.35 },
      uPulse: { value: new THREE.Vector4(-1e4, 6, 0, 0) }, // x: konum (yay boyu), y: genişlik, z: şiddet
      uFadeY: { value: new THREE.Vector2(1e9, 1e9) },     // nesne y'si bu aralıkta saydamlaşır (ör. apikal dendrit ucu)
    },
    vertexShader: /* glsl */ `
      attribute float aS;
      varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying float vS; varying float vY;
      void main(){
        vec4 p = vec4(position, 1.0); vec3 n = normal;
        vCol = vec3(1.0);
        #ifdef USE_INSTANCING
          p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
        #endif
        #ifdef USE_INSTANCING_COLOR
          vCol = instanceColor;
        #endif
        #ifdef USE_COLOR
          vCol *= color;
        #endif
        #ifdef HAS_S
          vS = aS;
        #else
          vS = 0.0;
        #endif
        vY = p.y;
        vec4 mv = modelViewMatrix * p;
        vV = -mv.xyz; vN = normalize(normalMatrix * n);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uRim, uEmis, uPulseCol; uniform vec4 uPulse; uniform vec2 uFadeY;
      uniform float uOpacity, uRimPow, uRimStr, uRimAlpha, uSpec, uWrap;
      varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying float vS; varying float vY;
      ${SHADE}
      void main(){
        vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(vV);
        float fr = pow(1.0 - max(dot(N, V), 0.0), uRimPow);
        float pulse = uPulse.z * exp(-pow((vS - uPulse.x) / uPulse.y, 2.0));
        vec3 c = shade(uColor * vCol, N, V, uSpec, uWrap) + uRim * fr * uRimStr + uEmis + uPulseCol * pulse;
        float a = clamp(uOpacity + fr * uRimAlpha + pulse * 0.6, 0.0, 1.0);
        a *= 1.0 - smoothstep(uFadeY.x, uFadeY.y, vY);
        if (a < 0.003) discard;
        gl_FragColor = vec4(c, a);
      }`,
    transparent: o.transparent ?? (o.opacity ?? 1) < 1,
    depthWrite: o.depthWrite ?? (o.opacity ?? 1) >= 1,
    side: o.side ?? THREE.FrontSide,
    vertexColors: !!o.vertexColors,
    blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  if (o.arc) m.defines = { HAS_S: '' };
  return m;
}

// Parıltı noktaları (lab'daki ile aynı mantık): renk ve boyut köşe başına.
export function glowMat(o = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 300 }, uGain: { value: o.gain ?? 1 }, uMin: { value: o.minPx ?? 0 } },
    vertexShader: /* glsl */ `
      attribute float size; attribute vec3 color; varying vec3 vColor;
      uniform float uScale, uGain, uMin;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vColor = color * uGain;
        gl_PointSize = max(size * uScale / -mv.z, uMin * step(0.001, size)); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      void main(){ vec2 d = gl_PointCoord - 0.5; float r2 = dot(d, d) * 4.0; if (r2 > 1.0) discard;
        float a = exp(-r2 * 3.2) + 0.35 * exp(-r2 * 14.0); gl_FragColor = vec4(vColor * a, a); }`,
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
  });
}

export function glowPoints(n, mat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * n), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(3 * n), 3));
  g.setAttribute('size', new THREE.BufferAttribute(new Float32Array(n), 1));
  const p = new THREE.Points(g, mat);
  p.frustumCulled = false;
  return p;
}

export function lineMat(o = {}) {
  return new THREE.LineBasicMaterial({
    color: o.color ?? 0xffffff, vertexColors: !!o.vertexColors, transparent: true, opacity: o.opacity ?? 1,
    blending: o.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false,
  });
}

/* ---------------------------------------------------------------- geometri */
// Konik tüp: çoklu çizgi boyunca paralel taşıma çerçeveleri; yarıçap r(u) ile (u ∈ [0,1]).
// 'aS' özniteliği = başlangıçtan itibaren yay boyu (+ s0).
export function tube(pts, rFn, radial = 10, s0 = 0, caps = false) {
  const n = pts.length;
  const T = [], s = [0];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    T.push(new THREE.Vector3().subVectors(b, a).normalize());
    if (i) s.push(s[i - 1] + pts[i].distanceTo(pts[i - 1]));
  }
  const L = s[n - 1] || 1;
  let N0 = new THREE.Vector3(0, 1, 0);
  if (Math.abs(N0.dot(T[0])) > 0.9) N0.set(1, 0, 0);
  N0.sub(T[0].clone().multiplyScalar(N0.dot(T[0]))).normalize();
  const Ns = [N0], Bs = [new THREE.Vector3().crossVectors(T[0], N0)];
  for (let i = 1; i < n; i++) {
    const q = new THREE.Quaternion().setFromUnitVectors(T[i - 1], T[i]);
    const N = Ns[i - 1].clone().applyQuaternion(q);
    N.sub(T[i].clone().multiplyScalar(N.dot(T[i]))).normalize();
    Ns.push(N); Bs.push(new THREE.Vector3().crossVectors(T[i], N));
  }
  const R = radial + 1;
  const pos = new Float32Array(n * R * 3), nor = new Float32Array(n * R * 3), uv = new Float32Array(n * R * 2), as = new Float32Array(n * R);
  for (let i = 0; i < n; i++) {
    const r = rFn(s[i] / L, s[i]);
    for (let j = 0; j < R; j++) {
      const th = (j / radial) * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
      const nx = Ns[i].x * c + Bs[i].x * sn, ny = Ns[i].y * c + Bs[i].y * sn, nz = Ns[i].z * c + Bs[i].z * sn;
      const k = i * R + j;
      pos[3 * k] = pts[i].x + r * nx; pos[3 * k + 1] = pts[i].y + r * ny; pos[3 * k + 2] = pts[i].z + r * nz;
      nor[3 * k] = nx; nor[3 * k + 1] = ny; nor[3 * k + 2] = nz;
      uv[2 * k] = s[i] / L; uv[2 * k + 1] = j / radial;
      as[k] = s0 + s[i];
    }
  }
  const idx = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < radial; j++) {
    const a = i * R + j, b = a + R, c = a + 1, d = b + 1;
    idx.push(a, b, c, c, b, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('aS', new THREE.BufferAttribute(as, 1));
  g.setIndex(idx);
  g.userData.length = L;
  return g;
}

// Parametrik yüzey (u,v) → nokta; normaller hesaplanır.
export function surface(fn, nu, nv) {
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3), uv = new Float32Array((nu + 1) * (nv + 1) * 2);
  const p = new THREE.Vector3();
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    fn(i / nu, j / nv, p);
    const k = i * (nv + 1) + j;
    pos.set([p.x, p.y, p.z], 3 * k); uv.set([i / nu, j / nv], 2 * k);
  }
  const idx = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * (nv + 1) + j, b = a + nv + 1;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Aynı konumdaki köşelerin normallerini birleştir (küre dikişi/kutupları için).
export function weldNormals(g) {
  const p = g.attributes.position, n = g.attributes.normal, map = new Map();
  const key = (i) => `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`;
  for (let i = 0; i < p.count; i++) {
    const k = key(i), v = map.get(k) || [0, 0, 0];
    v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i);
    map.set(k, v);
  }
  for (let i = 0; i < p.count; i++) {
    const v = map.get(key(i)), l = Math.hypot(v[0], v[1], v[2]) || 1;
    n.setXYZ(i, v[0] / l, v[1] / l, v[2] / l);
  }
  n.needsUpdate = true;
}

// Topaklı protein yüzeyi: birim küreye rastgele Gauss tümsekleri.
export function blobGeo(detail, seed, bumps = [[40, 0.18, 0.35], [160, 0.07, 0.18]]) {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const rng = mulberry32(seed);
  const list = [];
  for (const [cnt, amp, wid] of bumps) for (let i = 0; i < cnt; i++) list.push([randomUnit(rng), amp * (0.5 + rng()), wid * (0.7 + 0.6 * rng())]);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = Math.hypot(x, y, z);
    const ux = x / l, uy = y / l, uz = z / l;
    let r = 1;
    for (const [d, a, w] of list) {
      const c = ux * d[0] + uy * d[1] + uz * d[2];
      const ang = Math.acos(Math.min(1, Math.max(-1, c)));
      r += a * Math.exp(-(ang * ang) / (w * w));
    }
    p.setXYZ(i, ux * r, uy * r, uz * r);
  }
  g.computeVertexNormals();
  weldNormals(g);
  return g;
}

// Rastgele yürüyüş (dal üretimi için)
export function walk(rng, start, dir, len, step, wig, bias = null) {
  const pts = [start.clone()];
  const d = dir.clone().normalize();
  const p = start.clone();
  const n = Math.max(2, Math.round(len / step));
  for (let i = 0; i < n; i++) {
    const u = randomUnit(rng);
    d.x += u[0] * wig; d.y += u[1] * wig; d.z += u[2] * wig;
    if (bias) d.add(bias);
    d.normalize();
    p.addScaledVector(d, step);
    pts.push(p.clone());
  }
  return pts;
}

export const ease = {
  inCubic: (t) => t * t * t,
  outCubic: (t) => 1 - (1 - t) ** 3,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
};
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
