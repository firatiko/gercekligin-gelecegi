import { describe, it, expect } from 'vitest';
import ref from './fixtures/qiskit_reference.json';
import { QState, runCircuit, rotGate, HN, XN, ZN, GATES, applyStep, mulberry32, sampleCounts, type Step } from '../src/lib/quantum';
import { periodFindingDistribution, postProcess, order, convergents } from '../src/lib/shor';

const TOL = 1e-9;

function expectSameState(n: number, got: QState, want: number[][]) {
  const d = got.dense();
  expect(d.length).toBe(1 << n);
  for (let k = 0; k < d.length; k++) {
    expect(Math.abs(d[k][0] - want[k][0])).toBeLessThan(TOL);
    expect(Math.abs(d[k][1] - want[k][1])).toBeLessThan(TOL);
  }
}

describe('Motor, Qiskit ile birebir aynı durum vektörünü veriyor', () => {
  for (const [name, c] of Object.entries(ref.circuits)) {
    it(`adlandırılmış devre: ${name}`, () => {
      expectSameState(c.n, runCircuit(c.n, c.steps as Step[]), c.sv);
    });
  }
  ref.random.forEach((c, i) => {
    it(`rastgele devre #${i + 1} (${c.n} kübit, ${c.steps.length} kapı)`, () => {
      expectSameState(c.n, runCircuit(c.n, c.steps as Step[]), c.sv);
    });
  });
});

describe('Sürekli (animasyon) kapıları', () => {
  const mats: [string, number[], number[]][] = [['H', HN, GATES.H], ['X', XN, GATES.X], ['Z', ZN, GATES.Z]];
  for (const [name, N, M] of mats) {
    it(`rotGate(${name}, 1) tam olarak ${name} kapısı`, () => {
      const m = rotGate(N, 1);
      m.forEach((v, i) => expect(Math.abs(v - M[i])).toBeLessThan(1e-12));
    });
    it(`rotGate(${name}, t) her t için birim (unitary)`, () => {
      for (let t = 0; t <= 1; t += 0.05) {
        const s = QState.fromAmplitudes(1, [[0.6, 0.1], [0.3, Math.sqrt(1 - 0.37 - 0.09)]]);
        s.apply1(rotGate(N, t), 0);
        expect(Math.abs(s.norm() - 1)).toBeLessThan(1e-12);
      }
    });
  }
  it('rotGate(t=0) birim matris', () => {
    const m = rotGate(HN, 0);
    m.forEach((v, i) => expect(Math.abs(v - GATES.I[i])).toBeLessThan(1e-12));
  });
});

describe('Bloch vektörü ve korelasyonlar', () => {
  it('|0⟩ kuzey kutbu, |+⟩ +x, |+i⟩ +y', () => {
    const z = new QState(1).bloch(0);
    expect(z.x).toBeCloseTo(0, 12); expect(z.y).toBeCloseTo(0, 12); expect(z.z).toBeCloseTo(1, 12);
    const p = runCircuit(1, [{ t: 'H', q: [0] }]).bloch(0);
    expect(p.x).toBeCloseTo(1, 12); expect(p.z).toBeCloseTo(0, 12);
    const pi = runCircuit(1, [{ t: 'H', q: [0] }, { t: 'S', q: [0] }]).bloch(0);
    expect(pi.y).toBeCloseTo(1, 12);
  });
  it('Bell durumunda tek kübit Bloch vektörü sıfır, ZZ = XX = 1, YY = −1', () => {
    const b = runCircuit(2, [{ t: 'H', q: [0] }, { t: 'CX', q: [0, 1] }]);
    const v = b.bloch(0);
    expect(Math.hypot(v.x, v.y, v.z)).toBeLessThan(1e-12);
    const c = b.corr(0, 1);
    expect(c.zz).toBeCloseTo(1, 12); expect(c.xx).toBeCloseTo(1, 12); expect(c.yy).toBeCloseTo(-1, 12);
    expect(b.connectedCorrelation(0, 1)).toBeCloseTo(1, 12);
  });
  it('çarpım durumunda bağlı korelasyon sıfır', () => {
    const s = runCircuit(2, [{ t: 'H', q: [0] }, { t: 'H', q: [1] }, { t: 'T', q: [1] }]);
    expect(s.connectedCorrelation(0, 1)).toBeLessThan(1e-12);
  });
});

describe('20 kübitlik GHZ (seyrek gösterim)', () => {
  it('sadece iki terim, her biri ½ olasılık', () => {
    const steps: Step[] = [{ t: 'H', q: [0] }];
    for (let i = 0; i < 19; i++) steps.push({ t: 'CX', q: [i, i + 1] });
    const s = runCircuit(20, steps);
    expect(s.a.size).toBe(2);
    expect(s.prob(0)).toBeCloseTo(0.5, 12);
    expect(s.prob((1 << 20) - 1)).toBeCloseTo(0.5, 12);
  });
});

describe('Ölçüm', () => {
  it('örnekleme istatistiği olasılıklarla uyumlu (Bell, 20 000 atış)', () => {
    const s = runCircuit(2, [{ t: 'H', q: [0] }, { t: 'CX', q: [0, 1] }]);
    const c = sampleCounts(s, 20000, mulberry32(7));
    expect(c['01'] || 0).toBe(0); expect(c['10'] || 0).toBe(0);
    expect(Math.abs(c['00'] / 20000 - 0.5)).toBeLessThan(0.02);
  });
  it('tek kübit ölçümü durumu çöktürür ve normu korur', () => {
    const s = runCircuit(3, [{ t: 'H', q: [0] }, { t: 'CX', q: [0, 1] }, { t: 'H', q: [2] }]);
    const r = s.measureQubit(1, mulberry32(3));
    expect(Math.abs(s.norm() - 1)).toBeLessThan(1e-12);
    expect(s.bloch(0).z).toBeCloseTo(r ? -1 : 1, 12);
  });
  it('kapı olmayan adımlar (LOSS, M…) durumu değiştirmez', () => {
    const s = runCircuit(2, [{ t: 'H', q: [0] }]);
    const before = JSON.stringify(s.dense());
    applyStep(s, { t: 'LOSS', q: [1] });
    expect(JSON.stringify(s.dense())).toBe(before);
  });
});

describe('Shor periyot bulma: analitik formül = Qiskit devresi', () => {
  for (const c of ref.shor) {
    it(`N=${c.N}, a=${c.a}, t=${c.t}`, () => {
      const P = periodFindingDistribution(c.N, c.a, c.t);
      expect(P.length).toBe(c.probs.length);
      let sum = 0;
      for (let y = 0; y < P.length; y++) { expect(Math.abs(P[y] - c.probs[y])).toBeLessThan(1e-9); sum += P[y]; }
      expect(sum).toBeCloseTo(1, 9);
    });
  }
  it('mertebe ve sürekli kesirler', () => {
    expect(order(7, 15)).toBe(4);
    expect(order(2, 21)).toBe(6);
    expect(convergents(192, 256).map(([, q]) => q)).toContain(4);
  });
  it('N=15, a=7, y=64 → r=4 → 3 × 5', () => {
    const o = postProcess(15, 7, 64, 8);
    expect(o.r).toBe(4);
    expect(o.factors?.slice().sort((a, b) => a - b)).toEqual([3, 5]);
  });
  it('y=0 bilgi taşımaz', () => {
    expect(postProcess(15, 7, 0, 8).factors).toBeNull();
  });
  it('son işlem periyodu kaba kuvvetle aramaz', () => {
    // y = 128 → 1/2: payda 2, katı 4 = r (k ≤ ⌈log₂15⌉ = 4)
    expect(postProcess(15, 7, 128, 8)).toMatchObject({ s: 2, r: 4, code: 'ok' });
    // y = 1: en iyi yaklaşım 0/1 → hiçbir bilgi yok; eski sürüm burada r'yi kaba kuvvetle bulurdu
    const o = postProcess(15, 7, 1, 8);
    expect(o.r).toBeNull();
    expect(o.code).toBe('noperiod');
    // N = 21, a = 2 (r = 6): tepeler 43, 85, 128, 171, 213
    for (const y of [43, 85, 128, 171, 213]) expect(postProcess(21, 2, y, 10 - 2).r).toBe(6);
  });
});

import { fmtAmp, dirac } from '../src/lib/quantum';
describe('Gösterim', () => {
  it('saf sanal genlikler okunur yazılır', () => {
    expect(fmtAmp(0, Math.SQRT1_2).text).toBe('i/√2');
    expect(fmtAmp(0, -0.5)).toEqual({ sign: '−', text: 'i/2' });
    expect(fmtAmp(0, 1).text).toBe('i');
  });
  it('Bell durumunun Dirac gösterimi', () => {
    expect(dirac(runCircuit(2, [{ t: 'H', q: [0] }, { t: 'CX', q: [0, 1] }]))).toBe('1/√2|00⟩ + 1/√2|11⟩');
  });
});
