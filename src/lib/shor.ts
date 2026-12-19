/**
 * Shor algoritmasının periyot bulma adımı için kesin (analitik) olasılık dağılımı
 * ve klasik son işlem (sürekli kesirler, ebob).
 *
 * Devre: t sayma kübiti H ile süperpozisyona alınır, |x⟩|1⟩ → |x⟩|aˣ mod N⟩ uygulanır,
 * sayma yazmacına ters QFT yapılır ve ölçülür. Q = 2^t olmak üzere y sonucunun olasılığı:
 *   P(y) = (1/Q²) · Σ_{j<r} |Σ_{m: j+rm<Q} e^{2πi·r·m·y/Q}|²
 * Bu formül tests/ altında Qiskit'te kurulan devrenin çıktısıyla karşılaştırılır.
 */

export function gcd(a: number, b: number): number { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }

export function modpow(a: number, e: number, n: number): number {
  let r = 1n, b = BigInt(a % n); let x = BigInt(e); const N = BigInt(n);
  while (x > 0n) { if (x & 1n) r = (r * b) % N; b = (b * b) % N; x >>= 1n; }
  return Number(r);
}

/** a'nın N modundaki mertebesi (klasik, kaba kuvvet; sadece küçük N için). */
export function order(a: number, N: number): number {
  if (gcd(a, N) !== 1) throw new Error('a ve N aralarında asal olmalı');
  let x = a % N, r = 1;
  while (x !== 1) { x = (x * a) % N; r++; if (r > N) throw new Error('mertebe bulunamadı'); }
  return r;
}

/** Sayma yazmacının ölçüm dağılımı (uzunluk 2^t). */
export function periodFindingDistribution(N: number, a: number, t: number): Float64Array {
  const Q = 1 << t, r = order(a, N), P = new Float64Array(Q);
  for (let y = 0; y < Q; y++) {
    let total = 0;
    for (let j = 0; j < r; j++) {
      const M = Math.ceil((Q - j) / r);
      let re = 0, im = 0;
      const step = (2 * Math.PI * r * y) / Q;
      for (let m = 0; m < M; m++) { re += Math.cos(step * m); im += Math.sin(step * m); }
      total += re * re + im * im;
    }
    P[y] = total / (Q * Q);
  }
  return P;
}

/** y/Q kesrinin sürekli kesir yakınsakları [pay, payda]. */
export function convergents(y: number, Q: number): [number, number][] {
  const out: [number, number][] = [];
  let a = y, b = Q;
  let p0 = 0, p1 = 1, q0 = 1, q1 = 0;
  while (b !== 0) {
    const c = Math.floor(a / b);
    [a, b] = [b, a - c * b];
    [p0, p1] = [p1, c * p1 + p0];
    [q0, q1] = [q1, c * q1 + q0];
    out.push([p1, q1]);
  }
  return out;
}

export type ShorCode = 'zero' | 'noperiod' | 'odd' | 'minus1' | 'nofactor' | 'ok';
export type ShorOutcome = {
  y: number; Q: number;
  convergents: [number, number][];
  s: number | null;          // en iyi yaklaşımın paydası d (r'nin bir böleni)
  r: number | null;
  factors: [number, number] | null;
  code: ShorCode;
};

/**
 * Klasik son işlem. y/Q kesrinin paydası N'den küçük en iyi yakınsağı s/r'ye eşittir (|y/Q − s/r| ≤ 1/2Q ve Q ≥ N² iken).
 * Payda r'nin bir bölenidir; s ile r'nin ortak çarpanı olabileceği için paydanın küçük katları (k ≤ ⌈log₂N⌉) denenir.
 * Katları sınırsız denemek, periyodu klasik olarak kaba kuvvetle aramak olurdu.
 */
export function postProcess(N: number, a: number, y: number, t: number): ShorOutcome {
  const Q = 1 << t, cv = convergents(y, Q);
  const base = { y, Q, convergents: cv };
  if (y === 0) return { ...base, s: null, r: null, factors: null, code: 'zero' };
  let s: number | null = null, num = 0;
  for (const [p, d] of cv) if (d < N) { s = d; num = p; }
  if (num === 0) s = null;     // en iyi yaklaşım 0 ise ölçüm bilgi taşımıyor
  let r: number | null = null;
  const maxK = Math.ceil(Math.log2(N));
  if (s) for (let k = 1; k <= maxK && k * s < N; k++) if (modpow(a, k * s, N) === 1) { r = k * s; break; }
  if (!r) return { ...base, s, r: null, factors: null, code: 'noperiod' };
  if (r % 2 === 1) return { ...base, s, r, factors: null, code: 'odd' };
  const h = modpow(a, r / 2, N);
  if (h === N - 1) return { ...base, s, r, factors: null, code: 'minus1' };
  const f1 = gcd(h - 1, N), f2 = gcd(h + 1, N);
  if (f1 > 1 && f1 < N) return { ...base, s, r, factors: [f1, N / f1], code: 'ok' };
  if (f2 > 1 && f2 < N) return { ...base, s, r, factors: [f2, N / f2], code: 'ok' };
  return { ...base, s, r, factors: null, code: 'nofactor' };
}

/** Bir N için sayma kübiti sayısı önerisi: 2⌈log₂N⌉ (en fazla 12, tarayıcıda hızlı kalsın diye). */
export const countingQubits = (N: number) => Math.min(12, 2 * Math.ceil(Math.log2(N)));
