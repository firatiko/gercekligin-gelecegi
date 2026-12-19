import { describe, it, expect } from 'vitest';
import ref from './fixtures/qiskit_reference.json';
import { QState, runCircuit, expectPauli, rotAxis, GATES, applyStep, type Step } from '../src/lib/quantum';
import {
  deutschJozsaSteps, isConstant, groverSteps, groverSuccess, groverOptimalK, qpeSteps, registerDistribution,
  qaoaState, expectedCut, cutValue, maxCut, vqeState, isingEnergy, isingGround, type Edge,
} from '../src/lib/algorithms';

const TOL = 1e-9;
function same(n: number, got: QState, want: number[][]) {
  const d = got.dense();
  for (let k = 0; k < 1 << n; k++) {
    expect(Math.abs(d[k][0] - want[k][0])).toBeLessThan(TOL);
    expect(Math.abs(d[k][1] - want[k][1])).toBeLessThan(TOL);
  }
}

describe('Genişletilmiş kapı seti = Qiskit (Y, P, RX, RY, RZ, CP, SWAP)', () => {
  ref.extended.forEach((c, i) => it(`rastgele devre #${i + 1} (${c.n} kübit)`, () => same(c.n, runCircuit(c.n, c.steps as Step[]), c.sv)));
});

describe('Algoritma devreleri = Qiskit', () => {
  for (const [name, group] of Object.entries(ref.algo)) {
    (group as any[]).forEach((c, i) => it(`${name} #${i + 1}`, () => same(c.n, runCircuit(c.n, c.steps as Step[]), c.sv)));
  }
});

describe('Sürekli kapılar', () => {
  it('rotAxis(Y, 1) tam olarak Y', () => rotAxis(0, 1, 0, 1).forEach((v, i) => expect(Math.abs(v - GATES.Y[i])).toBeLessThan(1e-12)));
  it('SWAP animasyonu t=1 iken tam SWAP', () => {
    const a = runCircuit(2, [{ t: 'X', q: [0] }]);
    applyStep(a, { t: 'SWAP', q: [0, 1] }, 1);
    expect(a.prob(2)).toBeCloseTo(1, 12);
  });
});

describe('Pauli beklenen değerleri = Qiskit SparsePauliOp', () => {
  ref.pauli.forEach((c, i) => it(`durum #${i + 1}`, () => {
    const st = runCircuit(c.n, c.steps as Step[]);
    c.ops.forEach((op, j) => expect(Math.abs(expectPauli(st, op) - c.values[j])).toBeLessThan(1e-9));
  }));
});

describe('Deutsch–Jozsa', () => {
  it('sabit fonksiyonda giriş yazmacı kesin |000⟩, dengelide hiç |000⟩ yok', () => {
    for (const c of ref.algo.dj) {
      const tb = (c.steps as any[]).find((s) => s.t === 'XORF').table as number[];
      const P = registerDistribution(runCircuit(4, deutschJozsaSteps(3, tb)), [0, 1, 2]);
      expect(P[0]).toBeCloseTo(isConstant(tb) ? 1 : 0, 12);
    }
  });
});

describe('Grover', () => {
  it('başarı olasılığı sin²((2k+1)θ) formülüyle aynı', () => {
    for (const [n, k] of [[3, 1], [3, 2], [4, 3], [5, 4], [6, 6]]) {
      const N = 1 << n, m = 5 % N;
      const st = runCircuit(n, groverSteps(n, [m], k));
      expect(st.prob(m)).toBeCloseTo(groverSuccess(N, 1, k), 10);
    }
  });
  it('en iyi iterasyon sayısı', () => { expect(groverOptimalK(16)).toBe(3); expect(groverOptimalK(4)).toBe(1); });
});

describe('Faz kestirimi', () => {
  it('φ = 5/16, t = 4 → kesin sonuç 5', () => {
    const P = registerDistribution(runCircuit(5, qpeSteps(4, 5 / 16)), [0, 1, 2, 3]);
    expect(P[5]).toBeCloseTo(1, 10);
  });
});

describe('QAOA (MaxCut) = Qiskit', () => {
  ref.qaoa.forEach((c, i) => it(`grafik #${i + 1}, p = ${c.gammas.length}`, () => {
    const st = qaoaState(c.n, c.edges as Edge[], c.gammas, c.betas);
    c.probs.forEach((p, k) => expect(Math.abs(st.prob(k) - p)).toBeLessThan(1e-9));
    const e = c.probs.reduce((s, p, k) => s + p * cutValue(k, c.edges as Edge[]), 0);
    expect(expectedCut(st, c.edges as Edge[])).toBeCloseTo(e, 9);
  }));
  it('kare grafikte en büyük kesim 4', () => expect(maxCut(4, [[0, 1], [1, 2], [2, 3], [3, 0]]).best).toBe(4));
});

describe('VQE (Ising) = Qiskit', () => {
  ref.vqe.forEach((c, i) => it(`parametre #${i + 1}`, () => {
    expect(isingEnergy(vqeState(c.t0, c.t1, c.entangle), c.J, c.h)).toBeCloseTo(c.energy, 9);
  }));
  it('ansatz tam taban enerjisine ulaşabiliyor (ızgara araması)', () => {
    let best = Infinity;
    for (let a = -Math.PI; a <= Math.PI; a += 0.01) for (let b = -Math.PI; b <= Math.PI; b += 0.05)
      best = Math.min(best, isingEnergy(vqeState(a, b), 1, 1));
    expect(best - isingGround(1, 1)).toBeLessThan(2e-3);
  });
});

describe('Ders metnindeki sayısal iddialar', () => {
  it('kare grafikte (C4) p = 1 QAOA ile en büyük ⟨C⟩ = 3 (oran 3/4)', () => {
    let best = 0;
    for (let g = 0; g <= Math.PI; g += 0.01) for (let b = 0; b <= Math.PI / 2; b += 0.01)
      best = Math.max(best, expectedCut(qaoaState(4, [[0, 1], [1, 2], [2, 3], [3, 0]], [g], [b]), [[0, 1], [1, 2], [2, 3], [3, 0]]));
    expect(best).toBeLessThanOrEqual(3 + 1e-9);
    expect(best).toBeGreaterThan(2.999);
  });
  it('Grover N = 8, 2 iterasyon → %94,53', () => expect(groverSuccess(8, 1, 2)).toBeCloseTo(0.9453, 4));
  it('QPE φ = 1/3: t = 4 → tepe 5, t = 8 → tepe 85', () => {
    for (const [t, peak] of [[4, 5], [8, 85]]) {
      const P = registerDistribution(runCircuit(t + 1, qpeSteps(t, 1 / 3)), Array.from({ length: t }, (_, i) => i));
      expect(P.indexOf(Math.max(...P))).toBe(peak);
    }
  });
  it('QPE en yakın tahmin olasılığı ≥ 4/π²', () => {
    for (const phi of [0.1, 1 / 3, 0.7, 0.123, 0.999]) for (const t of [3, 5, 7]) {
      const P = registerDistribution(runCircuit(t + 1, qpeSteps(t, phi)), Array.from({ length: t }, (_, i) => i));
      const near = Math.round(phi * 2 ** t) % 2 ** t;
      expect(P[near]).toBeGreaterThanOrEqual(4 / Math.PI ** 2 - 1e-12);
    }
  });
});
