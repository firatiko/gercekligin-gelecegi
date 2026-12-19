/**
 * Devre laboratuvarının veri modeli: kapı listesi ⇄ kısa metin (paylaşım/3D'ye aktarım) ⇄ motor adımları ⇄ Qiskit kodu.
 *
 * Metin biçimi:  "<n>;<G>:<sütun>:<q>[:<q2>][~<açı>],…"
 *   örnek: "2;H:0:0,CX:1:0:1"   →  2 kübit, sütun 0'da q0'a H, sütun 1'de q0 → q1 CNOT
 */
import type { Step } from './quantum';

export type GateName = 'H' | 'X' | 'Y' | 'Z' | 'S' | 'T' | 'RX' | 'RY' | 'RZ' | 'CX' | 'CZ' | 'SWAP';
export type Gate = { g: GateName; col: number; q: number[]; theta?: number };
export type Circuit = { n: number; gates: Gate[] };

export const SINGLE: GateName[] = ['H', 'X', 'Y', 'Z', 'S', 'T', 'RX', 'RY', 'RZ'];
export const DOUBLE: GateName[] = ['CX', 'CZ', 'SWAP'];
export const ROTATION = new Set<GateName>(['RX', 'RY', 'RZ']);
export const MAX_QUBITS = 5;
export const MAX_COLS = 16;

export function encode(c: Circuit): string {
  const parts = [...c.gates]
    .sort((a, b) => a.col - b.col || a.q[0] - b.q[0])
    .map((g) => `${g.g}:${g.col}:${g.q.join(':')}${g.theta !== undefined ? '~' + +g.theta.toFixed(6) : ''}`);
  return `${c.n};${parts.join(',')}`;
}

export function decode(s: string): Circuit | null {
  try {
    const [nStr, rest = ''] = s.split(';');
    const n = Math.round(+nStr);
    if (!(n >= 1 && n <= MAX_QUBITS)) return null;
    const gates: Gate[] = [];
    for (const tok of rest.split(',').filter(Boolean)) {
      const [main, th] = tok.split('~');
      const [g, col, ...qs] = main.split(':');
      const gate = g as GateName;
      if (![...SINGLE, ...DOUBLE].includes(gate)) continue;
      const q = qs.map((x) => Math.round(+x));
      const need = DOUBLE.includes(gate) ? 2 : 1;
      if (q.length !== need || q.some((x) => !(x >= 0 && x < n)) || (need === 2 && q[0] === q[1])) continue;
      const c = Math.round(+col);
      if (!(c >= 0 && c < MAX_COLS)) continue;
      const item: Gate = { g: gate, col: c, q };
      if (ROTATION.has(gate)) { const t = +th; item.theta = Number.isFinite(t) ? t : Math.PI / 2; }
      gates.push(item);
    }
    return { n, gates };
  } catch {
    return null;
  }
}

/** Sütun sırasına göre motor adımları (her kapı ayrı adım; aynı sütundaki kapılar zaten birbirinden bağımsızdır). */
export function toSteps(c: Circuit, uptoCol = Infinity): Step[] {
  return [...c.gates]
    .filter((g) => g.col <= uptoCol)
    .sort((a, b) => a.col - b.col || a.q[0] - b.q[0])
    .map((g): Step => (DOUBLE.includes(g.g) ? { t: g.g, pairs: [[g.q[0], g.q[1]]] } : { t: g.g, q: [g.q[0]], ...(g.theta !== undefined ? { theta: g.theta } : {}) }));
}

/** Açıyı okunur yaz: π katları için kesir, yoksa sayı */
export function fmtAngle(t: number): string {
  const r = t / Math.PI;
  for (const d of [1, 2, 3, 4, 6, 8]) {
    const k = Math.round(r * d);
    if (Math.abs(r * d - k) < 1e-6) {
      if (k === 0) return '0';
      const num = Math.abs(k) === 1 ? 'π' : `${Math.abs(k)}π`;
      return (k < 0 ? '-' : '') + (d === 1 ? num : `${num}/${d}`);
    }
  }
  return t.toFixed(4);
}
const pyAngle = (t: number) => fmtAngle(t).replace(/(\d*)π/, (_, k) => (k ? `${k}*np.pi` : 'np.pi'));

export function toQiskit(c: Circuit, lang: 'tr' | 'en' = 'tr'): string {
  const T = lang === 'en'
    ? { head: '# Circuit from the lab', meas: '# Probabilities (exact)', order: "# Qiskit order: the rightmost bit is q0, e.g. '01' means q1 = 0, q0 = 1", shots: '# 1000 shots' }
    : { head: '# Laboratuvardan gelen devre', meas: '# Olasılıklar (kesin)', order: "# Qiskit sırası: sağdaki bit q0, örneğin '01' → q1 = 0, q0 = 1", shots: '# 1000 atış' };
  const needNp = c.gates.some((g) => g.theta !== undefined);
  const L = [T.head, ...(needNp ? ['import numpy as np'] : []), 'from qiskit import QuantumCircuit', 'from qiskit.quantum_info import Statevector', 'from qiskit.primitives import StatevectorSampler', '', `qc = QuantumCircuit(${c.n})`];
  for (const g of [...c.gates].sort((a, b) => a.col - b.col || a.q[0] - b.q[0])) {
    const m = g.g.toLowerCase();
    if (g.theta !== undefined) L.push(`qc.${m}(${pyAngle(g.theta)}, ${g.q[0]})`);
    else L.push(`qc.${m}(${g.q.join(', ')})`);
  }
  L.push('', T.meas, T.order, lang === 'en' ? 'for state, p in Statevector(qc).probabilities_dict(decimals=4).items():' : 'for durum, p in Statevector(qc).probabilities_dict(decimals=4).items():', lang === 'en' ? '    print(state, p)' : '    print(durum, p)', '', T.shots, 'qc.measure_all()', 'print(StatevectorSampler().run([qc], shots=1000).result()[0].data.meas.get_counts())');
  return L.join('\n');
}

export const PRESETS: Record<string, string> = {
  empty: '2;',
  superposition: '1;H:0:0',
  interference: '1;H:0:0,H:1:0',
  bell: '2;H:0:0,CX:1:0:1',
  ghz: '3;H:0:0,CX:1:0:1,CX:2:1:2',
  grover: '2;H:0:0,H:0:1,CZ:1:0:1,H:2:0,H:2:1,X:3:0,X:3:1,CZ:4:0:1,X:5:0,X:5:1,H:6:0,H:6:1',
  kickback: '2;X:0:1,H:1:0,H:1:1,CX:2:0:1,H:3:0,H:3:1',
  rotation: '1;RY:0:0~1.047198,RZ:1:0~1.570796',
};
