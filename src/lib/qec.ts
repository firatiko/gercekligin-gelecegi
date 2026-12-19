/**
 * Kuantum Hata Düzeltme (QEC) motoru:
 * - 3 kübitlik bit-çevirme tekrarlama kodu (d = 3)
 * - d = 3 döndürülmüş yüzey kodu (9 veri + 4 Z-sendromu + 4 X-sendromu)
 * - Minimum ağırlıklı kesin dekoder ve mantıksal X_L / Z_L kontrolü
 * - Yüzey kodu hata eşiği (threshold) ölçeklenme modeli (Fowler et al. 2012)
 */
export interface Stabilizer {
  id: string;
  qs: number[];
  x: number;
  y: number;
  poly: string;
}

export const Z_STABS: Stabilizer[] = [
  { id: 'Z0', qs: [0, 1, 3, 4], x: 115, y: 115, poly: '70,70 160,70 160,160 70,160' },
  { id: 'Z1', qs: [4, 5, 7, 8], x: 205, y: 205, poly: '160,160 250,160 250,250 160,250' },
  { id: 'Z2', qs: [1, 2],       x: 205, y: 44,  poly: '160,70 250,70 205,28' },
  { id: 'Z3', qs: [6, 7],       x: 115, y: 276, poly: '70,250 160,250 115,292' },
];

export const X_STABS: Stabilizer[] = [
  { id: 'X0', qs: [1, 2, 4, 5], x: 205, y: 115, poly: '160,70 250,70 250,160 160,160' },
  { id: 'X1', qs: [3, 4, 6, 7], x: 115, y: 205, poly: '70,160 160,160 160,250 70,250' },
  { id: 'X2', qs: [0, 3],       x: 44,  y: 115, poly: '70,70 70,160 28,115' },
  { id: 'X3', qs: [5, 8],       x: 276, y: 205, poly: '250,160 250,250 292,205' },
];

// Mantıksal operatörler: X_L = {0,1,2} (yatay), Z_L = {0,3,6} (dikey)
export const LOGICAL_X = [0, 1, 2];
export const LOGICAL_Z = [0, 3, 6];

export function repetitionSyndrome(err: [number, number, number]): [number, number] {
  return [err[0] ^ err[1], err[1] ^ err[2]];
}

export function decodeRepetition(err: [number, number, number]): { corrected: [number, number, number]; logicalFlip: boolean } {
  const [s0, s1] = repetitionSyndrome(err);
  const c: [number, number, number] = [err[0], err[1], err[2]];
  if (s0 && !s1) c[0] ^= 1;
  else if (s0 && s1) c[1] ^= 1;
  else if (!s0 && s1) c[2] ^= 1;
  return { corrected: c, logicalFlip: Boolean(c[0] && c[1] && c[2]) };
}

export function syndromeOf(vec: number[], stabs: Stabilizer[]): number[] {
  return stabs.map((s) => s.qs.reduce((acc, q) => acc ^ (vec[q] ? 1 : 0), 0));
}

export function decodeSurfaceMinWeight(targetSyn: number[], stabs: Stabilizer[]): number[] {
  const key = targetSyn.join('');
  if (key === '0000') return new Array(9).fill(0);
  for (let i = 0; i < 9; i++) {
    const v = new Array(9).fill(0);
    v[i] = 1;
    if (syndromeOf(v, stabs).join('') === key) return v;
  }
  for (let i = 0; i < 9; i++) {
    for (let j = i + 1; j < 9; j++) {
      const v = new Array(9).fill(0);
      v[i] = 1;
      v[j] = 1;
      if (syndromeOf(v, stabs).join('') === key) return v;
    }
  }
  return new Array(9).fill(0);
}

export function decodeSurface(errX: number[], errZ: number[]): {
  corrX: number[];
  corrZ: number[];
  logicalX: boolean;
  logicalZ: boolean;
} {
  const corrX = decodeSurfaceMinWeight(syndromeOf(errX, Z_STABS), Z_STABS);
  const corrZ = decodeSurfaceMinWeight(syndromeOf(errZ, X_STABS), X_STABS);
  const resX = errX.map((v, i) => (v ^ corrX[i]) & 1);
  const resZ = errZ.map((v, i) => (v ^ corrZ[i]) & 1);
  // X kalıntısı Z_L ile anti-komüte ediyorsa mantıksal X hatası vardır
  const logicalX = LOGICAL_Z.reduce((acc, q) => acc ^ resX[q], 0) === 1;
  // Z kalıntısı X_L ile anti-komüte ediyorsa mantıksal Z hatası vardır
  const logicalZ = LOGICAL_X.reduce((acc, q) => acc ^ resZ[q], 0) === 1;
  return { corrX, corrZ, logicalX, logicalZ };
}

/**
 * Yüzey kodu mantıksal hata ölçeklenmesi, eğitim amaçlı sadeleştirilmiş biçim: 0,1 · (p/p_th)^((d+1)/2), p_th = %1.
 * Fowler ve ark. (2012) Denk. 11: P_L ≅ 0,03 · (p/p_th)^((d+1)/2), kendi devre modeli için p_th ≈ %0,57.
 */
export function surfaceLogicalError(pPhysical: number, distance: number, pThreshold = 0.01): number {
  return Math.min(0.5, 0.1 * Math.pow(pPhysical / pThreshold, (distance + 1) / 2));
}

export function surfacePhysicalQubits(distance: number): number {
  return 2 * distance * distance - 1;
}
