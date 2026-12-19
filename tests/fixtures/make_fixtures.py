"""
Qiskit ile referans çıktılar üretir. Sitedeki JavaScript motoru (src/lib/quantum.ts,
src/lib/shor.ts) bu dosyaların çıktısıyla vitest'te karşılaştırılır.

Çalıştırma:  python3 tests/fixtures/make_fixtures.py
Gereken:     pip install qiskit numpy
"""
import json, random, math, pathlib
import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector
from qiskit.circuit.library import UnitaryGate, QFTGate
import qiskit

OUT = pathlib.Path(__file__).parent

def to_qc(n, steps):
    """Sitenin adım biçimini Qiskit devresine çevirir. DIFFUSE adımı (2|s⟩⟨s|−I) devrede
    H·X·MCZ·X·H olarak kurulur; bu −1 global faz farkı yaratır, karşılaştırma bunu hesaba katar."""
    qc = QuantumCircuit(n)
    gphase = 0
    for st in steps:
        t = st["t"]; th = st.get("theta", 0)
        pairs = st.get("pairs") or ([st["q"]] if "q" in st and t in ("CX", "CZ", "CP", "SWAP") else None)
        if t in ("H", "X", "Y", "Z", "S", "T"):
            for q in st["q"]: getattr(qc, t.lower())(q)
        elif t in ("RX", "RY", "RZ"):
            for q in st["q"]: getattr(qc, t.lower())(th, q)
        elif t == "P":
            for q in st["q"]: qc.p(th, q)
        elif t == "CX":
            for c, g in pairs: qc.cx(c, g)
        elif t == "CZ":
            for c, g in pairs: qc.cz(c, g)
        elif t == "CP":
            for c, g in pairs: qc.cp(th, c, g)
        elif t == "SWAP":
            for a, b in pairs: qc.swap(a, b)
        elif t == "MCZ":
            qs = st["q"]; qc.h(qs[-1]); qc.mcx(qs[:-1], qs[-1]); qc.h(qs[-1])
        elif t == "ORACLE":
            qs = st["q"]
            for m in st["marked"]:
                zeros = [q for i, q in enumerate(qs) if not (m >> i) & 1]
                for q in zeros: qc.x(q)
                qc.h(qs[-1]); qc.mcx(qs[:-1], qs[-1]); qc.h(qs[-1])
                for q in zeros: qc.x(q)
        elif t == "DIFFUSE":
            qs = st["q"]
            for q in qs: qc.h(q)
            for q in qs: qc.x(q)
            qc.h(qs[-1]); qc.mcx(qs[:-1], qs[-1]); qc.h(qs[-1])
            for q in qs: qc.x(q)
            for q in qs: qc.h(q)
            gphase += math.pi
        elif t == "XORF":
            qs = st["q"]; tg = st["target"]
            for x, f in enumerate(st["table"]):
                if not f: continue
                zeros = [q for i, q in enumerate(qs) if not (x >> i) & 1]
                for q in zeros: qc.x(q)
                qc.mcx(qs, tg)
                for q in zeros: qc.x(q)
        elif t in ("QFT", "IQFT"):
            g = QFTGate(len(st["q"]))
            qc.append(g if t == "QFT" else g.inverse(), st["q"])
    qc.global_phase += gphase   # DIFFUSE'un −1 global fazını geri al
    return qc

def sv(n, steps):
    v = Statevector(to_qc(n, steps)).data
    return [[float(x.real), float(x.imag)] for x in v]

named = {
    "superpozisyon": (1, [{"t": "H", "q": [0]}]),
    "girisim_HH": (1, [{"t": "H", "q": [0]}, {"t": "H", "q": [0]}]),
    "bell": (2, [{"t": "H", "q": [0]}, {"t": "CX", "q": [0, 1]}]),
    "ghz4": (4, [{"t": "H", "q": [0]}, {"t": "CX", "q": [0, 1]}, {"t": "CX", "q": [1, 2]}, {"t": "CX", "q": [2, 3]}]),
    "grover_11": (2, [{"t": "H", "q": [0, 1]}, {"t": "CZ", "q": [0, 1]}, {"t": "H", "q": [0, 1]}, {"t": "X", "q": [0, 1]},
                      {"t": "CZ", "q": [0, 1]}, {"t": "X", "q": [0, 1]}, {"t": "H", "q": [0, 1]}]),
    "faz_S_T": (1, [{"t": "H", "q": [0]}, {"t": "S", "q": [0]}, {"t": "T", "q": [0]}]),
}

rng = random.Random(20261130)
randoms = []
for i in range(30):
    n = rng.randint(2, 6)
    steps = []
    for _ in range(rng.randint(10, 30)):
        g = rng.choice(["H", "X", "Z", "S", "T", "CX", "CZ"])
        if g in ("CX", "CZ"):
            c, t = rng.sample(range(n), 2)
            steps.append({"t": g, "q": [c, t]})
        else:
            steps.append({"t": g, "q": [rng.randrange(n)]})
    randoms.append({"n": n, "steps": steps, "sv": sv(n, steps)})

circuits = {k: {"n": n, "steps": s, "sv": sv(n, s)} for k, (n, s) in named.items()}

# ---------------- Aşama 2: genişletilmiş kapı seti ----------------
from qiskit.quantum_info import SparsePauliOp
ext = []
for i in range(25):
    n = rng.randint(2, 5)
    steps = []
    for _ in range(rng.randint(10, 25)):
        g = rng.choice(["H", "X", "Y", "Z", "S", "T", "P", "RX", "RY", "RZ", "CX", "CZ", "CP", "SWAP"])
        if g in ("CX", "CZ", "CP", "SWAP"):
            c, t = rng.sample(range(n), 2); st = {"t": g, "q": [c, t]}
        else:
            st = {"t": g, "q": [rng.randrange(n)]}
        if g in ("P", "RX", "RY", "RZ", "CP"): st["theta"] = round(rng.uniform(-math.pi, math.pi), 6)
        steps.append(st)
    ext.append({"n": n, "steps": steps, "sv": sv(n, steps)})

def prep(n, seed):
    r = random.Random(seed); steps = []
    for _ in range(12):
        g = r.choice(["H", "RY", "RZ", "CX", "T"])
        if g == "CX":
            c, t = r.sample(range(n), 2); steps.append({"t": "CX", "q": [c, t]})
        else:
            st = {"t": g, "q": [r.randrange(n)]}
            if g in ("RY", "RZ"): st["theta"] = round(r.uniform(-3, 3), 6)
            steps.append(st)
    return steps

algo = {}
algo["qft"] = [
    {"n": 3, "steps": prep(3, 1) + [{"t": "QFT", "q": [0, 1, 2]}]},
    {"n": 4, "steps": prep(4, 2) + [{"t": "QFT", "q": [0, 1, 2, 3]}]},
    {"n": 4, "steps": prep(4, 3) + [{"t": "IQFT", "q": [1, 2, 3]}]},
    {"n": 4, "steps": [{"t": "X", "q": [0]}, {"t": "X", "q": [2]}, {"t": "QFT", "q": [0, 1, 2, 3]}]},
]
def grover(n, marked, k):
    q = list(range(n)); s = [{"t": "H", "q": q}]
    for _ in range(k): s += [{"t": "ORACLE", "q": q, "marked": marked}, {"t": "DIFFUSE", "q": q}]
    return s
algo["grover"] = [{"n": n, "steps": grover(n, m, k)} for (n, m, k) in [(3, [5], 1), (3, [5], 2), (4, [11], 1), (4, [11], 3), (4, [3, 12], 1), (5, [19], 4)]]
def dj(n, table):
    inp = list(range(n))
    return [{"t": "X", "q": [n]}, {"t": "H", "q": inp + [n]}, {"t": "XORF", "q": inp, "target": n, "table": table}, {"t": "H", "q": inp}]
algo["dj"] = [{"n": 4, "steps": dj(3, tb)} for tb in [[0]*8, [1]*8, [0,1,0,1,0,1,0,1], [0,1,1,0,1,0,0,1], [1,1,0,0,1,0,1,0]]]
def qpe(t, phi):
    cnt = list(range(t)); s = [{"t": "X", "q": [t]}, {"t": "H", "q": cnt}]
    for j in cnt: s.append({"t": "CP", "pairs": [[j, t]], "theta": 2 * math.pi * phi * 2 ** j})
    s.append({"t": "IQFT", "q": cnt}); return s
algo["qpe"] = [{"n": t + 1, "steps": qpe(t, phi)} for (t, phi) in [(4, 0.3125), (5, 1 / 3), (3, 0.2), (6, 0.7)]]
for group in algo.values():
    for c in group: c["sv"] = sv(c["n"], c["steps"])

# Pauli beklenen değerleri
pauli = []
for seed in range(6):
    n = 3; steps = prep(n, 100 + seed); psi = Statevector(to_qc(n, steps))
    ops = ["ZZI", "IXX", "YIY", "XYZ", "ZIZ", "IIY", "YYY", "XIX"]
    pauli.append({"n": n, "steps": steps, "ops": ops, "values": [float(psi.expectation_value(SparsePauliOp(o)).real) for o in ops]})

# QAOA (MaxCut): H, her kenar için RZZ(−γ), her kübit için RX(2β)
def qaoa_probs(n, edges, gammas, betas):
    qc = QuantumCircuit(n); qc.h(range(n))
    for g, b in zip(gammas, betas):
        for a, c in edges: qc.rzz(-g, a, c)
        for q in range(n): qc.rx(2 * b, q)
    return [float(p) for p in Statevector(qc).probabilities()]
qaoa = []
for (n, edges, gs, bs) in [(4, [[0,1],[1,2],[2,3],[3,0]], [0.8], [0.4]), (4, [[0,1],[1,2],[2,3],[3,0],[0,2]], [0.6, 1.1], [0.5, 0.2]), (5, [[0,1],[1,2],[2,3],[3,4],[4,0],[1,3]], [1.3], [-0.7])]:
    qaoa.append({"n": n, "edges": edges, "gammas": gs, "betas": bs, "probs": qaoa_probs(n, edges, gs, bs)})

# VQE: H = −J Z0Z1 − h (X0 + X1), ansatz RY(t0) q0, RY(t1) q1, CX(0,1)
vqe = []
for (t0, t1, J, h, ent) in [(0.3, -1.2, 1, 1, True), (2.1, 0.7, 1, 0.5, True), (-0.9, 2.5, 1, 2, True), (1.1, 1.1, 1, 1, False)]:
    qc = QuantumCircuit(2); qc.ry(t0, 0); qc.ry(t1, 1)
    if ent: qc.cx(0, 1)
    H = SparsePauliOp.from_list([("ZZ", -J), ("IX", -h), ("XI", -h)])
    vqe.append({"t0": t0, "t1": t1, "J": J, "h": h, "entangle": ent, "energy": float(Statevector(qc).expectation_value(H).real)})

# ---------------- Shor periyot bulma: Qiskit devresi ----------------
def shor_counts_distribution(N, a, t):
    w = math.ceil(math.log2(N))
    qc = QuantumCircuit(t + w)
    qc.x(t)  # çalışma yazmacı |1⟩
    for k in range(t):
        qc.h(k)
    dim = 2 ** w
    for k in range(t):
        mult = pow(a, 2 ** k, N)
        U = np.zeros((dim, dim))
        for x in range(dim):
            y = (mult * x) % N if x < N else x
            U[y, x] = 1
        qc.append(UnitaryGate(U).control(1), [k] + list(range(t, t + w)))
    qc.append(QFTGate(t).inverse(), list(range(t)))
    probs = Statevector(qc).probabilities(list(range(t)))
    return [float(p) for p in probs]

shor = []
for (N, a, t) in [(15, 7, 8), (15, 2, 8), (15, 11, 6), (21, 2, 10), (21, 5, 8)]:
    shor.append({"N": N, "a": a, "t": t, "probs": shor_counts_distribution(N, a, t)})

(OUT / "qiskit_reference.json").write_text(json.dumps({
    "qiskit_version": qiskit.__version__,
    "circuits": circuits,
    "random": randoms,
    "shor": shor,
    "extended": ext,
    "algo": algo,
    "pauli": pauli,
    "qaoa": qaoa,
    "vqe": vqe,
}))
print("yazıldı:", OUT / "qiskit_reference.json", "qiskit", qiskit.__version__)
