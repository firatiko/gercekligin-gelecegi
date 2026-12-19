import { describe, it, expect } from 'vitest';
import ref from './fixtures/stage3_reference.json';
import { simulateNoisyCircuit, type GateName } from '../src/lib/noise';
import { Z_STABS, X_STABS, LOGICAL_X, LOGICAL_Z, syndromeOf, decodeSurfaceMinWeight, decodeSurface } from '../src/lib/qec';
import { rabiP1, ramseyP1 } from '../src/lib/laser';
import { simulateBB84 } from '../src/lib/qkd';

const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol;

describe(`Aşama 3 ↔ Qiskit ${ref.qiskit_version} / Aer ${ref.qiskit_aer_version}: gürültü motoru`, () => {
  for (const c of ref.noise) {
    const name = `${c.nq} kübit [${c.gates.join(' ') || 'bekleme'}] t=${c.params.timeUs} T1=${c.params.t1Us} T2=${c.params.t2Us} p=${c.params.depol} ro=${c.params.readout}`;
    it(name, () => {
      const r = simulateNoisyCircuit(c.nq as 1 | 2, c.gates as GateName[], c.params);
      expect(r.t2Effective).toBe(c.t2Effective);
      // Yoğunluk matrisinin her elemanı (gerçel ve sanal kısım)
      for (let i = 0; i < c.rho.length; i++)
        for (let j = 0; j < c.rho.length; j++) {
          expect(close(r.rhoNoisy[i][j][0], c.rho[i][j][0]), `Re ρ[${i}][${j}]`).toBe(true);
          expect(close(r.rhoNoisy[i][j][1], c.rho[i][j][1]), `Im ρ[${i}][${j}]`).toBe(true);
        }
      c.probsIdeal.forEach((p, k) => expect(close(r.probsIdeal[k], p), `ideal p${k}`).toBe(true));
      c.probsNoisy.forEach((p, k) => expect(close(r.probsNoisy[k], p), `gürültülü p${k}`).toBe(true));
      expect(close(r.fidelity, c.fidelity)).toBe(true);
      expect(close(r.purity, c.purity)).toBe(true);
      c.blochNoisy.forEach((v, q) => v.forEach((x, k) => expect(close(r.blochNoisy[q][k], x), `Bloch q${q}[${k}]`).toBe(true)));
      c.blochIdeal.forEach((v, q) => v.forEach((x, k) => expect(close(r.blochIdeal[q][k], x), `ideal Bloch q${q}[${k}]`).toBe(true)));
    });
  }
});

describe('Aşama 3 ↔ Qiskit: d=3 yüzey kodu', () => {
  it('stabilizör ve mantıksal operatör yerleşimi Qiskit ile doğrulanan yerleşimle aynı', () => {
    expect(Z_STABS.map((s) => s.qs)).toEqual(ref.qec.Z_STABS);
    expect(X_STABS.map((s) => s.qs)).toEqual(ref.qec.X_STABS);
    expect(LOGICAL_X).toEqual(ref.qec.LOGICAL_X);
    expect(LOGICAL_Z).toEqual(ref.qec.LOGICAL_Z);
    expect(ref.qec.rank).toBe(8);       // 8 bağımsız üreteç → 9 − 8 = 1 mantıksal kübit
    expect(ref.qec.distance).toBe(3);   // 4⁹ Pauli üzerinde kaba kuvvetle bulunan kod mesafesi
  });

  it('rastgele hatalarda sendromlar ve mantıksal pariteler Qiskit Pauli hesabıyla aynı', () => {
    for (const { e, synX, synZ, parX, parZ } of ref.qec.randomErrors) {
      expect(syndromeOf(e, Z_STABS)).toEqual(synX);
      expect(syndromeOf(e, X_STABS)).toEqual(synZ);
      expect(LOGICAL_Z.reduce((a, q) => a ^ e[q], 0)).toBe(parX);
      expect(LOGICAL_X.reduce((a, q) => a ^ e[q], 0)).toBe(parZ);
    }
  });

  it('kod-çözücü 16 sendromun her biri için en düşük ağırlıklı düzeltmeyi buluyor (X ve Z)', () => {
    for (const [stabs, table] of [[Z_STABS, ref.qec.minWeightX], [X_STABS, ref.qec.minWeightZ]] as const) {
      expect(Object.keys(table).length).toBe(16);
      for (const [key, w] of Object.entries(table)) {
        const syn = key.split('').map(Number);
        const corr = decodeSurfaceMinWeight(syn, stabs);
        expect(syndromeOf(corr, stabs), key).toEqual(syn);
        expect(corr.reduce((a, b) => a + b, 0), key).toBe(w);
      }
    }
  });

  it('düzeltme sonrası kalan hata her zaman sendromsuz (ya stabilizör ya mantıksal operatör)', () => {
    for (const { e } of ref.qec.randomErrors) {
      const zero = new Array(9).fill(0);
      const { corrX, corrZ } = decodeSurface(e, zero);
      expect(syndromeOf(e.map((v, i) => v ^ corrX[i]), Z_STABS)).toEqual([0, 0, 0, 0]);
      const r2 = decodeSurface(zero, e);
      expect(syndromeOf(e.map((v, i) => v ^ r2.corrZ[i]), X_STABS)).toEqual([0, 0, 0, 0]);
      expect(corrZ).toEqual(zero);
    }
  });
});

describe('Aşama 3 ↔ sayısal zaman evrimi: lazer kontrol', () => {
  it('genelleştirilmiş Rabi formülü expm(−iHt) ile aynı', () => {
    for (const c of ref.laser.rabi) expect(close(rabiP1(c.t, c.omega, c.delta), c.p1, 1e-10), JSON.stringify(c)).toBe(true);
  });
  it('Ramsey formülü π/2 – serbest evrim – Aer faz sönümü – π/2 dizisiyle aynı', () => {
    for (const c of ref.laser.ramsey) expect(close(ramseyP1(c.tau, c.delta, c.t2), c.p1, 1e-10), JSON.stringify(c)).toBe(true);
  });
});

describe('Aşama 3: BB84 istatistiği', () => {
  it('Eve fotonların f kadarını dinlerse beklenen QBER ≈ f/4', () => {
    for (const f of [0.2, 0.5, 0.8]) {
      const r = simulateBB84(20000, f, 11);
      expect(Math.abs(r.qber - f / 4), `f=${f}: QBER=${r.qber}`).toBeLessThan(0.015);
    }
  });
});
