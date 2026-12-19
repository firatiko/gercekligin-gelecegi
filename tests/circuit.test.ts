import { describe, it, expect } from 'vitest';
import { encode, decode, toSteps, toQiskit, fmtAngle, PRESETS } from '../src/lib/circuit';
import { runCircuit } from '../src/lib/quantum';

describe('Devre laboratuvarı veri modeli', () => {
  it('kodla ↔ çöz gidiş-dönüş', () => {
    for (const s of Object.values(PRESETS)) {
      const c = decode(s)!;
      expect(c).not.toBeNull();
      expect(decode(encode(c))).toEqual(c);
    }
  });
  it('geçersiz girdiyi reddeder ya da ayıklar', () => {
    expect(decode('9;H:0:0')).toBeNull();
    expect(decode('abc')).toBeNull();
    expect(decode('2;H:0:5,CX:1:0:0,ZZ:0:0,H:0:1')!.gates).toEqual([{ g: 'H', col: 0, q: [1] }]);
  });
  it('Bell hazır devresi Bell durumunu verir', () => {
    const c = decode(PRESETS.bell)!, st = runCircuit(c.n, toSteps(c));
    expect(st.prob(0)).toBeCloseTo(0.5, 12); expect(st.prob(3)).toBeCloseTo(0.5, 12);
  });
  it('Grover hazır devresi |11⟩ bulur', () => {
    const c = decode(PRESETS.grover)!;
    expect(runCircuit(c.n, toSteps(c)).prob(3)).toBeCloseTo(1, 12);
  });
  it('açı biçimi', () => {
    expect(fmtAngle(Math.PI / 2)).toBe('π/2'); expect(fmtAngle(-Math.PI / 4)).toBe('-π/4'); expect(fmtAngle(3 * Math.PI / 4)).toBe('3π/4'); expect(fmtAngle(0.5)).toBe('0.5000');
  });
  it('Qiskit kodu üretir', () => {
    const code = toQiskit(decode(PRESETS.rotation)!);
    expect(code).toContain('qc.ry(np.pi/3, 0)'); expect(code).toContain('qc.rz(np.pi/2, 0)'); expect(code).toContain('import numpy as np');
  });
});
