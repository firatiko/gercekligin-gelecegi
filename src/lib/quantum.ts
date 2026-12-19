/**
 * Kuantum durum vektörü motoru (seyrek gösterim).
 *
 * - Sadece sıfırdan farklı genlikler saklanır: 20 kübitlik bir GHZ durumu bile
 *   birkaç terimle temsil edilir.
 * - Bit sırası Qiskit ile aynıdır (little-endian): taban durumu k'nin i. biti = q_i.
 *   Etiket olarak yazarken en soldaki karakter en yüksek numaralı kübittir: |q_{n-1} … q_1 q_0⟩.
 * - Tüm kapılar tests/ altındaki Qiskit referans çıktılarıyla doğrulanır.
 */

export type Complex = [number, number];
/** 2×2 karmaşık matris: [a_re, a_im, b_re, b_im, c_re, c_im, d_re, d_im] → [[a, b], [c, d]] */
export type Mat2 = number[];

const EPS2 = 1e-24;

export class QState {
  n: number;
  a: Map<number, Complex>;

  constructor(n: number) {
    if (n < 1 || n > 30) throw new Error('Kübit sayısı 1 ile 30 arasında olmalı');
    this.n = n;
    this.a = new Map([[0, [1, 0]]]);
  }

  static fromAmplitudes(n: number, amps: Complex[]): QState {
    const s = new QState(n);
    s.a = new Map();
    amps.forEach((v, k) => { if (v[0] * v[0] + v[1] * v[1] > EPS2) s.a.set(k, [v[0], v[1]]); });
    return s;
  }

  clone(): QState { const s = new QState(this.n); s.copyFrom(this); return s; }

  copyFrom(o: QState): this {
    this.a = new Map();
    for (const [k, v] of o.a) this.a.set(k, [v[0], v[1]]);
    return this;
  }

  /** 2×2 matrisi q kübitine uygular; ctrl ≥ 0 ise sadece ctrl=1 olan dallarda uygular. */
  apply1(m: Mat2, q: number, ctrl = -1): this {
    const bit = 1 << q, cb = ctrl >= 0 ? 1 << ctrl : 0;
    const out = new Map<number, Complex>(), done = new Set<number>(), Z: Complex = [0, 0];
    const put = (k: number, r: number, i: number) => { if (r * r + i * i > EPS2) out.set(k, [r, i]); };
    for (const [k, v] of this.a) {
      if (cb && !(k & cb)) { out.set(k, v); continue; }
      const i = k & ~bit;
      if (done.has(i)) continue;
      done.add(i);
      const j = i | bit, x = this.a.get(i) || Z, y = this.a.get(j) || Z;
      put(i, m[0] * x[0] - m[1] * x[1] + m[2] * y[0] - m[3] * y[1], m[0] * x[1] + m[1] * x[0] + m[2] * y[1] + m[3] * y[0]);
      put(j, m[4] * x[0] - m[5] * x[1] + m[6] * y[0] - m[7] * y[1], m[4] * x[1] + m[5] * x[0] + m[6] * y[1] + m[7] * y[0]);
    }
    this.a = out;
    return this;
  }

  amp(k: number): Complex { const v = this.a.get(k); return v ? [v[0], v[1]] : [0, 0]; }
  prob(k: number): number { const v = this.a.get(k); return v ? v[0] * v[0] + v[1] * v[1] : 0; }

  /** Tüm genlikleri yoğun dizi olarak döndürür (küçük n için). */
  dense(): Complex[] {
    const N = 1 << this.n, out: Complex[] = Array.from({ length: N }, () => [0, 0] as Complex);
    for (const [k, v] of this.a) out[k] = [v[0], v[1]];
    return out;
  }

  norm(): number { let s = 0; for (const v of this.a.values()) s += v[0] * v[0] + v[1] * v[1]; return s; }

  /** q kübitinin indirgenmiş yoğunluk matrisinden Bloch vektörü. Dolanıklıkta |r| < 1 olur. */
  bloch(q: number): { x: number; y: number; z: number } {
    const bit = 1 << q;
    let p0 = 0, p1 = 0, rr = 0, ri = 0;
    for (const [k, v] of this.a) {
      const p = v[0] * v[0] + v[1] * v[1];
      if (k & bit) { p1 += p; continue; }
      p0 += p;
      const w = this.a.get(k | bit);
      if (w) { rr += v[0] * w[0] + v[1] * w[1]; ri += v[1] * w[0] - v[0] * w[1]; }
    }
    return { x: 2 * rr, y: -2 * ri, z: p0 - p1 };
  }

  /** ⟨X_aX_b⟩, ⟨Y_aY_b⟩, ⟨Z_aZ_b⟩ */
  corr(a: number, b: number): { xx: number; yy: number; zz: number } {
    const ma = 1 << a, mb = 1 << b, m = ma | mb;
    let xx = 0, yy = 0, zz = 0;
    for (const [k, v] of this.a) {
      const ba = (k & ma) ? 1 : 0, bb = (k & mb) ? 1 : 0;
      zz += (v[0] * v[0] + v[1] * v[1]) * (ba === bb ? 1 : -1);
      const w = this.a.get(k ^ m);
      if (w) { const cr = v[0] * w[0] + v[1] * w[1]; xx += cr; yy += (ba === bb ? -1 : 1) * cr; }
    }
    return { xx, yy, zz };
  }

  /** Bağlı korelasyon: max |⟨PP⟩ − ⟨P⟩⟨P⟩|. Saf durumda 0'dan büyükse iki kübit birbiriyle ilişkili. */
  connectedCorrelation(a: number, b: number): number {
    const c = this.corr(a, b), ba = this.bloch(a), bb = this.bloch(b);
    return Math.max(Math.abs(c.zz - ba.z * bb.z), Math.abs(c.xx - ba.x * bb.x), Math.abs(c.yy - ba.y * bb.y));
  }

  sample(rand: () => number = Math.random): number {
    const r = rand();
    let acc = 0, last = 0;
    for (const [k, v] of this.a) { acc += v[0] * v[0] + v[1] * v[1]; last = k; if (r < acc) return k; }
    return last;
  }

  collapseTo(k: number): this { this.a = new Map([[k, [1, 0]]]); return this; }

  /** q kübitini ölçer, durumu çöktürür ve 0/1 döndürür. */
  measureQubit(q: number, rand: () => number = Math.random): 0 | 1 {
    const bit = 1 << q;
    let p1 = 0;
    for (const [k, v] of this.a) if (k & bit) p1 += v[0] * v[0] + v[1] * v[1];
    const res: 0 | 1 = rand() < p1 ? 1 : 0;
    const keep = res ? p1 : 1 - p1, s = 1 / Math.sqrt(keep);
    const out = new Map<number, Complex>();
    for (const [k, v] of this.a) if (((k & bit) ? 1 : 0) === res) out.set(k, [v[0] * s, v[1] * s]);
    this.a = out;
    return res;
  }

  label(k: number): string { return k.toString(2).padStart(this.n, '0'); }
}

/* ---------------- Kapılar ---------------- */
const S2 = Math.SQRT1_2;
export const GATES: Record<string, Mat2> = {
  I: [1, 0, 0, 0, 0, 0, 1, 0],
  X: [0, 0, 1, 0, 1, 0, 0, 0],
  Y: [0, 0, 0, -1, 0, 1, 0, 0],
  Z: [1, 0, 0, 0, 0, 0, -1, 0],
  H: [S2, 0, S2, 0, S2, 0, -S2, 0],
  S: [1, 0, 0, 0, 0, 0, 0, 1],
  Sdg: [1, 0, 0, 0, 0, 0, 0, -1],
  T: [1, 0, 0, 0, 0, 0, S2, S2],
};

/** Faz kapısı P(φ) = diag(1, e^{iφ}) */
export const phase = (phi: number): Mat2 => [1, 0, 0, 0, 0, 0, Math.cos(phi), Math.sin(phi)];
/** RX(θ) = exp(−iθX/2) */
export const rx = (t: number): Mat2 => [Math.cos(t / 2), 0, 0, -Math.sin(t / 2), 0, -Math.sin(t / 2), Math.cos(t / 2), 0];
/** RY(θ) = exp(−iθY/2) */
export const ry = (t: number): Mat2 => [Math.cos(t / 2), 0, -Math.sin(t / 2), 0, Math.sin(t / 2), 0, Math.cos(t / 2), 0];
/** RZ(θ) = exp(−iθZ/2) */
export const rz = (t: number): Mat2 => [Math.cos(t / 2), -Math.sin(t / 2), 0, 0, 0, 0, Math.cos(t / 2), Math.sin(t / 2)];

/**
 * Animasyon için sürekli kapı: U(t) = e^{iθ/2}(cos(θ/2)·I − i sin(θ/2)·N), θ = πt.
 * N hem Hermitsel hem birim (H, X, Z gibi) olmalı. t=1'de tam olarak N'yi verir;
 * ara değerler Bloch küresinde N ekseni etrafında düzgün bir dönüş çizer.
 * N gerçel girişli 2×2 matris olarak verilir: [n00, n01, n10, n11].
 */
export function rotGate(N: number[], t: number): Mat2 {
  const th = Math.PI * t, c = Math.cos(th / 2), s = Math.sin(th / 2);
  const raw: Complex[] = [[c, -s * N[0]], [0, -s * N[1]], [0, -s * N[2]], [c, -s * N[3]]];
  const m: Mat2 = [];
  for (const [x, y] of raw) m.push(x * c - y * s, x * s + y * c);
  return m;
}
/**
 * Genel eksen etrafında sürekli dönüş: e^{iθ/2}(cos(θ/2)·I − i sin(θ/2)·(n·σ)), θ = πt.
 * t=1'de tam olarak n·σ'yı verir (n=(1,0,0) → X, (0,1,0) → Y, (1,0,1)/√2 → H).
 */
export function rotAxis(nx: number, ny: number, nz: number, t: number): Mat2 {
  const th = Math.PI * t, c = Math.cos(th / 2), s = Math.sin(th / 2);
  const raw: Complex[] = [[c, -s * nz], [-s * ny, -s * nx], [s * ny, -s * nx], [c, s * nz]];
  const m: Mat2 = [];
  for (const [x, y] of raw) m.push(x * c - y * s, x * s + y * c);
  return m;
}
export const HN = [S2, S2, S2, -S2];
export const XN = [0, 1, 1, 0];
export const ZN = [1, 0, 0, -1];
export const phaseGate = (t: number): Mat2 => phase(Math.PI * t);

/* ---------------- Köşegen (faz) işlemleri ---------------- */
/** Verilen kübitlerin hepsi 1 olan bileşenlere e^{iφ} fazı ekler (çoklu kontrollü faz; φ=π → çoklu kontrollü Z). */
export function mcPhase(st: QState, qubits: number[], phi: number): QState {
  const mask = qubits.reduce((m, q) => m | (1 << q), 0), c = Math.cos(phi), s = Math.sin(phi);
  for (const [k, v] of st.a) if ((k & mask) === mask) st.a.set(k, [v[0] * c - v[1] * s, v[0] * s + v[1] * c]);
  return st;
}
/** qubits yazmacının değeri (qubits[0] en düşük bit) marked kümesindeyse e^{iφ} fazı ekler (Grover kâhini). */
export function markPhase(st: QState, qubits: number[], marked: number[], phi = Math.PI): QState {
  const set = new Set(marked), c = Math.cos(phi), s = Math.sin(phi);
  for (const [k, v] of st.a) {
    let x = 0; qubits.forEach((q, i) => { if (k & (1 << q)) x |= 1 << i; });
    if (set.has(x)) st.a.set(k, [v[0] * c - v[1] * s, v[0] * s + v[1] * c]);
  }
  return st;
}
/** |x⟩|y⟩ → |x⟩|y ⊕ f(x)⟩. inputs[0] en düşük bit; table[x] ∈ {0,1}. (Deutsch–Jozsa kâhini) */
export function xorOracle(st: QState, inputs: number[], target: number, table: number[]): QState {
  const out = new Map<number, Complex>(), tb = 1 << target;
  for (const [k, v] of st.a) {
    let x = 0; inputs.forEach((q, i) => { if (k & (1 << q)) x |= 1 << i; });
    out.set(table[x] ? k ^ tb : k, v);
  }
  st.a = out;
  return st;
}
/**
 * Kuantum Fourier dönüşümü (yoğun hesap, küçük yazmaçlar için):
 * |x⟩ → (1/√N) Σ_y e^{±2πi·x·y/N} |y⟩. qubits[0] en düşük bit. Qiskit'in QFTGate tanımıyla aynıdır.
 */
export function qft(st: QState, qubits: number[], inverse = false): QState {
  const m = qubits.length, N = 1 << m, mask = qubits.reduce((a, q) => a | (1 << q), 0);
  const groups = new Map<number, Complex[]>();
  const regVal = (k: number) => { let x = 0; qubits.forEach((q, i) => { if (k & (1 << q)) x |= 1 << i; }); return x; };
  const spread = (x: number) => { let k = 0; qubits.forEach((q, i) => { if (x & (1 << i)) k |= 1 << q; }); return k; };
  for (const [k, v] of st.a) {
    const rest = k & ~mask;
    if (!groups.has(rest)) groups.set(rest, Array.from({ length: N }, () => [0, 0] as Complex));
    groups.get(rest)![regVal(k)] = [v[0], v[1]];
  }
  const out = new Map<number, Complex>(), sgn = inverse ? -1 : 1, norm = 1 / Math.sqrt(N);
  for (const [rest, vec] of groups) {
    for (let y = 0; y < N; y++) {
      let re = 0, im = 0;
      for (let x = 0; x < N; x++) {
        const [a, b] = vec[x]; if (a === 0 && b === 0) continue;
        const ang = (sgn * 2 * Math.PI * ((x * y) % N)) / N, c = Math.cos(ang), s = Math.sin(ang);
        re += a * c - b * s; im += a * s + b * c;
      }
      re *= norm; im *= norm;
      if (re * re + im * im > EPS2) out.set(rest | spread(y), [re, im]);
    }
  }
  st.a = out;
  return st;
}

/**
 * Ortalama etrafında yansıtma (Grover difüzyonu, 2|s⟩⟨s| − I): yazmaçtaki her genlik a → 2·ort − a.
 * Devre olarak H·X·(çoklu kontrollü Z)·X·H ile, −1 global faz farkıyla aynıdır.
 */
export function diffuse(st: QState, qubits: number[]): QState {
  const m = qubits.length, N = 1 << m, mask = qubits.reduce((a, q) => a | (1 << q), 0);
  const spread = (x: number) => { let k = 0; qubits.forEach((q, i) => { if (x & (1 << i)) k |= 1 << q; }); return k; };
  const sums = new Map<number, Complex>();
  for (const [k, v] of st.a) { const r = k & ~mask, c = sums.get(r) || [0, 0]; sums.set(r, [c[0] + v[0], c[1] + v[1]]); }
  const out = new Map<number, Complex>();
  for (const [rest, sum] of sums) {
    const mr = (2 * sum[0]) / N, mi = (2 * sum[1]) / N;
    for (let x = 0; x < N; x++) {
      const k = rest | spread(x), v = st.a.get(k) || [0, 0];
      const re = mr - v[0], im = mi - v[1];
      if (re * re + im * im > EPS2) out.set(k, [re, im]);
    }
  }
  st.a = out;
  return st;
}

/* ---------------- Gözlenebilirler ---------------- */
/**
 * Pauli dizgesinin beklenen değeri ⟨ψ|P|ψ⟩. Qiskit gibi yazılır: en sağdaki harf q0.
 * Örn. 'ZZ' → Z₁Z₀, 'IX' → X₀.
 */
export function expectPauli(st: QState, pauli: string): number {
  const n = pauli.length;
  let xm = 0, zm = 0, ny = 0;
  for (let i = 0; i < n; i++) {
    const p = pauli[n - 1 - i];
    if (p === 'X' || p === 'Y') xm |= 1 << i;
    if (p === 'Z' || p === 'Y') zm |= 1 << i;
    if (p === 'Y') ny++;
  }
  // P|k⟩ = i^{ny} (−1)^{popcount(k & zm)} |k ⊕ xm⟩   (Y = iXZ)
  let re = 0, im = 0;
  for (const [k, v] of st.a) {
    const w = st.a.get(k ^ xm); if (!w) continue;          // ⟨k⊕xm| ψ ⟩* · coefficient
    let sign = popcount(k & zm) % 2 ? -1 : 1;
    // katkı: conj(ψ[k ⊕ xm]) · i^{ny} · sign · ψ[k]
    let cr = sign * v[0], ci = sign * v[1];
    for (let j = 0; j < ny % 4; j++) [cr, ci] = [-ci, cr];
    re += w[0] * cr + w[1] * ci; im += w[0] * ci - w[1] * cr;
  }
  return re;
}
export function popcount(x: number): number { let c = 0; while (x) { x &= x - 1; c++; } return c; }

/* ---------------- Devre adımları ---------------- */
export type Step = {
  t: string;               // H X Y Z S T RX RY RZ P · CX CZ CP SWAP · MCZ ORACLE XORF QFT IQFT · (görsel: init M LOSS …)
  q?: number[];            // hedef kübit(ler)
  pairs?: [number, number][]; // iki kübitli kapılar için [kontrol, hedef] çiftleri
  theta?: number;          // RX/RY/RZ açısı, P/CP fazı
  marked?: number[];       // ORACLE: işaretli değerler
  table?: number[];        // XORF: f(x) doğruluk tablosu
  target?: number;         // XORF: hedef kübit
  d?: string;              // açıklama metni (görsel)
};

export const pairsOf = (st: { q?: number[]; pairs?: [number, number][] }): [number, number][] =>
  st.pairs || [st.q as [number, number]];

/** Bir adımı t ∈ [0,1] ilerlemesiyle uygular (t=1 tam kapı). Kapı olmayan adımlar durumu değiştirmez. */
export function applyStep(st: QState, step: Step, t = 1): QState {
  const s = step, th = s.theta ?? 0;
  switch (s.t) {
    case 'H': s.q!.forEach((q) => st.apply1(rotGate(HN, t), q)); break;
    case 'X': s.q!.forEach((q) => st.apply1(rotGate(XN, t), q)); break;
    case 'Y': s.q!.forEach((q) => st.apply1(rotAxis(0, 1, 0, t), q)); break;
    case 'Z': s.q!.forEach((q) => st.apply1(rotGate(ZN, t), q)); break;
    case 'S': s.q!.forEach((q) => st.apply1(phase((Math.PI / 2) * t), q)); break;
    case 'T': s.q!.forEach((q) => st.apply1(phase((Math.PI / 4) * t), q)); break;
    case 'P': s.q!.forEach((q) => st.apply1(phase(th * t), q)); break;
    case 'RX': s.q!.forEach((q) => st.apply1(rx(th * t), q)); break;
    case 'RY': s.q!.forEach((q) => st.apply1(ry(th * t), q)); break;
    case 'RZ': s.q!.forEach((q) => st.apply1(rz(th * t), q)); break;
    case 'CX': pairsOf(s).forEach(([c, g]) => st.apply1(rotGate(XN, t), g, c)); break;
    case 'CZ': pairsOf(s).forEach(([c, g]) => st.apply1(phaseGate(t), g, c)); break;
    case 'CP': pairsOf(s).forEach(([c, g]) => st.apply1(phase(th * t), g, c)); break;
    case 'SWAP':
      // SWAP = CX(a,b)·CX(b,a)·CX(a,b); animasyonda üç parça sırayla ilerler
      pairsOf(s).forEach(([a, b]) => {
        const parts: [number, number][] = [[a, b], [b, a], [a, b]];
        parts.forEach(([c, g], i) => { const u = Math.min(1, Math.max(0, t * 3 - i)); if (u > 0) st.apply1(rotGate(XN, u), g, c); });
      });
      break;
    case 'MCZ': mcPhase(st, s.q!, Math.PI * t); break;
    case 'ORACLE': markPhase(st, s.q!, s.marked!, Math.PI * t); break;
    case 'XORF': if (t >= 1) xorOracle(st, s.q!, s.target!, s.table!); break;
    case 'DIFFUSE': if (t >= 1) diffuse(st, s.q!); break;
    case 'QFT': if (t >= 1) qft(st, s.q!, false); break;
    case 'IQFT': if (t >= 1) qft(st, s.q!, true); break;
  }
  return st;
}

export const GATE_STEPS = new Set(['H', 'X', 'Y', 'Z', 'S', 'T', 'P', 'RX', 'RY', 'RZ', 'CX', 'CZ', 'CP', 'SWAP', 'MCZ', 'ORACLE', 'DIFFUSE', 'XORF', 'QFT', 'IQFT']);

/** Bir devreyi baştan sona çalıştırır. */
export function runCircuit(n: number, steps: Step[]): QState {
  const s = new QState(n);
  for (const st of steps) if (GATE_STEPS.has(st.t)) applyStep(s, st, 1);
  return s;
}

/** Ölçüm sayımı: shots kez örnekler. */
export function sampleCounts(state: QState, shots: number, rand: () => number = Math.random): Record<string, number> {
  const out: Record<string, number> = {};
  for (let i = 0; i < shots; i++) { const k = state.label(state.sample(rand)); out[k] = (out[k] || 0) + 1; }
  return out;
}

/** Tekrar üretilebilir rastgele sayı üreteci (testler ve demolar için). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Genliği okunur biçimde yazar: 1/√2, ½, 0.707i … */
export function fmtAmp(r: number, i: number): { sign: '+' | '−'; text: string } {
  const f = (x: number) => {
    const a = Math.abs(x);
    if (Math.abs(a - S2) < 0.003) return '1/√2';
    if (Math.abs(a - 0.5) < 0.003) return '½';
    if (Math.abs(a - 1) < 0.003) return '';
    return a.toFixed(3);
  };
  if (Math.abs(i) < 0.003) return { sign: r < 0 ? '−' : '+', text: f(r) };
  if (Math.abs(r) < 0.003) {
    const m = f(i);
    const text = m === '' ? 'i' : m === '1/√2' ? 'i/√2' : m === '½' ? 'i/2' : m + 'i';
    return { sign: i < 0 ? '−' : '+', text };
  }
  return { sign: '+', text: `(${r.toFixed(2)}${i < 0 ? '−' : '+'}${Math.abs(i).toFixed(2)}i)` };
}

/** Durumu Dirac gösterimiyle yazar (en fazla maxTerms terim). */
export function dirac(state: QState, maxTerms = 6): string {
  const ents = [...state.a.entries()].filter(([, v]) => v[0] * v[0] + v[1] * v[1] > 1e-6).sort((a, b) => a[0] - b[0]);
  const parts = ents.slice(0, maxTerms).map(([k, v], j) => {
    const a = fmtAmp(v[0], v[1]);
    const lead = j === 0 ? (a.sign === '−' ? '−' : '') : ` ${a.sign} `;
    return `${lead}${a.text}|${state.label(k)}⟩`;
  });
  let s = parts.join('');
  if (ents.length > maxTerms) s += ` + … (${ents.length - maxTerms} terim daha)`;
  return s;
}
