/**
 * 1 ve 2 kübitlik yoğunluk matrisi (density matrix) ve Kraus kanalları motoru.
 * Desteklenen kanallar: T1 genlik sönümlemesi, saf faz bozulması (T2 <= 2·T1),
 * depolarizasyon ve okuma (readout) hatası. Qiskit little-endian sırası (q0 en sağda).
 */
export type Complex = [number, number];
export type Matrix = Complex[][];
export type GateName = 'I' | 'H' | 'X' | 'Y' | 'Z' | 'S' | 'T' | 'CNOT';

export interface NoiseParams {
  timeUs: number;        // Toplam bekleme/devre süresi (µs)
  t1Us: number;          // Enerji gevşemesi T1 (µs)
  t2Us: number;          // Eşevrelilik süresi T2 (µs, otomatik <= 2·T1)
  depol: number;         // Kapı başı depolarizasyon olasılığı [0, 1]
  readout: number;       // Ölçüm bit-çevirme olasılığı [0, 1]
}

export interface NoiseSimResult {
  nq: 1 | 2;
  t2Effective: number;
  t2Clamped: boolean;
  tPhiUs: number | null; // null => sonsuz (T1-sınırlı)
  rhoIdeal: Matrix;
  rhoNoisy: Matrix;
  fidelity: number;
  purity: number;
  blochIdeal: [number, number, number][];
  blochNoisy: [number, number, number][];
  probsIdeal: number[];
  probsNoisy: number[];
}

const cAdd = (a: Complex, b: Complex): Complex => [a[0] + b[0], a[1] + b[1]];
const cMul = (a: Complex, b: Complex): Complex => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cConj = (a: Complex): Complex => [a[0], -a[1]];
const cScale = (a: Complex, s: number): Complex => [a[0] * s, a[1] * s];

export function zeros(n: number): Matrix {
  return Array.from({ length: n }, () => Array.from({ length: n }, (): Complex => [0, 0]));
}

export function matMul(A: Matrix, B: Matrix): Matrix {
  const n = A.length;
  const R = zeros(n);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      const aik = A[i][k];
      if (aik[0] === 0 && aik[1] === 0) continue;
      for (let j = 0; j < n; j++) R[i][j] = cAdd(R[i][j], cMul(aik, B[k][j]));
    }
  }
  return R;
}

export function dag(A: Matrix): Matrix {
  const n = A.length;
  const R = zeros(n);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) R[j][i] = cConj(A[i][j]);
  return R;
}

export function matAdd(A: Matrix, B: Matrix): Matrix {
  const n = A.length;
  const R = zeros(n);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) R[i][j] = cAdd(A[i][j], B[i][j]);
  return R;
}

export function kron(A: Matrix, B: Matrix): Matrix {
  const na = A.length, nb = B.length;
  const R = zeros(na * nb);
  for (let i = 0; i < na; i++)
    for (let j = 0; j < na; j++)
      for (let k = 0; k < nb; k++)
        for (let l = 0; l < nb; l++)
          R[i * nb + k][j * nb + l] = cMul(A[i][j], B[k][l]);
  return R;
}

const S2 = 1 / Math.SQRT2;
const I2: Matrix = [[[1, 0], [0, 0]], [[0, 0], [1, 0]]];

export const GATES_1Q: Record<Exclude<GateName, 'CNOT'>, Matrix> = {
  I: I2,
  H: [[[S2, 0], [S2, 0]], [[S2, 0], [-S2, 0]]],
  X: [[[0, 0], [1, 0]], [[1, 0], [0, 0]]],
  Y: [[[0, 0], [0, -1]], [[0, 1], [0, 0]]],
  Z: [[[1, 0], [0, 0]], [[0, 0], [-1, 0]]],
  S: [[[1, 0], [0, 0]], [[0, 0], [0, 1]]],
  T: [[[1, 0], [0, 0]], [[0, 0], [S2, S2]]],
};

// Qiskit little-endian: indeks = q1*2 + q0; CNOT(ctrl=q0, targ=q1) => |01> <-> |11>
export const CNOT_01: Matrix = [
  [[1, 0], [0, 0], [0, 0], [0, 0]],
  [[0, 0], [0, 0], [0, 0], [1, 0]],
  [[0, 0], [0, 0], [1, 0], [0, 0]],
  [[0, 0], [1, 0], [0, 0], [0, 0]],
];

function lift1(U: Matrix, q: 0 | 1, nq: 1 | 2): Matrix {
  if (nq === 1) return U;
  return q === 0 ? kron(I2, U) : kron(U, I2);
}

export function applyKraus(rho: Matrix, kraus: Matrix[]): Matrix {
  let out = zeros(rho.length);
  for (const K of kraus) out = matAdd(out, matMul(matMul(K, rho), dag(K)));
  return out;
}

export function applyT1T2(rho: Matrix, nq: 1 | 2, dt: number, t1: number, t2: number): Matrix {
  if (dt <= 0) return rho;
  const t2Eff = Math.min(t2, 2 * t1);
  const gamma = 1 - Math.exp(-dt / t1);
  const invTphi = Math.max(0, 1 / t2Eff - 1 / (2 * t1));
  const pZ = (1 - Math.exp(-dt * invTphi)) / 2;

  const kAd0: Matrix = [[[1, 0], [0, 0]], [[0, 0], [Math.sqrt(Math.max(0, 1 - gamma)), 0]]];
  const kAd1: Matrix = [[[0, 0], [Math.sqrt(Math.max(0, gamma)), 0]], [[0, 0], [0, 0]]];
  const kPd0: Matrix = [[[Math.sqrt(Math.max(0, 1 - pZ)), 0], [0, 0]], [[0, 0], [Math.sqrt(Math.max(0, 1 - pZ)), 0]]];
  const kPd1: Matrix = [[[Math.sqrt(Math.max(0, pZ)), 0], [0, 0]], [[0, 0], [-Math.sqrt(Math.max(0, pZ)), 0]]];

  let cur = rho;
  for (let q = 0; q < nq; q++) {
    const qi = q as 0 | 1;
    cur = applyKraus(cur, [lift1(kAd0, qi, nq), lift1(kAd1, qi, nq)]);
    if (pZ > 1e-12) cur = applyKraus(cur, [lift1(kPd0, qi, nq), lift1(kPd1, qi, nq)]);
  }
  return cur;
}

export function applyDepolarizing(rho: Matrix, q: 0 | 1, nq: 1 | 2, p: number): Matrix {
  if (p <= 0) return rho;
  const s0 = Math.sqrt(Math.max(0, 1 - p));
  const s1 = Math.sqrt(p / 3);
  const sc = (M: Matrix, s: number): Matrix => M.map((r) => r.map((v) => cScale(v, s)));
  return applyKraus(rho, [
    lift1(sc(GATES_1Q.I, s0), q, nq),
    lift1(sc(GATES_1Q.X, s1), q, nq),
    lift1(sc(GATES_1Q.Y, s1), q, nq),
    lift1(sc(GATES_1Q.Z, s1), q, nq),
  ]);
}

export function reducedRho(rho: Matrix, nq: 1 | 2, targetQ: 0 | 1): Matrix {
  if (nq === 1) return rho;
  const r = zeros(2);
  for (let a = 0; a < 2; a++) {
    for (let b = 0; b < 2; b++) {
      let sum: Complex = [0, 0];
      for (let c = 0; c < 2; c++) {
        const i = targetQ === 0 ? c * 2 + a : a * 2 + c;
        const j = targetQ === 0 ? c * 2 + b : b * 2 + c;
        sum = cAdd(sum, rho[i][j]);
      }
      r[a][b] = sum;
    }
  }
  return r;
}

export function blochFromRho2(r2: Matrix): [number, number, number] {
  return [2 * r2[0][1][0], 2 * r2[1][0][1], r2[0][0][0] - r2[1][1][0]];
}

export function traceReal(M: Matrix): number {
  let tr = 0;
  for (let i = 0; i < M.length; i++) tr += M[i][i][0];
  return tr;
}

export function purity(rho: Matrix): number {
  return traceReal(matMul(rho, rho));
}

export function fidelityToPure(rhoIdeal: Matrix, rhoNoisy: Matrix): number {
  return Math.max(0, Math.min(1, traceReal(matMul(rhoIdeal, rhoNoisy))));
}

export function simulateNoisyCircuit(nq: 1 | 2, gates: GateName[], params: NoiseParams): NoiseSimResult {
  const dim = 1 << nq;
  const t2Effective = Math.min(params.t2Us, 2 * params.t1Us);
  const t2Clamped = params.t2Us > 2 * params.t1Us;
  const invTphi = Math.max(0, 1 / t2Effective - 1 / (2 * params.t1Us));
  const tPhiUs = invTphi < 1e-6 ? null : 1 / invTphi;

  let rhoIdeal = zeros(dim);
  rhoIdeal[0][0] = [1, 0];
  let rhoNoisy = zeros(dim);
  rhoNoisy[0][0] = [1, 0];

  if (gates.length === 0) {
    rhoNoisy = applyT1T2(rhoNoisy, nq, params.timeUs, params.t1Us, t2Effective);
  } else {
    const dtStep = params.timeUs / gates.length;
    for (const g of gates) {
      if (g === 'CNOT' && nq === 2) {
        rhoIdeal = matMul(matMul(CNOT_01, rhoIdeal), dag(CNOT_01));
        rhoNoisy = matMul(matMul(CNOT_01, rhoNoisy), dag(CNOT_01));
        rhoNoisy = applyDepolarizing(rhoNoisy, 0, nq, params.depol);
        rhoNoisy = applyDepolarizing(rhoNoisy, 1, nq, params.depol);
      } else if (g !== 'CNOT') {
        const U = lift1(GATES_1Q[g], 0, nq);
        rhoIdeal = matMul(matMul(U, rhoIdeal), dag(U));
        rhoNoisy = matMul(matMul(U, rhoNoisy), dag(U));
        rhoNoisy = applyDepolarizing(rhoNoisy, 0, nq, params.depol);
      }
      rhoNoisy = applyT1T2(rhoNoisy, nq, dtStep, params.t1Us, t2Effective);
    }
  }

  const probsIdeal = Array.from({ length: dim }, (_, i) => Math.max(0, rhoIdeal[i][i][0]));
  const pRaw = Array.from({ length: dim }, (_, i) => Math.max(0, rhoNoisy[i][i][0]));
  const pRo = Math.max(0, Math.min(0.5, params.readout));
  const probsNoisy = Array.from({ length: dim }, (_, out) => {
    let s = 0;
    for (let inp = 0; inp < dim; inp++) {
      const diff = out ^ inp;
      let prob = 1;
      for (let b = 0; b < nq; b++) prob *= ((diff >> b) & 1) ? pRo : 1 - pRo;
      s += prob * pRaw[inp];
    }
    return s;
  });

  const blochIdeal: [number, number, number][] = [];
  const blochNoisy: [number, number, number][] = [];
  for (let q = 0; q < nq; q++) {
    blochIdeal.push(blochFromRho2(reducedRho(rhoIdeal, nq, q as 0 | 1)));
    blochNoisy.push(blochFromRho2(reducedRho(rhoNoisy, nq, q as 0 | 1)));
  }

  return {
    nq,
    t2Effective,
    t2Clamped,
    tPhiUs,
    rhoIdeal,
    rhoNoisy,
    fidelity: fidelityToPure(rhoIdeal, rhoNoisy),
    purity: purity(rhoNoisy),
    blochIdeal,
    blochNoisy,
    probsIdeal,
    probsNoisy,
  };
}
