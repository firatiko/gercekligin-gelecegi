/**
 * Algoritma devreleri: Deutsch–Jozsa, Grover, faz kestirimi (QPE), QAOA ve VQE.
 * Hepsi src/lib/quantum.ts motoruyla çalışır ve tests/ altında Qiskit ile karşılaştırılır.
 */
import { QState, applyStep, ry, GATES, type Step } from './quantum';

const range = (n: number, from = 0) => Array.from({ length: n }, (_, i) => i + from);

/* ---------- Deutsch–Jozsa ---------- */
/** n giriş kübiti (q0…q{n−1}) ve bir yardımcı kübit (qn). table[x] = f(x). */
export function deutschJozsaSteps(n: number, table: number[]): Step[] {
  const inp = range(n);
  return [
    { t: 'X', q: [n] },
    { t: 'H', q: [...inp, n] },
    { t: 'XORF', q: inp, target: n, table },
    { t: 'H', q: inp },
  ];
}
export function isConstant(table: number[]) { return table.every((v) => v === table[0]); }
export function isBalanced(table: number[]) { return table.filter((v) => v).length * 2 === table.length; }

/* ---------- Grover ---------- */
/** n kübit, işaretli değerler marked, k iterasyon. Difüzyon doğrudan "ortalama etrafında yansıtma" olarak uygulanır. */
export function groverSteps(n: number, marked: number[], k: number): Step[] {
  const q = range(n), steps: Step[] = [{ t: 'H', q }];
  for (let i = 0; i < k; i++) steps.push({ t: 'ORACLE', q, marked }, { t: 'DIFFUSE', q });
  return steps;
}
/** En iyi iterasyon sayısı ⌊(π/4)·√(N/M)⌋ */
export const groverOptimalK = (N: number, M = 1) => Math.max(1, Math.floor((Math.PI / 4) * Math.sqrt(N / M)));
/** k iterasyondan sonra işaretli kümeyi bulma olasılığı: sin²((2k+1)θ), sin θ = √(M/N) */
export function groverSuccess(N: number, M: number, k: number) {
  const th = Math.asin(Math.sqrt(M / N));
  return Math.sin((2 * k + 1) * th) ** 2;
}

/* ---------- Faz kestirimi ---------- */
/** t sayma kübiti (q0…q{t−1}), hedef q_t = |1⟩, U = P(2πφ). Sonuç sayma yazmacında ≈ φ·2^t. */
export function qpeSteps(t: number, phi: number): Step[] {
  const cnt = range(t), steps: Step[] = [{ t: 'X', q: [t] }, { t: 'H', q: cnt }];
  for (const j of cnt) steps.push({ t: 'CP', pairs: [[j, t]], theta: 2 * Math.PI * phi * 2 ** j });
  steps.push({ t: 'IQFT', q: cnt });
  return steps;
}
/** Sayma yazmacının olasılık dağılımı (uzunluk 2^t). */
export function registerDistribution(st: QState, qubits: number[]): Float64Array {
  const P = new Float64Array(1 << qubits.length);
  for (const [k, v] of st.a) {
    let x = 0; qubits.forEach((q, i) => { if (k & (1 << q)) x |= 1 << i; });
    P[x] += v[0] * v[0] + v[1] * v[1];
  }
  return P;
}

/* ---------- QAOA (MaxCut) ---------- */
export type Edge = [number, number];
/** k bit dizisi için kesilen kenar sayısı */
export function cutValue(k: number, edges: Edge[]) { return edges.reduce((c, [a, b]) => c + (((k >> a) ^ (k >> b)) & 1), 0); }
/**
 * QAOA durumu: |+⟩^n, sonra her katman için e^{−iγ·C} (C = kesilen kenar sayısı) ve e^{−iβ·ΣX} = Π RX(2β).
 * Qiskit'te: H, her kenar için RZZ(−γ) (global faz farkıyla), her kübit için RX(2β).
 */
export function qaoaState(n: number, edges: Edge[], gammas: number[], betas: number[]): QState {
  const st = new QState(n);
  applyStep(st, { t: 'H', q: range(n) });
  for (let l = 0; l < gammas.length; l++) {
    const g = gammas[l];
    for (const [k, v] of st.a) {
      const ph = -g * cutValue(k, edges), c = Math.cos(ph), s = Math.sin(ph);
      st.a.set(k, [v[0] * c - v[1] * s, v[0] * s + v[1] * c]);
    }
    applyStep(st, { t: 'RX', q: range(n), theta: 2 * betas[l] });
  }
  return st;
}
/** ⟨C⟩: beklenen kesim değeri */
export function expectedCut(st: QState, edges: Edge[]) {
  let e = 0; for (const [k, v] of st.a) e += (v[0] * v[0] + v[1] * v[1]) * cutValue(k, edges); return e;
}
/** Kaba kuvvetle en büyük kesim (küçük grafikler için) */
export function maxCut(n: number, edges: Edge[]) {
  let best = 0, arg: number[] = [];
  for (let k = 0; k < 1 << n; k++) { const c = cutValue(k, edges); if (c > best) { best = c; arg = [k]; } else if (c === best) arg.push(k); }
  return { best, arg };
}

/* ---------- VQE: 2 kübitlik enine alanlı Ising modeli ---------- */
/** H = −J·Z₀Z₁ − h·(X₀ + X₁). Taban enerjisi tam olarak −√(J² + 4h²). */
export const isingGround = (J: number, h: number) => -Math.sqrt(J * J + 4 * h * h);
/** Ansatz: RY(θ₀) q0, RY(θ₁) q1, (isteğe bağlı) CX(0→1) */
export function vqeState(t0: number, t1: number, entangle = true): QState {
  const st = new QState(2);
  st.apply1(ry(t0), 0); st.apply1(ry(t1), 1);
  if (entangle) st.apply1(GATES.X, 1, 0);
  return st;
}
/** ⟨H⟩ hesabı (gerçel genlikli durumlar için hızlı yol) */
export function isingEnergy(st: QState, J: number, h: number) {
  const a = st.dense().map((v) => v[0]); // ansatz gerçel genlik üretir
  const zz = a[0] ** 2 - a[1] ** 2 - a[2] ** 2 + a[3] ** 2;
  const x0 = 2 * (a[0] * a[1] + a[2] * a[3]);   // q0 çevrilir: 0↔1, 2↔3
  const x1 = 2 * (a[0] * a[2] + a[1] * a[3]);   // q1 çevrilir: 0↔2, 1↔3
  return -J * zz - h * (x0 + x1);
}
