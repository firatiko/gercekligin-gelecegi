/**
 * Triptofan ağlarında süper ışıma: tek uyarım modeli.
 *
 * Model (Babcock ve ark. 2024, J. Phys. Chem. B 128, 4035; Celardo ve ark. 2019, New J. Phys. 21, 023005):
 *   H_eff = Σ ε_i |i⟩⟨i| + Σ_{i≠j} Δ_ij |i⟩⟨j| − (i/2) Σ_{i,j} G_ij |i⟩⟨j|
 * Δ_ij: dipol-dipol eşleşmesi (yakın, ara ve uzak alan terimleriyle), G_ij: ortak ışıma terimi, G_ii = γ.
 * Burada Hermitsel kısım (ε + Δ) tam olarak köşegenleştirilir; ışıma hızları birinci dereceden alınır:
 *   Γ_j = v_jᵀ G v_j   (Γ ≪ seviye aralığı olduğunda geçerli; doğrulama betiği hatayı ölçer).
 * Birimler: uzunluk nm, enerji cm⁻¹, zaman ps.
 */

export const LAMBDA_NM = 280;          // ¹La soğurma tepesi
export const MU_DEBYE = 6.0;           // Trp geçiş dipolü
export const K0 = (2 * Math.PI) / LAMBDA_NM;
export const KB_CM = 0.6950348;        // k_B, cm⁻¹/K
export const QY1 = 0.124;              // serbest Trp floresans verimi (280 nm, Babcock 2024 Tablo 1)
export const CM_TO_RAD_PS = 2 * Math.PI * 0.0299792458; // 1 cm⁻¹ → rad/ps

// Tek Trp'nin kendiliğinden ışıma hızı: γ = ω³ μ² / (3π ε₀ ħ c³)
const C_SI = 299792458, EPS0 = 8.8541878128e-12, HBAR = 1.054571817e-34, DEBYE = 3.33564e-30;
const OMEGA0 = (2 * Math.PI * C_SI) / (LAMBDA_NM * 1e-9);
export const GAMMA_S = (OMEGA0 ** 3 * (MU_DEBYE * DEBYE) ** 2) / (3 * Math.PI * EPS0 * HBAR * C_SI ** 3); // s⁻¹
export const GAMMA_CM = GAMMA_S / (2 * Math.PI * C_SI * 100);   // cm⁻¹
export const GAMMA_PS = GAMMA_S * 1e-12;                         // ps⁻¹

/* ------------------------------------------------------------------ geometri */

export const N_PF = 13;            // protofilament sayısı
export const MONO_NM = 4.0;        // monomer uzunluğu (α ya da β)
export const DIMER_NM = 8.0;
export const RISE_NM = (3 * MONO_NM) / N_PF; // 3 başlangıçlı sarmal: komşu protofilament kayması ≈ 0,923 nm
export const R0_NM = 10.5;         // Trp halkalarının ortalama yarıçapı (duvar 7,5–12,5 nm arası)
export const TRP_PER_DIMER = 8;

/**
 * Monomer başına 4 Trp konumu ve geçiş dipolü yönü (yerel çerçeve: radyal, teğetsel, eksenel).
 * TEMSİLÎDİR: gerçek koordinatlar tübülin kristal yapısından (ör. PDB 1JFF) alınmalıdır.
 * Değerler tohumlu bir rastgele üreteçle üretilip sabitlendi (test/make-templates.mjs; tohumlar A=12, B=15, C=6).
 * 3 sarmallık yapıda iki Trp arasındaki en kısa mesafe ≥ 1,0 nm olan ilk 25 adaydan seçildiler. A, deneydeki
 * niteliksel eğilime (tek dimerde verim hafif düşer, mikrotübülde artar) uyduğu için varsayılan; B ve C,
 * sonuçların geometriye ne kadar duyarlı olduğunu göstermek için.
 */
export const TEMPLATE_SETS = {
  A: [
    [{ dr: -0.936, dt: -1.612, dz: 2.257, dir: [0.27, 0.385, 0.883] }, { dr: -1.759, dt: 0.745, dz: 2.448, dir: [-0.084, -0.99, 0.11] }, { dr: -1.709, dt: 1.627, dz: 1.445, dir: [-0.002, -1, 0.031] }, { dr: 0.157, dt: 0.119, dz: 2.954, dir: [0.006, 0.1, 0.995] }],
    [{ dr: -0.885, dt: 1.489, dz: 1.641, dir: [0.091, 0.986, -0.142] }, { dr: -1.404, dt: -0.38, dz: 0.574, dir: [-0.26, 0.851, -0.456] }, { dr: -0.828, dt: -1.254, dz: 2.342, dir: [-0.189, 0.953, 0.237] }, { dr: -0.207, dt: -0.586, dz: 1.185, dir: [0.02, -0.979, -0.201] }]
  ],
  B: [
    [{ dr: -1.086, dt: -0.364, dz: 1.689, dir: [0.169, 0.98, -0.108] }, { dr: 0.183, dt: 1.67, dz: 1.378, dir: [-0.361, 0.339, -0.869] }, { dr: -0.712, dt: -0.717, dz: 0.469, dir: [0.098, 0.89, 0.446] }, { dr: -0.98, dt: -1.526, dz: 3.44, dir: [0.251, -0.311, 0.917] }],
    [{ dr: -0.734, dt: -1.707, dz: 1.937, dir: [-0.231, 0.159, -0.96] }, { dr: -1.341, dt: 0.963, dz: 0.748, dir: [-0.633, 0.749, 0.194] }, { dr: 0.098, dt: 0.31, dz: 0.618, dir: [-0.458, -0.815, 0.357] }, { dr: -1.345, dt: -1.347, dz: 0.709, dir: [-0.101, -0.613, 0.784] }]
  ],
  C: [
    [{ dr: -0.223, dt: -1.891, dz: 2.522, dir: [-0.775, -0.21, -0.596] }, { dr: -1.588, dt: -1.883, dz: 3.347, dir: [0.084, 0.328, 0.941] }, { dr: 1.002, dt: -0.446, dz: 0.472, dir: [-0.423, 0.129, -0.897] }, { dr: 0.553, dt: 0.499, dz: 1.939, dir: [0.308, 0.933, -0.187] }],
    [{ dr: 1.164, dt: 1.691, dz: 1.261, dir: [0.276, -0.363, 0.89] }, { dr: 1.152, dt: 0.754, dz: 3.422, dir: [0.361, -0.132, 0.923] }, { dr: -1.145, dt: 0.2, dz: 1.057, dir: [0.209, 0.885, -0.416] }, { dr: 0.694, dt: -0.361, dz: 2.261, dir: [0.743, -0.651, 0.157] }]
  ]
};
/** Varsayılan yerleşim: A (dimerde verim hafif düşer, mikrotübülde artar; deneydeki yönle niteliksel uyumlu) */
export const TEMPLATES = TEMPLATE_SETS.A;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomUnit(rng) {
  const z = 2 * rng() - 1, phi = 2 * Math.PI * rng(), s = Math.sqrt(1 - z * z);
  return [s * Math.cos(phi), s * Math.sin(phi), z];
}

/** Şablon üretici (geliştirme sırasında bir kez çalıştırılır) */
export function makeTemplates(seed) {
  const rng = mulberry32(seed);
  const t = [];
  for (let m = 0; m < 2; m++) {
    const sites = [];
    let guard = 0;
    while (sites.length < 4 && guard++ < 10000) {
      const s = { dr: -1.8 + 3.0 * rng(), dt: -1.9 + 3.8 * rng(), dz: 0.4 + 3.2 * rng(), dir: randomUnit(rng) };
      if (sites.every((o) => Math.hypot(o.dr - s.dr, o.dt - s.dt, o.dz - s.dz) >= 1.2)) sites.push(s);
    }
    t.push(sites);
  }
  return t;
}

/**
 * Yapıyı kurar.
 * @param {object} o  { size: 'dimer' | number (sarmal sayısı), orient: 'native'|'axial'|'random', seed, templates }
 * Bir "sarmal" (spiral) 13 dimerden oluşur: her protofilamentte bir dimer → 104 Trp.
 */
export function buildStructure(o) {
  const T = o.templates || TEMPLATES;
  const rng = mulberry32(o.seed ?? 1);
  const pos = [], dip = [], meta = [];
  const place = (pf, k) => {
    const phi = (2 * Math.PI * pf) / N_PF;
    const er = [Math.cos(phi), Math.sin(phi), 0], et = [-Math.sin(phi), Math.cos(phi), 0];
    for (let m = 0; m < 2; m++) {
      const z0 = pf * RISE_NM + k * DIMER_NM + m * MONO_NM;
      T[m].forEach((s, si) => {
        const r = R0_NM + s.dr;
        pos.push(r * er[0] + s.dt * et[0], r * er[1] + s.dt * et[1], z0 + s.dz);
        let d;
        if (o.orient === 'axial') d = [0, 0, 1];
        else if (o.orient === 'random') d = randomUnit(rng);
        else d = [s.dir[0] * er[0] + s.dir[1] * et[0], s.dir[0] * er[1] + s.dir[1] * et[1], s.dir[2]];
        dip.push(d[0], d[1], d[2]);
        meta.push({ pf, dimer: k, mono: m, site: si });
      });
    }
  };
  if (o.size === 'dimer') place(0, 0);
  else for (let k = 0; k < o.size; k++) for (let pf = 0; pf < N_PF; pf++) place(pf, k);
  // Eksen boyunca ortala
  const n = pos.length / 3;
  let zmin = Infinity, zmax = -Infinity;
  for (let i = 0; i < n; i++) { zmin = Math.min(zmin, pos[3 * i + 2]); zmax = Math.max(zmax, pos[3 * i + 2]); }
  const zc = (zmin + zmax) / 2;
  for (let i = 0; i < n; i++) pos[3 * i + 2] -= zc;
  return { n, pos: Float64Array.from(pos), dip: Float64Array.from(dip), meta, length: zmax - zmin };
}

/* ------------------------------------------------------------------ Hamiltoniyen */

/**
 * Δ (cm⁻¹, köşegen 0) ve G (cm⁻¹, köşegen γ) matrislerini satır-öncelikli olarak döndürür.
 *   A = d̂i·d̂j − (d̂i·r̂)(d̂j·r̂),  B = d̂i·d̂j − 3(d̂i·r̂)(d̂j·r̂),  x = k₀ r
 *   Δ_ij = (3γ/4) [ −A cos x / x + B ( sin x / x² + cos x / x³ ) ]
 *   G_ij = (3γ/2) [  A sin x / x + B ( cos x / x² − sin x / x³ ) ]
 * Yakın alanda Δ → μ² B / (4πε₀ r³) (klasik dipol-dipol), küçük örnekte G → γ d̂i·d̂j.
 */
export function buildCoupling(s) {
  const { n, pos, dip } = s;
  const D = new Float64Array(n * n), G = new Float64Array(n * n);
  const g = GAMMA_CM;
  for (let i = 0; i < n; i++) {
    G[i * n + i] = g;
    for (let j = i + 1; j < n; j++) {
      const rx = pos[3 * j] - pos[3 * i], ry = pos[3 * j + 1] - pos[3 * i + 1], rz = pos[3 * j + 2] - pos[3 * i + 2];
      const r = Math.hypot(rx, ry, rz);
      const ux = rx / r, uy = ry / r, uz = rz / r;
      const di = 3 * i, dj = 3 * j;
      const dd = dip[di] * dip[dj] + dip[di + 1] * dip[dj + 1] + dip[di + 2] * dip[dj + 2];
      const dir = dip[di] * ux + dip[di + 1] * uy + dip[di + 2] * uz;
      const djr = dip[dj] * ux + dip[dj + 1] * uy + dip[dj + 2] * uz;
      const A = dd - dir * djr, B = dd - 3 * dir * djr;
      const x = K0 * r, sx = Math.sin(x), cx = Math.cos(x);
      const delta = 0.75 * g * (-A * cx / x + B * (sx / (x * x) + cx / (x * x * x)));
      const gam = 1.5 * g * (A * sx / x + B * (cx / (x * x) - sx / (x * x * x)));
      D[i * n + j] = D[j * n + i] = delta;
      G[i * n + j] = G[j * n + i] = gam;
    }
  }
  return { D, G };
}

/* ------------------------------------------------------------------ özdeğer çözücü */

/**
 * Gerçel simetrik matrisin özdeğer ve özvektörleri (Householder üçgenleştirme + örtük QL; JAMA tred2/tql2).
 * Girdi satır-öncelikli A (n×n, değiştirilmez). Çıktı: d (artan), Vt (n×n; Vt[j*n+i] = j. özvektörün i. bileşeni).
 */
export function eigSym(A, n) {
  const V = Float64Array.from(A);
  const d = new Float64Array(n), e = new Float64Array(n);
  // --- tred2
  for (let j = 0; j < n; j++) d[j] = V[(n - 1) * n + j];
  for (let i = n - 1; i > 0; i--) {
    let scale = 0, h = 0;
    for (let k = 0; k < i; k++) scale += Math.abs(d[k]);
    if (scale === 0) {
      e[i] = d[i - 1];
      for (let j = 0; j < i; j++) { d[j] = V[(i - 1) * n + j]; V[i * n + j] = 0; V[j * n + i] = 0; }
    } else {
      for (let k = 0; k < i; k++) { d[k] /= scale; h += d[k] * d[k]; }
      let f = d[i - 1];
      let g = Math.sqrt(h);
      if (f > 0) g = -g;
      e[i] = scale * g;
      h -= f * g;
      d[i - 1] = f - g;
      for (let j = 0; j < i; j++) e[j] = 0;
      for (let j = 0; j < i; j++) {
        f = d[j];
        V[j * n + i] = f;
        g = e[j] + V[j * n + j] * f;
        for (let k = j + 1; k <= i - 1; k++) { g += V[k * n + j] * d[k]; e[k] += V[k * n + j] * f; }
        e[j] = g;
      }
      f = 0;
      for (let j = 0; j < i; j++) { e[j] /= h; f += e[j] * d[j]; }
      const hh = f / (h + h);
      for (let j = 0; j < i; j++) e[j] -= hh * d[j];
      for (let j = 0; j < i; j++) {
        f = d[j]; g = e[j];
        for (let k = j; k <= i - 1; k++) V[k * n + j] -= f * e[k] + g * d[k];
        d[j] = V[(i - 1) * n + j];
        V[i * n + j] = 0;
      }
    }
    d[i] = h;
  }
  for (let i = 0; i < n - 1; i++) {
    V[(n - 1) * n + i] = V[i * n + i];
    V[i * n + i] = 1;
    const h = d[i + 1];
    if (h !== 0) {
      for (let k = 0; k <= i; k++) d[k] = V[k * n + i + 1] / h;
      for (let j = 0; j <= i; j++) {
        let g = 0;
        for (let k = 0; k <= i; k++) g += V[k * n + i + 1] * V[k * n + j];
        for (let k = 0; k <= i; k++) V[k * n + j] -= g * d[k];
      }
    }
    for (let k = 0; k <= i; k++) V[k * n + i + 1] = 0;
  }
  for (let j = 0; j < n; j++) { d[j] = V[(n - 1) * n + j]; V[(n - 1) * n + j] = 0; }
  V[(n - 1) * n + n - 1] = 1;
  e[0] = 0;
  // --- devrik: tql2 yalnızca sütun işlemleri yapar; satır-öncelikli Vt ile bellekte bitişik çalışır
  const Vt = new Float64Array(n * n);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) Vt[c * n + r] = V[r * n + c];
  // --- tql2
  for (let i = 1; i < n; i++) e[i - 1] = e[i];
  e[n - 1] = 0;
  let f = 0, tst1 = 0;
  const eps = 2 ** -52;
  for (let l = 0; l < n; l++) {
    tst1 = Math.max(tst1, Math.abs(d[l]) + Math.abs(e[l]));
    let m = l;
    while (m < n) { if (Math.abs(e[m]) <= eps * tst1) break; m++; }
    if (m > l) {
      let iter = 0;
      do {
        if (++iter > 200) throw new Error('tql2: yakınsamadı');
        let g = d[l];
        let p = (d[l + 1] - g) / (2 * e[l]);
        let r = Math.hypot(p, 1);
        if (p < 0) r = -r;
        d[l] = e[l] / (p + r);
        d[l + 1] = e[l] * (p + r);
        const dl1 = d[l + 1];
        let h = g - d[l];
        for (let i = l + 2; i < n; i++) d[i] -= h;
        f += h;
        p = d[m];
        let c = 1, c2 = c, c3 = c;
        const el1 = e[l + 1];
        let s = 0, s2 = 0;
        for (let i = m - 1; i >= l; i--) {
          c3 = c2; c2 = c; s2 = s;
          g = c * e[i];
          h = c * p;
          r = Math.hypot(p, e[i]);
          e[i + 1] = s * r;
          s = e[i] / r;
          c = p / r;
          p = c * d[i] - s * g;
          d[i + 1] = h + s * (c * g + s * d[i]);
          const a = i * n, b = (i + 1) * n;
          for (let k = 0; k < n; k++) {
            const hk = Vt[b + k];
            Vt[b + k] = s * Vt[a + k] + c * hk;
            Vt[a + k] = c * Vt[a + k] - s * hk;
          }
        }
        p = (-s * s2 * c3 * el1 * e[l]) / dl1;
        e[l] = s * p;
        d[l] = c * p;
      } while (Math.abs(e[l]) > eps * tst1);
    }
    d[l] += f;
    e[l] = 0;
  }
  // --- sırala
  const idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => d[a] - d[b]);
  const ds = new Float64Array(n), Vs = new Float64Array(n * n);
  idx.forEach((src, dst) => { ds[dst] = d[src]; Vs.set(Vt.subarray(src * n, src * n + n), dst * n); });
  return { d: ds, Vt: Vs };
}

/* ------------------------------------------------------------------ çözüm */

/**
 * Yapı + düzensizlik için çözüm: enerjiler E_j (cm⁻¹), ışıma hızları Γ_j/γ, özvektörler.
 * @param {number} W  düzgün dağılımlı statik düzensizlik genişliği (cm⁻¹): ε_i ∈ [−W/2, W/2]
 */
export function solve(s, W, seed) {
  const { D, G } = buildCoupling(s);
  const n = s.n;
  const rng = mulberry32(seed ?? 7);
  const eps = new Float64Array(n);
  for (let i = 0; i < n; i++) eps[i] = W * (rng() - 0.5);
  const H = Float64Array.from(D);
  for (let i = 0; i < n; i++) H[i * n + i] = eps[i];
  const { d, Vt } = eigSym(H, n);
  const gam = new Float64Array(n); // Γ_j / γ
  const tmp = new Float64Array(n);
  for (let j = 0; j < n; j++) {
    const v = Vt.subarray(j * n, j * n + n);
    for (let a = 0; a < n; a++) {
      let acc = 0;
      const row = a * n;
      for (let b = 0; b < n; b++) acc += G[row + b] * v[b];
      tmp[a] = acc;
    }
    let q = 0;
    for (let a = 0; a < n; a++) q += v[a] * tmp[a];
    gam[j] = q / GAMMA_CM;
  }
  return { n, E: d, gam, Vt, eps };
}

/** Isıl ortalama: ⟨Γ⟩_T/γ ve floresans verimi QY = ⟨Γ⟩/(⟨Γ⟩ + Γ_nr), Γ_nr tek Trp verimine (%12,4) göre */
export function thermal(E, gam, T) {
  const n = E.length;
  let emin = Infinity;
  for (let j = 0; j < n; j++) emin = Math.min(emin, E[j]);
  const kT = KB_CM * Math.max(T, 1e-6);
  let Z = 0, S = 0;
  for (let j = 0; j < n; j++) { const w = Math.exp(-(E[j] - emin) / kT); Z += w; S += w * gam[j]; }
  const gT = S / Z;
  const gnr = 1 / QY1 - 1;
  return { gammaT: gT, qy: gT / (gT + gnr) };
}

export function summary(sol, T) {
  let jmax = 0;
  for (let j = 1; j < sol.n; j++) if (sol.gam[j] > sol.gam[jmax]) jmax = j;
  let bright = 0, dark = 0;
  for (let j = 0; j < sol.n; j++) { if (sol.gam[j] > 1) bright++; if (sol.gam[j] < 0.1) dark++; }
  const th = thermal(sol.E, sol.gam, T);
  return { eta: sol.gam[jmax], jmax, Ebright: sol.E[jmax], Emin: sol.E[0], Emax: sol.E[sol.n - 1], bright, dark, ...th };
}

/* ------------------------------------------------------------------ dinamik */

/** Başlangıç durumları: tek Trp'de yerel uyarım ya da UV düzlem dalgasıyla kolektif soğurma */
export function initialState(s, kind, opts = {}) {
  const n = s.n, re = new Float64Array(n), im = new Float64Array(n);
  if (kind === 'local') {
    re[opts.site ?? 0] = 1;
  } else {
    // k ⟂ eksen (x yönünde gelen ışık), kutuplanma ê: eksene paralel (z) ya da dik (y)
    const e = kind === 'uv-perp' ? [0, 1, 0] : [0, 0, 1];
    let norm = 0;
    for (let i = 0; i < n; i++) {
      const a = s.dip[3 * i] * e[0] + s.dip[3 * i + 1] * e[1] + s.dip[3 * i + 2] * e[2];
      const ph = K0 * s.pos[3 * i];
      re[i] = a * Math.cos(ph); im[i] = a * Math.sin(ph);
      norm += a * a;
    }
    norm = Math.sqrt(norm) || 1;
    for (let i = 0; i < n; i++) { re[i] /= norm; im[i] /= norm; }
  }
  return { re, im };
}

/** Özdurum katsayıları c_j = v_jᵀ ψ₀ */
export function project(sol, psi) {
  const { n, Vt } = sol;
  const cr = new Float64Array(n), ci = new Float64Array(n);
  for (let j = 0; j < n; j++) {
    let a = 0, b = 0;
    const o = j * n;
    for (let i = 0; i < n; i++) { a += Vt[o + i] * psi.re[i]; b += Vt[o + i] * psi.im[i]; }
    cr[j] = a; ci[j] = b;
  }
  return { cr, ci };
}

/**
 * ψ(t) = Σ_j c_j e^{−i ω_j t − Γ_j t/2} v_j   (t: ps). out.re/out.im doldurulur.
 * Eref: faz referansı (cm⁻¹), görselde göreli fazları göstermek için.
 */
export function evolve(sol, c, t, out, Eref = 0) {
  const { n, Vt, E, gam } = sol;
  out.re.fill(0); out.im.fill(0);
  for (let j = 0; j < n; j++) {
    const amp = Math.exp(-0.5 * gam[j] * GAMMA_PS * t);
    const ph = -CM_TO_RAD_PS * (E[j] - Eref) * t;
    const cs = Math.cos(ph) * amp, sn = Math.sin(ph) * amp;
    const ar = c.cr[j] * cs - c.ci[j] * sn, ai = c.cr[j] * sn + c.ci[j] * cs;
    if (Math.abs(ar) + Math.abs(ai) < 1e-12) continue;
    const o = j * n;
    for (let i = 0; i < n; i++) { const v = Vt[o + i]; out.re[i] += ar * v; out.im[i] += ai * v; }
  }
  return out;
}

/** Hayatta kalma olasılığı ve ışıma hızı (özvektörler dik olduğundan vektörsüz hesaplanır) */
export function survival(sol, c, t) {
  let P = 0, R = 0;
  for (let j = 0; j < sol.n; j++) {
    const w = (c.cr[j] ** 2 + c.ci[j] ** 2) * Math.exp(-sol.gam[j] * GAMMA_PS * t);
    P += w; R += w * sol.gam[j] * GAMMA_PS;
  }
  return { P, R }; // R: ps⁻¹
}

/** Katılım oranı (kaç Trp'ye yayıldığı) ve uyarılan Trp'den RMS uzaklık (nm) */
export function spreadStats(s, psi, origin) {
  let p2 = 0, p4 = 0, r2 = 0;
  const ox = s.pos[3 * origin], oy = s.pos[3 * origin + 1], oz = s.pos[3 * origin + 2];
  for (let i = 0; i < s.n; i++) {
    const p = psi.re[i] ** 2 + psi.im[i] ** 2;
    p2 += p; p4 += p * p;
    r2 += p * ((s.pos[3 * i] - ox) ** 2 + (s.pos[3 * i + 1] - oy) ** 2 + (s.pos[3 * i + 2] - oz) ** 2);
  }
  if (!(p2 > 0) || !(p4 > 0)) return { pr: 0, rms: 0, norm: 0 };
  return { pr: (p2 * p2) / p4, rms: Math.sqrt(r2 / p2), norm: p2 };
}

/** Eksenin ortasına en yakın Trp (yerel uyarımın varsayılan yeri) */
export function centralSite(s) {
  let best = 0, bd = Infinity;
  for (let i = 0; i < s.n; i++) { const z = Math.abs(s.pos[3 * i + 2]); if (z < bd) { bd = z; best = i; } }
  return best;
}

/** Bir uçtaki Trp (iletim deneyi için) ve karşı uçtaki son sarmalın Trp'leri */
export function endSites(s) {
  let zmin = Infinity, zmax = -Infinity, imin = 0;
  for (let i = 0; i < s.n; i++) { const z = s.pos[3 * i + 2]; if (z < zmin) { zmin = z; imin = i; } zmax = Math.max(zmax, z); }
  const far = [];
  for (let i = 0; i < s.n; i++) if (s.pos[3 * i + 2] > zmax - DIMER_NM) far.push(i);
  return { start: imin, far, length: zmax - zmin };
}
