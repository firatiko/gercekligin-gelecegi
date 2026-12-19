/**
 * BB84 Kuantum Anahtar Dağıtımı (QKD) protokolü simülasyonu.
 * Alice (+ / × bazları), isteğe bağlı dinleyici Eve (intercept-resend) ve Bob.
 */
export type Basis = '+' | '×';

export interface BB84Round {
  index: number;
  aliceBit: 0 | 1;
  aliceBasis: Basis;
  eveIntercepted: boolean;
  eveBasis: Basis | null;
  eveBit: 0 | 1 | null;
  bobBasis: Basis;
  bobBit: 0 | 1;
  basisMatch: boolean;
  error: boolean;
}

export interface BB84Result {
  rounds: BB84Round[];
  siftedCount: number;
  errorCount: number;
  qber: number;          // [0, 1]
  siftedAlice: string;
  siftedBob: string;
  secure: boolean;       // Shor–Preskill sınırı: QBER < 0.11
}

/** Deterministik Mulberry32 PRNG (test edilebilirlik için) */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function simulateBB84(nPhotons: number, eveRate: number, seed = 42): BB84Result {
  const rand = mulberry32(seed);
  const randBit = (): 0 | 1 => (rand() < 0.5 ? 0 : 1);
  const randBasis = (): Basis => (rand() < 0.5 ? '+' : '×');

  const rounds: BB84Round[] = [];
  let siftedCount = 0;
  let errorCount = 0;
  let siftedAlice = '';
  let siftedBob = '';

  for (let i = 0; i < nPhotons; i++) {
    const aliceBit = randBit();
    const aliceBasis = randBasis();
    let stateBit: 0 | 1 = aliceBit;
    let stateBasis: Basis = aliceBasis;

    const eveIntercepted = rand() < eveRate;
    let eveBasis: Basis | null = null;
    let eveBit: 0 | 1 | null = null;

    if (eveIntercepted) {
      eveBasis = randBasis();
      eveBit = eveBasis === stateBasis ? stateBit : randBit();
      // Eve ölçtüğü bazda yeni foton yollar (durum çöktü)
      stateBit = eveBit;
      stateBasis = eveBasis;
    }

    const bobBasis = randBasis();
    const bobBit: 0 | 1 = bobBasis === stateBasis ? stateBit : randBit();
    const basisMatch = aliceBasis === bobBasis;
    const error = basisMatch && aliceBit !== bobBit;

    if (basisMatch) {
      siftedCount++;
      siftedAlice += String(aliceBit);
      siftedBob += String(bobBit);
      if (error) errorCount++;
    }

    rounds.push({
      index: i + 1,
      aliceBit,
      aliceBasis,
      eveIntercepted,
      eveBasis,
      eveBit,
      bobBasis,
      bobBit,
      basisMatch,
      error,
    });
  }

  const qber = siftedCount > 0 ? errorCount / siftedCount : 0;
  return {
    rounds,
    siftedCount,
    errorCount,
    qber,
    siftedAlice,
    siftedBob,
    secure: qber < 0.11,
  };
}
