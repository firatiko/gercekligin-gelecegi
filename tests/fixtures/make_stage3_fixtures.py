"""
Aşama 3 laboratuvarları için Qiskit / Qiskit Aer referans çıktıları üretir:
  - Gürültü (src/lib/noise.ts): DensityMatrix + Aer'in thermal_relaxation_error ve depolarizing_error kanalları
  - QEC (src/lib/qec.ts): Pauli nesneleriyle stabilizör denetimi, kaba kuvvetle kod mesafesi ve en düşük ağırlıklı düzeltmeler
  - Lazer (src/lib/laser.ts): Rabi ve Ramsey için sayısal zaman evrimi (expm) ve Aer faz sönümü kanalı

Sitedeki TypeScript kodu bu dosyanın çıktısıyla (stage3_reference.json) vitest'te karşılaştırılır.

Çalıştırma:  python3 tests/fixtures/make_stage3_fixtures.py
Gereken:     pip install qiskit qiskit-aer numpy scipy
"""
import json, itertools, pathlib
import numpy as np
from scipy.linalg import expm
import qiskit, qiskit_aer
from qiskit import QuantumCircuit
from qiskit.quantum_info import DensityMatrix, Statevector, Pauli, Operator, state_fidelity, partial_trace
from qiskit_aer.noise import thermal_relaxation_error, depolarizing_error, phase_damping_error, ReadoutError

OUT = pathlib.Path(__file__).parent

# ---------------------------------------------------------------- gürültü
def noisy_reference(nq, gates, timeUs, t1Us, t2Us, depol, readout):
    """noise.ts ile aynı adım modeli, bağımsız kanallar: her kapıdan sonra depolarizasyon
    (Nielsen p ↔ Qiskit λ = 4p/3), ardından her kübite T1/T2 (Aer thermal_relaxation_error)."""
    t2 = min(t2Us, 2 * t1Us)
    ideal = Statevector.from_label('0' * nq)
    rho = DensityMatrix.from_label('0' * nq)
    dep = depolarizing_error(4 * depol / 3, 1).to_quantumchannel() if depol > 0 else None

    def relax(r, dt):
        if dt <= 0:
            return r
        ch = thermal_relaxation_error(t1Us, t2, dt).to_quantumchannel()
        for q in range(nq):
            r = r.evolve(ch, [q])
        return r

    if not gates:
        rho = relax(rho, timeUs)
    else:
        dt = timeUs / len(gates)
        for g in gates:
            qc = QuantumCircuit(nq)
            if g == 'CNOT':
                qc.cx(0, 1)
            else:
                getattr(qc, g.lower())(0)
            ideal = ideal.evolve(qc)
            rho = rho.evolve(qc)
            if dep is not None:
                for q in ([0, 1] if g == 'CNOT' else [0]):
                    rho = rho.evolve(dep, [q])
            rho = relax(rho, dt)

    # Simetrik okuma hatası: her kübit için Aer ReadoutError karışıklık matrisi
    ro = ReadoutError([[1 - readout, readout], [readout, 1 - readout]]).probabilities  # [gerçek][okunan]
    M = np.array([[1.0]])
    for _ in range(nq):
        M = np.kron(ro, M)  # küçük-endian: q0 en sağda
    p_raw = np.real(np.diag(rho.data))
    probs = M.T @ p_raw

    def bloch(r, q):
        red = partial_trace(r, [k for k in range(nq) if k != q]) if nq > 1 else r
        return [float(np.real(red.expectation_value(Pauli(P)))) for P in 'XYZ']

    ideal_dm = DensityMatrix(ideal)
    return {
        'nq': nq, 'gates': gates,
        'params': dict(timeUs=timeUs, t1Us=t1Us, t2Us=t2Us, depol=depol, readout=readout),
        't2Effective': t2,
        'rho': [[[float(np.real(z)), float(np.imag(z))] for z in row] for row in rho.data],
        'probsIdeal': [float(x) for x in np.real(np.diag(ideal_dm.data))],
        'probsNoisy': [float(x) for x in probs],
        'fidelity': float(state_fidelity(ideal, rho)),
        'purity': float(np.real(rho.purity())),
        'blochIdeal': [bloch(ideal_dm, q) for q in range(nq)],
        'blochNoisy': [bloch(rho, q) for q in range(nq)],
    }

NOISE_CASES = [
    (1, ['H'], 30, 50, 40, 0.0, 0.0),
    (1, ['X', 'H', 'T'], 20, 60, 70, 0.02, 0.03),
    (1, ['H', 'S'], 10, 100, 80, 0.01, 0.0),          # eşevrelilik sanal kısımda
    (1, [], 50, 40, 30, 0.0, 0.05),                    # kapısız bekleme dalı
    (1, ['X'], 80, 100, 150, 0.0, 0.0),                # saf T1 gevşemesi
    (1, ['H', 'Z', 'H'], 40, 100, 80, 0.02, 0.01),     # laboratuvar varsayılanına yakın
    (1, ['H'], 50, 50, 200, 0.0, 0.0),                 # T2 > 2T1 → sınıra çekilir
    (1, ['H'], 60, 50, 100, 0.0, 0.0),                 # T2 = 2T1 → saf faz bozulması yok
    (1, ['X'], 0, 100, 80, 0.1, 0.0),                  # t = 0: yalnızca depolarizasyon
    (2, ['H', 'CNOT'], 15, 80, 50, 0.01, 0.02),
    (2, ['H', 'S', 'CNOT', 'H', 'T'], 40, 30, 45, 0.05, 0.04),
    (2, ['H', 'CNOT', 'CNOT', 'X'], 200, 300, 150, 0.30, 0.15),  # kaydırıcıların uç değerleri
]
noise = [noisy_reference(*c) for c in NOISE_CASES]

# ---------------------------------------------------------------- QEC
# Döndürülmüş d=3 yüzey kodu; veri kübitleri 3×3 ızgarada r*3+c (src/lib/qec.ts ile aynı yerleşim)
Z_STABS = [[0, 1, 3, 4], [4, 5, 7, 8], [1, 2], [6, 7]]
X_STABS = [[1, 2, 4, 5], [3, 4, 6, 7], [0, 3], [5, 8]]
LOGICAL_X, LOGICAL_Z = [0, 1, 2], [0, 3, 6]
N = 9

def pauli(kind, qs):
    lab = ['I'] * N
    for q in qs:
        lab[N - 1 - q] = kind   # Qiskit etiketi: en sağdaki karakter q0
    return Pauli(''.join(lab))

stabs = [pauli('Z', s) for s in Z_STABS] + [pauli('X', s) for s in X_STABS]
XL, ZL = pauli('X', LOGICAL_X), pauli('Z', LOGICAL_Z)
assert all(a.commutes(b) for a in stabs for b in stabs), 'stabilizörler komüte etmeli'
assert all(s.commutes(XL) and s.commutes(ZL) for s in stabs), 'mantıksal operatörler stabilizörlerle komüte etmeli'
assert not XL.commutes(ZL), 'X_L ve Z_L anti-komüte etmeli'

def symp(p):
    return np.concatenate([p.x, p.z]).astype(np.uint8)

def gf2_rank(rows):
    M = np.array(rows, dtype=np.uint8) % 2
    r = 0
    for c in range(M.shape[1]):
        piv = next((i for i in range(r, M.shape[0]) if M[i, c]), None)
        if piv is None:
            continue
        M[[r, piv]] = M[[piv, r]]
        for i in range(M.shape[0]):
            if i != r and M[i, c]:
                M[i] ^= M[r]
        r += 1
    return r

S = [symp(s) for s in stabs]
rank_stabs = gf2_rank(S)
assert rank_stabs == 8, '9 kübit, 1 mantıksal kübit → 8 bağımsız üreteç'
assert gf2_rank(S + [symp(XL)]) == 9 and gf2_rank(S + [symp(ZL)]) == 9, 'mantıksal operatörler stabilizör grubunda olmamalı'

# Kod mesafesi: stabilizörlerle komüte eden ama gruba ait olmayan en düşük ağırlıklı Pauli (4^9 kaba kuvvet)
Smat = np.array(S, dtype=np.int64)
def in_group(v):
    return gf2_rank(S + [v]) == rank_stabs
distance = None
for w in range(1, N + 1):
    found = False
    for qs in itertools.combinations(range(N), w):
        for kinds in itertools.product('XYZ', repeat=w):
            lab = ['I'] * N
            for q, k in zip(qs, kinds):
                lab[N - 1 - q] = k
            P = Pauli(''.join(lab))
            if all(P.commutes(s) for s in stabs) and not in_group(symp(P)):
                found = True
                break
        if found:
            break
    if found:
        distance = w
        break
assert distance == 3

def syndrome(err: Pauli, group):
    return [0 if err.commutes(s) else 1 for s in group]

zg = [pauli('Z', s) for s in Z_STABS]
xg = [pauli('X', s) for s in X_STABS]
# Her sendrom için en düşük düzeltme ağırlığı (X hataları Z-stabilizörleriyle, Z hataları X-stabilizörleriyle)
def min_weights(kind, group):
    best = {}
    for bits in itertools.product([0, 1], repeat=N):
        qs = [q for q in range(N) if bits[q]]
        key = ''.join(map(str, syndrome(pauli(kind, qs), group)))
        best[key] = min(best.get(key, 99), len(qs))
    return best

rng = np.random.default_rng(7)
random_errors = [[int(b) for b in rng.integers(0, 2, N)] for _ in range(40)]
qec = {
    'Z_STABS': Z_STABS, 'X_STABS': X_STABS, 'LOGICAL_X': LOGICAL_X, 'LOGICAL_Z': LOGICAL_Z,
    'rank': rank_stabs, 'distance': distance,
    'minWeightX': min_weights('X', zg),
    'minWeightZ': min_weights('Z', xg),
    'randomErrors': [
        {'e': e,
         'synX': syndrome(pauli('X', [q for q in range(N) if e[q]]), zg),
         'synZ': syndrome(pauli('Z', [q for q in range(N) if e[q]]), xg),
         # Hata ile Z_L / X_L'nin anti-komütasyonu: mantıksal parite
         'parX': 0 if pauli('X', [q for q in range(N) if e[q]]).commutes(ZL) else 1,
         'parZ': 0 if pauli('Z', [q for q in range(N) if e[q]]).commutes(XL) else 1}
        for e in random_errors
    ],
}

# ---------------------------------------------------------------- lazer
X = np.array([[0, 1], [1, 0]], dtype=complex)
Z = np.array([[1, 0], [0, -1]], dtype=complex)

def rabi_p1(omega, delta, t):
    # Dönen çerçevede H = (Ω/2)·X + (Δ/2)·Z  (ħ = 1, birimler: rad/µs ve µs)
    U = Operator(expm(-1j * t * (omega / 2 * X + delta / 2 * Z)))
    return float(Statevector.from_label('0').evolve(U).probabilities()[1])

def ramsey_p1(delta, t2s, tau):
    # π/2 — serbest evrim (Δ ile faz birikimi + T2* faz sönümü) — π/2
    qc = QuantumCircuit(1); qc.rx(np.pi / 2, 0)
    rho = DensityMatrix.from_label('0').evolve(qc)
    rho = rho.evolve(Operator(expm(-1j * tau * delta / 2 * Z)))
    lam = 1 - np.exp(-2 * tau / t2s)   # köşegen dışı terim √(1−λ) = e^(−τ/T2*) ile çarpılır
    if lam > 0:
        rho = rho.evolve(phase_damping_error(lam).to_quantumchannel())
    rho = rho.evolve(qc)
    return float(np.real(rho.data[1, 1]))

TWO_PI = 2 * np.pi
laser = {
    'rabi': [{'omega': o, 'delta': d, 't': t, 'p1': rabi_p1(o, d, t)}
             for o, d, t in [(TWO_PI, 0, 0.5), (TWO_PI, 0, 0.25), (TWO_PI * 0.7, TWO_PI * 0.4, 1.3),
                             (3, 4, np.pi / 5), (TWO_PI * 2.5, -TWO_PI * 2.0, 2.71), (TWO_PI * 0.2, TWO_PI * 1.9, 0.9)]],
    'ramsey': [{'delta': d, 't2': t2, 'tau': tau, 'p1': ramsey_p1(d, t2, tau)}
               for d, t2, tau in [(TWO_PI * 0.8, 1.8, 0.0), (TWO_PI * 0.8, 1.8, 0.37), (TWO_PI * 0.8, 1.8, 1.9),
                                  (0.0, 1.8, 1.0), (-TWO_PI * 1.3, 0.6, 0.45), (TWO_PI * 2.0, 5.0, 2.95)]],
}

(OUT / 'stage3_reference.json').write_text(json.dumps({
    'qiskit_version': qiskit.__version__,
    'qiskit_aer_version': qiskit_aer.__version__,
    'noise': noise, 'qec': qec, 'laser': laser,
}))
print('yazıldı:', OUT / 'stage3_reference.json', 'qiskit', qiskit.__version__, 'aer', qiskit_aer.__version__, '· kod mesafesi', distance)
