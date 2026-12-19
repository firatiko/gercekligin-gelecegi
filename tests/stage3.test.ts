import { describe, it, expect } from 'vitest';
import { simulateNoisyCircuit, traceReal } from '../src/lib/noise';
import { Z_STABS, X_STABS, LOGICAL_X, LOGICAL_Z, decodeRepetition, decodeSurface, surfaceLogicalError } from '../src/lib/qec';
import { generalizedRabi, rabiP1, piPulseTime, ramseyP1 } from '../src/lib/laser';
import { simulateBB84 } from '../src/lib/qkd';

describe('Aşama 3: Yoğunluk matrisi ve gürültü motoru (noise.ts)', () => {
  it('iz = 1 ve ideal durumda sadakat = 1, saflık = 1', () => {
    const r = simulateNoisyCircuit(2, ['H', 'CNOT'], { timeUs: 0, t1Us: 100, t2Us: 100, depol: 0, readout: 0 });
    expect(traceReal(r.rhoNoisy)).toBeCloseTo(1, 6);
    expect(r.fidelity).toBeCloseTo(1, 6);
    expect(r.purity).toBeCloseTo(1, 6);
  });

  it('T1 gevşemesi |1⟩ durumunu e^(-t/T1) ile |0⟩ yönüne indirir', () => {
    const r = simulateNoisyCircuit(1, ['X'], { timeUs: 100, t1Us: 100, t2Us: 200, depol: 0, readout: 0 });
    expect(r.probsNoisy[1]).toBeCloseTo(Math.exp(-1), 5);
    expect(r.probsNoisy[0]).toBeCloseTo(1 - Math.exp(-1), 5);
  });

  it('T2 > 2·T1 verildiğinde fiziksel sınır otomatik uygulanır', () => {
    const r = simulateNoisyCircuit(1, ['H'], { timeUs: 50, t1Us: 50, t2Us: 200, depol: 0, readout: 0 });
    expect(r.t2Clamped).toBe(true);
    expect(r.t2Effective).toBe(100);
    expect(r.tPhiUs).toBeNull();
  });

  it('Bell durumunda güçlü depolarizasyon saflığı 1/4 = 0.25 sınırına yaklaştırır', () => {
    const r = simulateNoisyCircuit(2, ['H', 'CNOT'], { timeUs: 0, t1Us: 100, t2Us: 100, depol: 0.75, readout: 0 });
    expect(r.purity).toBeGreaterThanOrEqual(0.25 - 1e-6);
    expect(r.purity).toBeLessThan(0.5);
  });
});

describe('Aşama 3: Kuantum hata düzeltme (qec.ts)', () => {
  it('3-kübit tekrarlama kodu tek hatayı kurtarır, iki hatada mantıksal çevirme yapar', () => {
    expect(decodeRepetition([0, 1, 0]).logicalFlip).toBe(false);
    expect(decodeRepetition([1, 1, 0]).logicalFlip).toBe(true);
  });

  it('d=3 döndürülmüş yüzey kodu stabilizörleri birbiriyle ve mantıksal operatörlerle komüte eder', () => {
    const overlap = (a: number[], b: number[]) => a.filter((x) => b.includes(x)).length;
    for (const z of Z_STABS) for (const x of X_STABS) expect(overlap(z.qs, x.qs) % 2).toBe(0);
    for (const z of Z_STABS) expect(overlap(z.qs, LOGICAL_X) % 2).toBe(0);
    for (const x of X_STABS) expect(overlap(x.qs, LOGICAL_Z) % 2).toBe(0);
    expect(overlap(LOGICAL_X, LOGICAL_Z) % 2).toBe(1);
  });

  it('d=3 yüzey kodu 9 veri kübitinin her birindeki tek X, Z ve Y hatasını kusursuz düzeltir', () => {
    for (let q = 0; q < 9; q++) {
      const e = new Array(9).fill(0);
      e[q] = 1;
      const rx = decodeSurface(e, new Array(9).fill(0));
      expect(rx.logicalX || rx.logicalZ).toBe(false);
      const rz = decodeSurface(new Array(9).fill(0), e);
      expect(rz.logicalX || rz.logicalZ).toBe(false);
      const ry = decodeSurface(e, e);
      expect(ry.logicalX || ry.logicalZ).toBe(false);
    }
  });

  it('hata eşiği altında (p < 0.01) daha büyük mesafe daha düşük mantıksal hata verir', () => {
    expect(surfaceLogicalError(0.002, 7)).toBeLessThan(surfaceLogicalError(0.002, 3));
    expect(surfaceLogicalError(0.02, 7)).toBeGreaterThan(surfaceLogicalError(0.02, 3));
  });
});

describe('Aşama 3: Lazer kontrol (laser.ts)', () => {
  it('rezonansta π darbesi %100 |1⟩, π/2 darbesi %50 |1⟩ verir', () => {
    const w = 2 * Math.PI;
    expect(rabiP1(piPulseTime(w), w, 0)).toBeCloseTo(1, 6);
    expect(rabiP1(piPulseTime(w) / 2, w, 0)).toBeCloseTo(0.5, 6);
  });

  it('rezonans sapması maksimum genliği (Ω / Ω_eff)² oranında azaltır', () => {
    const w = 3, d = 4;
    expect(generalizedRabi(w, d)).toBeCloseTo(5, 6);
    expect(rabiP1(Math.PI / 5, w, d)).toBeCloseTo(9 / 25, 6);
  });

  it('Ramsey saçakları τ = 0 anında 1, τ ≫ T2* iken 0.5 değerine sönümlenir', () => {
    expect(ramseyP1(0, 2, 1)).toBeCloseTo(1, 6);
    expect(ramseyP1(20, 2, 1)).toBeCloseTo(0.5, 5);
  });
});

describe('Aşama 3: BB84 QKD (qkd.ts)', () => {
  it('Eve yokken QBER = 0 ve kanal güvenli', () => {
    const r = simulateBB84(120, 0, 42);
    expect(r.qber).toBe(0);
    expect(r.secure).toBe(true);
    expect(r.siftedAlice).toBe(r.siftedBob);
  });

  it('tam dinleme (%100 Eve) altında QBER ≈ %25 ve kanal güvensiz', () => {
    const r = simulateBB84(2000, 1.0, 42);
    expect(r.qber).toBeGreaterThan(0.20);
    expect(r.qber).toBeLessThan(0.30);
    expect(r.secure).toBe(false);
  });
});
