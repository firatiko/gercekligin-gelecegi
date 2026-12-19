"""'Qiskit ile dene' defterlerini üretir (tr + en).

Kullanım:  python3 scripts/make_notebooks.py [--run]
  --run  defterleri çalıştırıp çıktılarıyla kaydeder (qiskit, nbconvert, ipykernel gerekir)

Kod hücrelerinde «türkçe|english» kalıbı dile göre seçilir.
"""
import re, sys, shutil, pathlib
import nbformat as nbf

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = {'tr': ROOT / 'notebooks', 'en': ROOT / 'notebooks' / 'en'}


def pick(s, lang):
    # Her «…» parçasında tam olarak bir '|' olmalı; ket gösterimi (|0⟩) parçanın dışında kalmalı
    for m in re.finditer(r'«(.*?)»', s, flags=re.S):
        if m.group(1).count('|') != 1:
            raise ValueError(f"«türkçe|english» parçasında {m.group(1).count('|')} ayırıcı var: {m.group(0)[:80]}")
    return re.sub(r'«(.*?)\|(.*?)»', lambda m: m.group(1) if lang == 'tr' else m.group(2), s, flags=re.S)


def M(tr, en):
    return ('md', tr.strip('\n'), en.strip('\n'))


def C(code):
    return ('code', code.strip('\n'))


def intro(num, tr_title, en_title, tr_lesson, en_lesson, tr_goal, en_goal, extra=''):
    return M(f"""# {num} · {tr_title}

*Gerçekliğin Geleceği Quantum* · **{tr_lesson}** dersinin Qiskit defteri.

{tr_goal}

> Hücreleri yukarıdan aşağıya sırayla çalıştır (**Shift + Enter**). Google Colab'da açtıysan ilk hücre Qiskit'i kurar; bu yaklaşık 30 saniye sürer. Bilgisayarında çalıştırıyorsan Python 3.10 veya üstü gerekir.
""", f"""# {num} · {en_title}

*The Future of Reality: Quantum* · Qiskit notebook for the **{en_lesson}** lesson.

{en_goal}

> Run the cells from top to bottom (**Shift + Enter**). In Google Colab the first cell installs Qiskit; this takes about 30 seconds. On your own computer you need Python 3.10 or newer.
""")


def install(extra=''):
    return C(f'%pip install -q "qiskit>=2.0" {extra}'.strip())


def outro():
    return M("""---
Bu defterdeki açıklamalar [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), kod hücreleri [MIT](https://opensource.org/license/mit) lisanslıdır. Bir hata bulursan sitedeki **Hata bildir** bağlantısından bize yaz.""",
             """---
The explanations in this notebook are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), the code cells under [MIT](https://opensource.org/license/mit). If you find a mistake, tell us through the **Report an error** link on the site.""")


NB = {}

# ---------------------------------------------------------------- 01
NB['01-qubit'] = [
    intro('01', 'Kübit ve Bloch küresi', 'The qubit and the Bloch sphere', 'Kübit', 'The qubit',
          'Bu defterde bir kübitin durum vektörünü hesaplayacak, Bloch vektörünü bulacak ve kapıların küre üzerinde birer dönüş olduğunu sayılarla göreceksin.',
          'In this notebook you will compute the state vector of a qubit, find its Bloch vector and see with numbers that gates are rotations on the sphere.'),
    install(),
    C('''
import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector, SparsePauliOp

def bloch(sv):
    """«Tek kübitlik durumun Bloch vektörü: (⟨X⟩, ⟨Y⟩, ⟨Z⟩)|Bloch vector of a single-qubit state: (⟨X⟩, ⟨Y⟩, ⟨Z⟩)»"""
    return [round(float(np.real(sv.expectation_value(SparsePauliOp(p)))), 4) + 0.0 for p in "XYZ"]

psi0 = Statevector.from_label("0")
print(psi0)
print("Bloch:", bloch(psi0))     # «kuzey kutbu|north pole»: [0, 0, 1]
'''),
    M("""## Hadamard: kuzey kutbundan ekvatora

Hadamard kapısı |0⟩ durumunu (|0⟩ + |1⟩)/√2 durumuna götürür. İki genlik de 1/√2 ≈ 0,707; ölçüm olasılıkları bunların karesi, yani %50 ve %50. Bloch vektörü (1, 0, 0): ok artık +x eksenini gösteriyor.""",
      """## Hadamard: from the north pole to the equator

The Hadamard gate takes |0⟩ to (|0⟩ + |1⟩)/√2. Both amplitudes are 1/√2 ≈ 0.707; the measurement probabilities are their squares, 50% and 50%. The Bloch vector is (1, 0, 0): the arrow now points along +x."""),
    C('''
qc = QuantumCircuit(1)
qc.h(0)
psi = Statevector(qc)
print(psi)                       # [0.707+0j, 0.707+0j]
print(psi.probabilities())       # [0.5, 0.5]
print("Bloch:", bloch(psi))      # [1, 0, 0]  →  |+⟩
qc.draw()
'''),
    M("""## Kapılar dönüşlerdir

`RY(θ)` kapısı oku x–z düzleminde θ açısı kadar döndürür. |0⟩'dan başlarsak Bloch vektörü (sin θ, 0, cos θ) olmalı. Qiskit'in sonucunu bu formülle karşılaştıralım:""",
      """## Gates are rotations

The `RY(θ)` gate rotates the arrow by an angle θ in the x–z plane. Starting from |0⟩ the Bloch vector should be (sin θ, 0, cos θ). Let us compare Qiskit's result with this formula:"""),
    C('''
for theta in np.linspace(0, np.pi, 5):
    qc = QuantumCircuit(1)
    qc.ry(theta, 0)
    formula = [float(round(np.sin(theta), 4)) + 0.0, 0.0, float(round(np.cos(theta), 4)) + 0.0]
    print(f"θ = {theta:.3f}   Qiskit: {bloch(Statevector(qc))}   «formül|formula»: {formula}")
'''),
    M("""## Faz: olasılıkta görünmez, Bloch küresinde görünür

Z, S ve T kapıları sadece |1⟩ genliğinin fazını değiştirir. Ölçüm olasılıkları aynı kalır, ama ok ekvator üzerinde z ekseni etrafında döner: Z 180°, S 90°, T 45°.""",
      """## Phase: invisible in the probabilities, visible on the Bloch sphere

The Z, S and T gates only change the phase of the |1⟩ amplitude. The measurement probabilities stay the same, but the arrow turns about the z axis along the equator: Z by 180°, S by 90°, T by 45°."""),
    C('''
for gate in ["z", "s", "t"]:
    qc = QuantumCircuit(1)
    qc.h(0)
    getattr(qc, gate)(0)
    sv = Statevector(qc)
    print(gate.upper(), "  «olasılıklar|probabilities»:", np.round(sv.probabilities(), 3), "  Bloch:", bloch(sv))
'''),
    M("""Qiskit Bloch küresini çizebilir de (bu hücre `matplotlib` kullanır; Colab'da hazır gelir):""",
      """Qiskit can also draw the Bloch sphere (this cell uses `matplotlib`, which is preinstalled in Colab):"""),
    C('''
from qiskit.visualization import plot_bloch_multivector

qc = QuantumCircuit(1)
qc.h(0)
qc.t(0)
plot_bloch_multivector(Statevector(qc), figsize=(3.2, 3.2))
'''),
    M("""## Alıştırmalar

1. (|0⟩ − |1⟩)/√2 durumunu (|−⟩) üreten **iki farklı** kapı dizisi bul. İpucu: Bloch vektörü (−1, 0, 0) olmalı.
2. (|0⟩ + i|1⟩)/√2 durumunu üret. Bloch vektörü ne olmalı?
3. `RX(π/2)` kapısını |0⟩'a uygularsan ok nereyi gösterir? Önce tahmin et, sonra hesapla.

Önce kendin dene; çözümler aşağıdaki hücrede.""",
      """## Exercises

1. Find **two different** gate sequences that produce (|0⟩ − |1⟩)/√2 (the state |−⟩). Hint: the Bloch vector must be (−1, 0, 0).
2. Produce (|0⟩ + i|1⟩)/√2. What should its Bloch vector be?
3. Where does the arrow point if you apply `RX(π/2)` to |0⟩? Guess first, then compute.

Try it yourself first; the solutions are in the cell below."""),
    C('''
# «Çözümler|Solutions»
a = QuantumCircuit(1); a.x(0); a.h(0)          # X «sonra|then» H
b = QuantumCircuit(1); b.h(0); b.z(0)          # H «sonra|then» Z
c = QuantumCircuit(1); c.h(0); c.s(0)          # H «sonra|then» S  →  (|0⟩ + i|1⟩)/√2
d = QuantumCircuit(1); d.rx(np.pi / 2, 0)
for name, q in [("X → H", a), ("H → Z", b), ("H → S", c), ("RX(π/2)", d)]:
    print(f"{name:8s}", bloch(Statevector(q)))
'''),
    outro(),
]

# ---------------------------------------------------------------- 02
NB['02-measurement'] = [
    intro('02', 'Ölçüm', 'Measurement', 'Ölçüm', 'Measurement',
          'Bu defterde Born kuralını sayılarla doğrulayacak, ölçümün istatistiksel doğasını ve ölçüm tabanının önemini göreceksin.',
          'In this notebook you will check the Born rule with numbers and see the statistical nature of measurement and why the measurement basis matters.'),
    install(),
    C('''
import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector
from qiskit.primitives import StatevectorSampler

def counts(qc, shots=1000, seed=None):
    return StatevectorSampler(seed=seed).run([qc], shots=shots).result()[0].data.meas.get_counts()
'''),
    M("""## Born kuralı

`RY(θ)` kapısından sonra |1⟩ ölçme olasılığı sin²(θ/2). θ = π/3 için bu tam olarak 1/4. Kesin olasılığı ve 1000 atışlık bir deneyi karşılaştıralım:""",
      """## The Born rule

After an `RY(θ)` gate the probability of measuring |1⟩ is sin²(θ/2). For θ = π/3 this is exactly 1/4. Let us compare the exact probability with a 1000-shot experiment:"""),
    C('''
theta = np.pi / 3
qc = QuantumCircuit(1)
qc.ry(theta, 0)
print("«kesin|exact»:", {str(k): round(float(v), 4) for k, v in Statevector(qc).probabilities_dict().items()}, "  sin²(θ/2) =", round(np.sin(theta / 2) ** 2, 4))

qc.measure_all()
print("«1000 atış|1000 shots»:", counts(qc, seed=7))
'''),
    M("""## İstatistiğin sınırı

N atışla tahmin edilen olasılığın tipik hatası (standart sapma) √(p(1−p)/N). Atış sayısını 100 kat artırmak hatayı sadece 10 kat azaltır.""",
      """## The limits of statistics

With N shots the typical error (standard deviation) of an estimated probability is √(p(1−p)/N). Increasing the number of shots 100 times reduces the error only 10 times."""),
    C('''
p = 0.25
for shots in [10, 100, 1000, 10000, 100000]:
    c = counts(qc, shots=shots, seed=1)
    est = c.get("1", 0) / shots
    print(f"N = {shots:6d}   «tahmin|estimate» = {est:.4f}   «hata|error» = {abs(est - p):.4f}   «beklenen tipik hata|expected typical error» ≈ {np.sqrt(p * (1 - p) / shots):.4f}")
'''),
    M("""## Ölçüm durumu çöktürür

Bir kübiti ölçüp hemen ardından aynı kübiti tekrar ölçersek iki sonuç her zaman aynıdır: ilk ölçümden sonra kübit artık süperpozisyonda değildir. Aşağıdaki devrede iki klasik bit var; sadece `00` ve `11` çıkar.""",
      """## Measurement collapses the state

If we measure a qubit and immediately measure it again, the two results are always the same: after the first measurement the qubit is no longer in superposition. The circuit below has two classical bits; only `00` and `11` appear."""),
    C('''
qc = QuantumCircuit(1, 2)
qc.h(0)
qc.measure(0, 0)
qc.measure(0, 1)
print(StatevectorSampler(seed=3).run([qc], shots=1000).result()[0].data.c.get_counts())
'''),
    M("""## Durumu "okuyamayız": taban seçimi

|+⟩ ve |−⟩ durumları z tabanında ölçüldüğünde aynı istatistiği verir (%50 / %50). Ölçümden önce bir H kapısı eklemek, ölçümü **x tabanında** yapmak demektir; o zaman iki durum kesin olarak ayırt edilir.""",
      """## We cannot "read" the state: choice of basis

Measured in the z basis, |+⟩ and |−⟩ give the same statistics (50% / 50%). Adding an H gate before the measurement means measuring in the **x basis**; then the two states can be told apart with certainty."""),
    C('''
for name, prep in [("|+⟩", lambda q: q.h(0)), ("|−⟩", lambda q: (q.x(0), q.h(0)))]:
    z = QuantumCircuit(1); prep(z); z.measure_all()
    x = QuantumCircuit(1); prep(x); x.h(0); x.measure_all()
    print(f"{name}   «z tabanı|z basis»: {counts(z)}   «x tabanı|x basis»: {counts(x)}")
'''),
    M("""## Alıştırmalar

1. |1⟩ ölçme olasılığı 0,9 olacak şekilde `RY` açısını bul ve 1000 atışla doğrula.
2. p = 0,5 olan bir olasılığı ±0,01 tipik hatayla ölçmek için kaç atış gerekir?
3. (|0⟩ + i|1⟩)/√2 durumunu x ve z tabanında ölçünce ne görürsün? Bu durumu kesin ayırt etmek için hangi tabanda ölçmek gerekir?""",
      """## Exercises

1. Find the `RY` angle that gives a probability of 0.9 for |1⟩ and check it with 1000 shots.
2. How many shots do you need to measure a probability of p = 0.5 with a typical error of ±0.01?
3. What do you see when you measure (|0⟩ + i|1⟩)/√2 in the x and z bases? In which basis do you have to measure it to identify it with certainty?"""),
    C('''
# «Çözümler|Solutions»
# 1) sin²(θ/2) = 0.9  →  θ = 2·arcsin(√0.9)
theta = 2 * np.arcsin(np.sqrt(0.9))
qc = QuantumCircuit(1); qc.ry(theta, 0); qc.measure_all()
print("1)", round(theta, 4), counts(qc, seed=11))

# 2) √(0.25 / N) = 0.01  →  N = 2500
print("2)", int(0.25 / 0.01 ** 2))

# 3) «y tabanı: önce S† sonra H uygula, sonra ölç|y basis: apply S† then H, then measure»
qc = QuantumCircuit(1); qc.h(0); qc.s(0); qc.sdg(0); qc.h(0); qc.measure_all()
print("3)", counts(qc, seed=2), "← «y tabanında her zaman 0|always 0 in the y basis»")
'''),
    outro(),
]

# ---------------------------------------------------------------- 03
NB['03-interference'] = [
    intro('03', 'Girişim', 'Interference', 'Girişim', 'Interference',
          'Bu defterde iki Hadamard kapısı arasındaki fazın sonucu nasıl belirlediğini hesaplayacak ve "hangi yol" bilgisinin girişimi nasıl yok ettiğini göreceksin.',
          'In this notebook you will compute how the phase between two Hadamard gates decides the result and see how "which-path" information destroys interference.'),
    install(),
    C('''
import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector, Operator
'''),
    M("""## İki kez Hadamard

H·H birim matristir: |0⟩ önce eşit süperpozisyona gider, ikinci H'den sonra kesin olarak |0⟩'a döner. |1⟩'e giden iki yolun genlikleri (+½ ve −½) birbirini götürür.""",
      """## Hadamard twice

H·H is the identity: |0⟩ first goes to an equal superposition and returns to |0⟩ with certainty after the second H. The amplitudes of the two paths to |1⟩ (+½ and −½) cancel."""),
    C('''
qc = QuantumCircuit(1)
qc.h(0)
qc.h(0)
print({str(k): round(float(v), 4) for k, v in Statevector(qc).probabilities_dict(decimals=6).items()})
print("H·H = I ?", Operator(qc).equiv(Operator(QuantumCircuit(1))))
'''),
    M("""## Fazı sen ayarla

İki H arasına bir faz kapısı P(φ) koyalım. Sonuçta |0⟩ olasılığı cos²(φ/2) olur: φ = 0'da yapıcı, φ = π'de yıkıcı girişim.""",
      """## Set the phase yourself

Put a phase gate P(φ) between the two H gates. The probability of |0⟩ becomes cos²(φ/2): constructive interference at φ = 0, destructive at φ = π."""),
    C('''
def p0(phi, which_path=False):
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.p(phi, 0)
    if which_path:
        qc.cx(0, 1)          # «yol bilgisini ikinci bir kübite kopyala|copy the path information to a second qubit»
    qc.h(0)
    return Statevector(qc).probabilities([0])[0]

for phi in np.linspace(0, 2 * np.pi, 9):
    print(f"φ = {phi:5.3f}   P(0) = {p0(phi):.4f}   cos²(φ/2) = {np.cos(phi / 2) ** 2:.4f}")
'''),
    M("""## "Hangi yol" bilgisi girişimi yok eder

Yukarıdaki fonksiyonda `which_path=True` olursa, kübitin hangi "yoldan" geçtiği (|0⟩ mı |1⟩ mi) bir CNOT ile ikinci bir kübite kopyalanır. Artık iki yol ayırt edilebilir olduğu için girişim olmaz ve φ ne olursa olsun P(0) = 0,5. Ortamın bir kübit hakkında bilgi "sızdırması" (dekoherans) tam olarak bu etkiyi yapar.""",
      """## "Which-path" information destroys interference

With `which_path=True` in the function above, a CNOT copies which "path" the qubit took (|0⟩ or |1⟩) to a second qubit. Now the two paths can be told apart, so there is no interference and P(0) = 0.5 whatever φ is. When the environment "leaks" information about a qubit (decoherence), it has exactly this effect."""),
    C('''
import matplotlib.pyplot as plt

phis = np.linspace(0, 2 * np.pi, 121)
plt.figure(figsize=(7, 3.2))
plt.plot(phis, [p0(f) for f in phis], label="«girişim|interference»")
plt.plot(phis, [p0(f, which_path=True) for f in phis], "--", label="«yol bilgisiyle|with path information»")
plt.xlabel("φ (rad)"); plt.ylabel("P(0)"); plt.ylim(-0.05, 1.05); plt.legend(); plt.grid(alpha=0.3)
plt.show()
'''),
    M("""## Alıştırmalar

1. P(0) = 0,75 olması için φ ne olmalı?
2. H·Z·H = X olduğunu `Operator(...).equiv(...)` ile göster.
3. H·S·S·H hangi kapıya eşittir? Neden?""",
      """## Exercises

1. Which φ gives P(0) = 0.75?
2. Show with `Operator(...).equiv(...)` that H·Z·H = X.
3. Which gate is H·S·S·H equal to? Why?"""),
    C('''
# «Çözümler|Solutions»
# 1) cos²(φ/2) = 0.75  →  φ = π/3
print("1)", round(p0(np.pi / 3), 4))

# 2)
hzh = QuantumCircuit(1); hzh.h(0); hzh.z(0); hzh.h(0)
x = QuantumCircuit(1); x.x(0)
print("2) HZH = X ?", Operator(hzh).equiv(Operator(x)))

# 3) S·S = Z, «dolayısıyla|so» H·S·S·H = H·Z·H = X
hssh = QuantumCircuit(1); hssh.h(0); hssh.s(0); hssh.s(0); hssh.h(0)
print("3) HSSH = X ?", Operator(hssh).equiv(Operator(x)))
'''),
    outro(),
]

# ---------------------------------------------------------------- 04
NB['04-entanglement'] = [
    intro('04', 'Dolanıklık', 'Entanglement', 'Dolanıklık', 'Entanglement',
          'Bu defterde Bell ve GHZ durumlarını kuracak, dolanık bir kübitin Bloch okunun neden kısaldığını hesaplayacak ve CHSH eşitsizliğinin kuantum mekaniğinde nasıl aşıldığını göreceksin.',
          'In this notebook you will build Bell and GHZ states, compute why the Bloch arrow of an entangled qubit shrinks and see how quantum mechanics violates the CHSH inequality.'),
    install(),
    C('''
import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector, SparsePauliOp, partial_trace
from qiskit.primitives import StatevectorSampler

def counts(qc, shots=1000, seed=None):
    return StatevectorSampler(seed=seed).run([qc], shots=shots).result()[0].data.meas.get_counts()
'''),
    M("""## Bell durumu

H ve ardından CNOT, iki kübiti (|00⟩ + |11⟩)/√2 durumuna getirir. Sonuçlar tek tek rastgele, ama her zaman birbirine eşit.""",
      """## The Bell state

H followed by CNOT puts two qubits into (|00⟩ + |11⟩)/√2. Individual results are random, but always equal to each other."""),
    C('''
bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
print(Statevector(bell).draw("text"))
m = bell.copy(); m.measure_all()
print(counts(m, seed=4))
bell.draw()
'''),
    M("""## Ok neden kısalıyor?

Dolanık bir çiftin tek bir kübitini tek başına tarif etmek için **indirgenmiş yoğunluk matrisini** kullanırız (diğer kübit üzerinden "iz alırız"). Bell durumunda bu matris I/2'dir: Bloch vektörü sıfır, saflık Tr(ρ²) = 0,5. Kübitin bilgisi tek başına değil, korelasyonda saklı.""",
      """## Why does the arrow shrink?

To describe one qubit of an entangled pair on its own we use its **reduced density matrix** (we "trace out" the other qubit). For the Bell state this matrix is I/2: the Bloch vector is zero and the purity Tr(ρ²) is 0.5. The qubit's information is not in the qubit alone but in the correlation."""),
    C('''
rho0 = partial_trace(Statevector(bell), [1])     # «q1 üzerinden iz al|trace out q1»
print(np.round(rho0.data, 3))
print("«saflık|purity» Tr(ρ²) =", round(float(np.real(rho0.purity())), 3))
print("Bloch:", [round(float(np.real(np.trace(rho0.data @ SparsePauliOp(p).to_matrix()))), 3) + 0.0 for p in "XYZ"])
'''),
    M("""## Dört Bell durumu ve GHZ

Bell devresine |00⟩ yerine |01⟩, |10⟩ ya da |11⟩ ile başlamak (yani önce X kapıları eklemek) dört Bell durumunun hepsini verir. CNOT'ları zincirleyerek dolanıklığı daha fazla kübite yayabiliriz: GHZ durumu (|000⟩ + |111⟩)/√2.""",
      """## The four Bell states and GHZ

Starting the Bell circuit from |01⟩, |10⟩ or |11⟩ instead of |00⟩ (that is, adding X gates first) gives all four Bell states. Chaining CNOTs spreads the entanglement to more qubits: the GHZ state (|000⟩ + |111⟩)/√2."""),
    C('''
for name, xs in [("Φ+", []), ("Φ−", [0]), ("Ψ+", [1]), ("Ψ−", [0, 1])]:
    qc = QuantumCircuit(2)
    if xs: qc.x(xs)
    qc.h(0); qc.cx(0, 1)
    print(name, {str(k): float(np.round(np.real(v), 3)) for k, v in Statevector(qc).to_dict().items()})

ghz = QuantumCircuit(3)
ghz.h(0); ghz.cx(0, 1); ghz.cx(1, 2)
g = ghz.copy(); g.measure_all()
print("GHZ:", counts(g, seed=9))
'''),
    M("""## Bell eşitsizliği (CHSH)

Alice ölçüm için iki ayar (A = Z ya da A' = X), Bob da iki ayar (B = (Z+X)/√2 ya da B' = (Z−X)/√2) seçsin. Korelasyonlardan şu sayı hesaplanır:

S = E(A,B) + E(A,B') + E(A',B) − E(A',B')

Sonuçların ölçümden önce belirli olduğunu varsayan **her yerel gizli değişken modeli** |S| ≤ 2 verir. Kuantum mekaniği Bell durumu için S = 2√2 ≈ 2,83 öngörür ve bu deneylerde doğrulanmıştır.""",
      """## Bell inequality (CHSH)

Let Alice choose between two measurement settings (A = Z or A' = X) and Bob between two (B = (Z+X)/√2 or B' = (Z−X)/√2). From the correlations we compute

S = E(A,B) + E(A,B') + E(A',B) − E(A',B')

**Every local hidden-variable model**, which assumes the results are fixed before the measurement, gives |S| ≤ 2. Quantum mechanics predicts S = 2√2 ≈ 2.83 for the Bell state, and experiments confirm it."""),
    C('''
r = 1 / np.sqrt(2)
alice = {"A": [("Z", 1.0)], "A'": [("X", 1.0)]}
bob = {"B": [("Z", r), ("X", r)], "B'": [("Z", r), ("X", -r)]}
psi = Statevector(bell)

def E(a, b):
    # «Qiskit etiketinde sağdaki harf q0 (Alice), soldaki q1 (Bob)|In a Qiskit label the right letter is q0 (Alice), the left one q1 (Bob)»
    op = SparsePauliOp.from_list([(pb + pa, ca * cb) for pa, ca in alice[a] for pb, cb in bob[b]])
    return float(np.real(psi.expectation_value(op)))

S = E("A", "B") + E("A", "B'") + E("A'", "B") - E("A'", "B'")
print("S =", round(S, 4), "   2√2 =", round(2 * np.sqrt(2), 4), "   «klasik sınır|classical bound» = 2")
'''),
    M("""## Alıştırmalar

1. Ψ− = (|01⟩ − |10⟩)/√2 durumunu ölç: hangi sonuçlar çıkıyor?
2. Bell durumunu iki kübitte de x tabanında ölç (ölçümden önce iki kübite de H). Sonuçlar hâlâ korelasyonlu mu?
3. GHZ durumundaki tek bir kübitin saflığı nedir?""",
      """## Exercises

1. Measure Ψ− = (|01⟩ − |10⟩)/√2: which results appear?
2. Measure the Bell state in the x basis on both qubits (H on both before measuring). Are the results still correlated?
3. What is the purity of a single qubit of the GHZ state?"""),
    C('''
# «Çözümler|Solutions»
q = QuantumCircuit(2); q.x([0, 1]); q.h(0); q.cx(0, 1); q.measure_all()
print("1)", counts(q, seed=1), "← «her zaman zıt|always opposite»")

q = bell.copy(); q.h([0, 1]); q.measure_all()
print("2)", counts(q, seed=2), "← «x tabanında da eşit|equal in the x basis too»")

print("3)", round(float(np.real(partial_trace(Statevector(ghz), [1, 2]).purity())), 3))
'''),
    outro(),
]

# ---------------------------------------------------------------- 05
NB['05-deutsch-jozsa'] = [
    intro('05', 'Deutsch–Jozsa algoritması', 'The Deutsch–Jozsa algorithm', 'Deutsch–Jozsa', 'Deutsch–Jozsa',
          'Bu defterde bir doğruluk tablosundan kâhin (oracle) devresi kuracak, Deutsch–Jozsa algoritmasını farklı fonksiyonlarda çalıştıracak ve faz geri tepmesini göreceksin.',
          'In this notebook you will build an oracle circuit from a truth table, run the Deutsch–Jozsa algorithm on different functions and see phase kickback at work.'),
    install(),
    C('''
import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector

def oracle(n, f):
    """|x⟩|y⟩ → |x⟩|y ⊕ f(x)⟩. «f bir doğruluk tablosu (uzunluk 2ⁿ); x'in i. biti = qi.|f is a truth table (length 2ⁿ); bit i of x = qi.»"""
    qc = QuantumCircuit(n + 1)
    for x, fx in enumerate(f):
        if fx:
            zeros = [i for i in range(n) if not (x >> i) & 1]
            if zeros: qc.x(zeros)
            qc.mcx(list(range(n)), n)
            if zeros: qc.x(zeros)
    return qc

def deutsch_jozsa(n, f):
    qc = QuantumCircuit(n + 1)
    qc.x(n)                  # «yardımcı kübit|ancilla» |1⟩
    qc.h(range(n + 1))
    qc.compose(oracle(n, f), inplace=True)
    qc.h(range(n))
    return qc

def p_zero(n, f):
    """«Giriş kaydında 00…0 ölçme olasılığı|Probability of measuring 00…0 on the input register»"""
    return Statevector(deutsch_jozsa(n, f)).probabilities(list(range(n)))[0]
'''),
    M("""## Sabit mi, dengeli mi?

Algoritma kâhini **tek bir kez** çağırır. Giriş kaydında 00…0 ölçülürse fonksiyon sabittir, başka bir sonuç çıkarsa dengelidir (fonksiyonun bu ikisinden biri olduğu garanti ediliyor).""",
      """## Constant or balanced?

The algorithm calls the oracle **only once**. If 00…0 is measured on the input register the function is constant; any other result means it is balanced (the function is promised to be one of the two)."""),
    C('''
n, N = 3, 8
rng = np.random.default_rng(42)
half = rng.choice(N, N // 2, replace=False)
functions = {
    "«sabit|constant» 0": [0] * N,
    "«sabit|constant» 1": [1] * N,
    "x0": [x & 1 for x in range(N)],
    "x0 ⊕ x1 ⊕ x2": [bin(x).count("1") % 2 for x in range(N)],
    "«rastgele dengeli|random balanced»": [int(x in half) for x in range(N)],
}
for name, f in functions.items():
    p = p_zero(n, f)
    print(f"{name:22s} f = {f}   P(000) = {p:.3f}   →  {'«SABİT|CONSTANT»' if p > 0.5 else '«DENGELİ|BALANCED»'}")
'''),
    M("""## Faz geri tepmesi

Yardımcı kübit |−⟩ = (|0⟩ − |1⟩)/√2 durumunda olduğu için kâhin onun değerini değil, giriş kaydının **fazını** değiştirir: |x⟩ → (−1)^f(x) |x⟩. Son H kapılarından sonra 00…0'ın genliği

(1/2ⁿ) · Σₓ (−1)^f(x)

olur. Sabit fonksiyonda bu ±1, dengeli fonksiyonda 0'dır. Klasik bir algoritma en kötü durumda 2ⁿ⁻¹ + 1 sorgu yapmak zorunda: n = 3 için 5, n = 50 için 562 949 953 421 313.""",
      """## Phase kickback

Because the ancilla is in |−⟩ = (|0⟩ − |1⟩)/√2, the oracle changes not its value but the **phase** of the input register: |x⟩ → (−1)^f(x) |x⟩. After the final H gates the amplitude of 00…0 is

(1/2ⁿ) · Σₓ (−1)^f(x)

This is ±1 for a constant function and 0 for a balanced one. A classical algorithm needs 2ⁿ⁻¹ + 1 queries in the worst case: 5 for n = 3, 562 949 953 421 313 for n = 50."""),
    C('''
for name, f in functions.items():
    amp = sum((-1) ** fx for fx in f) / N
    print(f"{name:22s} «genlik|amplitude» = {amp:+.3f}   «kare|squared» = {amp ** 2:.3f}   Qiskit: {p_zero(n, f):.3f}")
print("2^(n-1) + 1 «sorgu|queries» (n = 50):", 2 ** 49 + 1)
deutsch_jozsa(n, functions["x0 ⊕ x1 ⊕ x2"]).draw()
'''),
    M("""## Alıştırmalar

1. Sadece x = 000 için 1 veren fonksiyon ne sabit ne dengeli. P(000) kaç çıkar? Formülle de hesapla.
2. n = 4 için rastgele bir dengeli fonksiyon üret ve algoritmayı çalıştır.""",
      """## Exercises

1. The function that is 1 only for x = 000 is neither constant nor balanced. What is P(000)? Compute it with the formula too.
2. Generate a random balanced function for n = 4 and run the algorithm."""),
    C('''
# «Çözümler|Solutions»
f = [1] + [0] * 7
print("1)", round(p_zero(3, f), 4), "  «formül|formula»:", (sum((-1) ** v for v in f) / 8) ** 2)   # 0.5625

N4 = 16
half4 = rng.choice(N4, N4 // 2, replace=False)
f4 = [int(x in half4) for x in range(N4)]
print("2)", f4, "P(0000) =", round(p_zero(4, f4), 6))
'''),
    outro(),
]

# ---------------------------------------------------------------- 06
NB['06-grover'] = [
    intro('06', 'Grover araması', "Grover's search", 'Grover araması', "Grover's search",
          'Bu defterde Grover algoritmasını herhangi bir kübit sayısı için kuracak, başarı olasılığını formülle karşılaştıracak ve fazla iterasyonun neden zararlı olduğunu göreceksin.',
          "In this notebook you will build Grover's algorithm for any number of qubits, compare its success probability with the formula and see why too many iterations hurt."),
    install(),
    C('''
import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector

def mcz(qc, qubits):
    """«Çoklu kontrollü Z: hepsi 1 ise fazı ters çevirir|Multi-controlled Z: flips the phase if all are 1»"""
    qc.h(qubits[-1]); qc.mcx(qubits[:-1], qubits[-1]); qc.h(qubits[-1])

def grover(n, marked, k):
    """«marked: aranan bit dizisi (Qiskit sırası, soldaki bit en yüksek kübit)|marked: the bit string we look for (Qiskit order, leftmost bit = highest qubit)»"""
    qs = list(range(n))
    qc = QuantumCircuit(n)
    qc.h(qs)
    zeros = [q for q in qs if marked[::-1][q] == "0"]
    for _ in range(k):
        if zeros: qc.x(zeros)
        mcz(qc, qs)                                    # «kâhin|oracle»
        if zeros: qc.x(zeros)
        qc.h(qs); qc.x(qs); mcz(qc, qs); qc.x(qs); qc.h(qs)   # «difüzyon|diffusion»
    return qc

def success(n, marked, k):
    return Statevector(grover(n, marked, k)).probabilities_dict().get(marked, 0.0)

print(round(success(3, "101", 2), 4))   # 0.9453
'''),
    M("""## Formülle karşılaştır

N = 2ⁿ elemanlı bir listede tek bir aranan eleman varsa sin θ = 1/√N olsun. k iterasyondan sonra başarı olasılığı sin²((2k + 1)θ). En iyi iterasyon sayısı yaklaşık (π/4)·√N.""",
      """## Compare with the formula

If a list of N = 2ⁿ items contains a single marked item, let sin θ = 1/√N. After k iterations the success probability is sin²((2k + 1)θ). The best number of iterations is about (π/4)·√N."""),
    C('''
n, marked = 4, "0110"
N = 2 ** n
theta = np.arcsin(1 / np.sqrt(N))
print("(π/4)·√N =", round(np.pi / 4 * np.sqrt(N), 2))
for k in range(9):
    print(f"k = {k}   Qiskit: {success(n, marked, k):.4f}   «formül|formula»: {np.sin((2 * k + 1) * theta) ** 2:.4f}")
'''),
    M("""Olasılık k = 3'te tepeye çıkıyor, sonra tekrar düşüyor: Grover algoritması bir dönme olduğu için **fazla iterasyon hedefi aşar**. Grafikte görelim:""",
      """The probability peaks at k = 3 and then falls again: because Grover's algorithm is a rotation, **too many iterations overshoot the target**. Let us plot it:"""),
    C('''
import matplotlib.pyplot as plt
ks = range(13)
plt.figure(figsize=(7, 3.2))
plt.plot(ks, [success(n, marked, k) for k in ks], "o-", label="Qiskit")
plt.plot(ks, [np.sin((2 * k + 1) * theta) ** 2 for k in ks], "--", label="sin²((2k+1)θ)")
plt.xlabel("«iterasyon sayısı|number of iterations» k"); plt.ylabel("«başarı olasılığı|success probability»"); plt.legend(); plt.grid(alpha=0.3)
plt.show()
'''),
    M("""## Klasik aramayla karşılaştırma

Sırasız bir listede klasik arama ortalama N/2 sorgu ister; Grover yaklaşık (π/4)·√N. Bu **karesel** bir hızlanma: üstel değil. Kriptografide bu yüzden simetrik anahtarları ve hash çıktılarını iki kat uzatmak çoğunlukla yeterli sayılır.""",
      """## Comparison with classical search

A classical search through an unsorted list needs N/2 queries on average; Grover needs about (π/4)·√N. This is a **quadratic** speed-up, not an exponential one. That is why in cryptography doubling the length of symmetric keys and hash outputs is usually considered enough."""),
    C('''
for bits in [10, 20, 40, 64, 128]:
    N = 2.0 ** bits
    print(f"N = 2^{bits:<4d} «klasik|classical» ≈ {N / 2:.2e}   Grover ≈ {np.pi / 4 * np.sqrt(N):.2e}")
'''),
    M("""## Alıştırmalar

1. n = 5 (N = 32) için en iyi iterasyon sayısını ve başarı olasılığını bul.
2. İki eleman birden işaretlenirse (M = 2) sin θ = √(M/N) olur. n = 4'te "0011" ve "1100"ü aynı kâhinle işaretle; kaç iterasyon gerekir?""",
      """## Exercises

1. Find the best number of iterations and the success probability for n = 5 (N = 32).
2. If two items are marked (M = 2), sin θ = √(M/N). For n = 4, mark "0011" and "1100" with the same oracle; how many iterations do you need?"""),
    C('''
# «Çözümler|Solutions»
k = int(np.pi / 4 * np.sqrt(32))
print("1) k =", k, "  P =", round(success(5, "10110", k), 4))

def grover_multi(n, marks, k):
    qs = list(range(n)); qc = QuantumCircuit(n); qc.h(qs)
    for _ in range(k):
        for m in marks:
            zeros = [q for q in qs if m[::-1][q] == "0"]
            if zeros: qc.x(zeros)
            mcz(qc, qs)
            if zeros: qc.x(zeros)
        qc.h(qs); qc.x(qs); mcz(qc, qs); qc.x(qs); qc.h(qs)
    return qc

th = np.arcsin(np.sqrt(2 / 16))
for k in range(4):
    p = Statevector(grover_multi(4, ["0011", "1100"], k)).probabilities_dict()
    print(f"2) k = {k}  P(0011) + P(1100) = {p.get('0011', 0) + p.get('1100', 0):.4f}   «formül|formula»: {np.sin((2 * k + 1) * th) ** 2:.4f}")
'''),
    outro(),
]

# ---------------------------------------------------------------- 07
NB['07-qft'] = [
    intro('07', 'Kuantum Fourier dönüşümü', 'Quantum Fourier transform', 'Kuantum Fourier dönüşümü', 'Quantum Fourier transform',
          "Bu defterde QFT devresini kendi elinle kuracak, Qiskit'in `QFTGate`'i ile aynı olduğunu doğrulayacak ve QFT'nin periyodik bir durumdaki periyodu nasıl ortaya çıkardığını göreceksin.",
          "In this notebook you will build the QFT circuit by hand, verify that it equals Qiskit's `QFTGate` and see how the QFT reveals the period hidden in a periodic state."),
    install(),
    C('''
import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit.library import QFTGate
from qiskit.quantum_info import Statevector, Operator
'''),
    M("""## QFT bir dalga deseni üretir

QFT, |x⟩ durumunu tüm |k⟩ durumlarının eşit büyüklükte ama farklı fazlı bir toplamına çevirir: fazlar 2π·x·k/N. x = 1, n = 4 (N = 16) için faz her adımda 22,5° artar.""",
      """## The QFT produces a wave pattern

The QFT turns |x⟩ into a sum of all states |k⟩ with equal magnitudes but different phases: the phases are 2π·x·k/N. For x = 1, n = 4 (N = 16) the phase grows by 22.5° at each step."""),
    C('''
n = 4
qc = QuantumCircuit(n)
qc.x(0)                              # |x⟩ = |0001⟩, x = 1
qc.append(QFTGate(n), range(n))
amp = Statevector(qc).data
print(np.round(np.abs(amp), 3))                   # «hepsi|all» 0.25
print(np.round(np.angle(amp, deg=True), 1)[:6])   # 0, 22.5, 45, 67.5, 90, 112.5
'''),
    M("""## Devreyi elle kur

QFT sadece Hadamard ve kontrollü faz kapılarından (artı en sonda kübitlerin sırasını ters çeviren SWAP'lardan) oluşur. Kapı sayısı n²/2 mertebesinde büyür; klasik hızlı Fourier dönüşümü ise N·log N = n·2ⁿ işlem ister.""",
      """## Build the circuit by hand

The QFT consists only of Hadamard and controlled-phase gates (plus SWAPs at the end that reverse the order of the qubits). The number of gates grows like n²/2, while the classical fast Fourier transform needs N·log N = n·2ⁿ operations."""),
    C('''
def qft_manual(n):
    qc = QuantumCircuit(n)
    for j in reversed(range(n)):
        qc.h(j)
        for k in reversed(range(j)):
            qc.cp(np.pi / 2 ** (j - k), k, j)
    for i in range(n // 2):
        qc.swap(i, n - 1 - i)
    return qc

for n in range(1, 6):
    print(n, "«kübit|qubits»:", Operator(qft_manual(n)).equiv(Operator(QFTGate(n))))
qft_manual(4).draw()
'''),
    M("""## Periyodu bulmak

Periyodu r olan bir durum hazırlayalım: |0⟩, |r⟩, |2r⟩, … durumlarının eşit toplamı. QFT'den sonra olasılık N/r'nin katlarında toplanır. r, N'yi tam bölmüyorsa tepeler N/r'nin katlarına **yakın** yerlerde çıkar. Shor algoritması tam olarak bu etkiyi kullanır.""",
      """## Finding the period

Let us prepare a state with period r: an equal sum of |0⟩, |r⟩, |2r⟩, … After the QFT the probability gathers at multiples of N/r. If r does not divide N, the peaks appear **near** multiples of N/r. Shor's algorithm uses exactly this effect."""),
    C('''
def periodic(n, r):
    N = 2 ** n
    v = np.zeros(N, complex)
    v[::r] = 1
    return Statevector(v / np.linalg.norm(v))

n = 6
for r in [4, 8, 6]:
    p = periodic(n, r).evolve(QFTGate(n)).probabilities()
    peaks = {int(k): round(float(p[k]), 3) for k in np.nonzero(p > 0.03)[0]}
    print(f"r = {r}:  N/r = {2 ** n / r:.2f}   «P > 0,03 olan sonuçlar|results with P > 0.03»: {peaks}")
'''),
    M("""## Alıştırmalar

1. Ters QFT'nin (`QFTGate(n).inverse()`) Fourier durumunu tekrar |x⟩'e çevirdiğini x = 5, n = 4 için göster.
2. r = 6, n = 6 için tepelerin olasılıklarını yazdır. Neden tam N/r katlarında değiller?""",
      """## Exercises

1. Show for x = 5, n = 4 that the inverse QFT (`QFTGate(n).inverse()`) turns the Fourier state back into |x⟩.
2. Print the probabilities of the peaks for r = 6, n = 6. Why are they not exactly at multiples of N/r?"""),
    C('''
# «Çözümler|Solutions»
qc = QuantumCircuit(4)
qc.x([0, 2])                                     # x = 5 = 0101
qc.append(QFTGate(4), range(4))
qc.append(QFTGate(4).inverse(), range(4))
print("1)", {str(k): round(float(v), 4) for k, v in Statevector(qc).probabilities_dict(decimals=6).items()})

p = periodic(6, 6).evolve(QFTGate(6)).probabilities()
print("2)", {int(k): round(float(p[k]), 3) for k in np.argsort(p)[::-1][:8]})
print("   N/r = 64/6 = 10.67 «tam sayı değil; olasılık en yakın tam sayılara dağılıyor|is not an integer; the probability spreads over the nearest integers»")
'''),
    outro(),
]

# ---------------------------------------------------------------- 08
NB['08-phase-estimation-shor'] = [
    intro('08', 'Faz kestirimi ve Shor', 'Phase estimation and Shor', 'Faz kestirimi', 'Phase estimation',
          "Bu defterde faz kestirimi (QPE) devresini kuracak, fazın ikili kesir olmadığı durumu inceleyecek ve Shor algoritmasının periyot bulma adımıyla 15'i çarpanlarına ayıracaksın.",
          "In this notebook you will build the phase estimation (QPE) circuit, study the case where the phase is not a binary fraction and factor 15 with the period-finding step of Shor's algorithm."),
    install(),
    C('''
import numpy as np
from math import gcd
from fractions import Fraction
from qiskit import QuantumCircuit
from qiskit.circuit.library import QFTGate, UnitaryGate
from qiskit.quantum_info import Statevector

def qpe(t, phi):
    """U = P(2πφ), «özdurum|eigenstate» |1⟩, t «sayma kübiti|counting qubits»"""
    qc = QuantumCircuit(t + 1)
    qc.x(t)
    qc.h(range(t))
    for j in range(t):
        qc.cp(2 * np.pi * phi * 2 ** j, j, t)        # «kontrollü|controlled» U^(2^j)
    qc.append(QFTGate(t).inverse(), range(t))
    return qc

t, phi = 4, 5 / 16
p = Statevector(qpe(t, phi)).probabilities(list(range(t)))
print(int(np.argmax(p)), round(p.max(), 6))         # 5 1.0  →  φ = 5/16
'''),
    M("""## Faz ikili kesir değilse

φ = 1/3 gibi bir faz t bitle tam yazılamaz. O zaman sonuç en yakın t bitlik kesrin etrafına dağılır: en olası sonuç round(2ᵗ·φ), ve en yakın tahmini alma olasılığı her zaman en az 4/π² ≈ %40,5. Sayma kübiti ekledikçe tahmin keskinleşir.""",
      """## When the phase is not a binary fraction

A phase like φ = 1/3 cannot be written exactly with t bits. The result then spreads around the nearest t-bit fraction: the most likely result is round(2ᵗ·φ), and the probability of getting the nearest estimate is always at least 4/π² ≈ 40.5%. Adding counting qubits sharpens the estimate."""),
    C('''
for t in [4, 6, 8]:
    p = Statevector(qpe(t, 1 / 3)).probabilities(list(range(t)))
    k = int(np.argmax(p))
    print(f"t = {t}:  «en olası|most likely» y = {k:3d}   y/2^t = {k / 2 ** t:.4f}   P = {p[k]:.3f}   (4/π² = {4 / np.pi ** 2:.3f})")
'''),
    M("""## Shor: 15'i çarpanlarına ayır

a = 7 seçelim. f(x) = 7ˣ mod 15 fonksiyonunun periyodu r'yi bulmak için U|y⟩ = |7·y mod 15⟩ işlemi üzerinde faz kestirimi yapılır. U'nun özdeğerlerinin fazları s/r biçimindedir, bu yüzden ölçüm sonucu y/2ᵗ ≈ s/r verir. Burada U'yu küçük bir permütasyon matrisi olarak yazıyoruz; bunun neden bir kısayol olduğunu kodun altındaki notta açıklıyoruz.""",
      """## Shor: factor 15

Choose a = 7. To find the period r of f(x) = 7ˣ mod 15 we run phase estimation on U|y⟩ = |7·y mod 15⟩. The eigenvalues of U have phases of the form s/r, so a measurement result gives y/2ᵗ ≈ s/r. Here we write U as a small permutation matrix; the note below the code explains why this is a shortcut."""),
    C('''
def c_mod_mult(a, N, nw):
    """«Kontrollü çarpma: kontrol 1 ise|Controlled multiplication: if the control is 1,» |y⟩ → |a·y mod N⟩ (y < N); «diğer durumlar değişmez|other states unchanged»"""
    D = 2 ** nw
    M = np.zeros((D, D))
    for y in range(D):
        M[(a * y) % N if y < N else y, y] = 1
    P0, P1 = np.diag([1, 0]), np.diag([0, 1])
    # «kübit listesindeki ilk kübit (kontrol) en düşük basamak|the first qubit in the list (the control) is the lowest digit»
    return UnitaryGate(np.kron(np.eye(D), P0) + np.kron(M, P1))

def shor_circuit(a, N, t):
    nw = int(np.ceil(np.log2(N)))
    qc = QuantumCircuit(t + nw)
    qc.x(t)                                          # «çalışma kaydı|work register» |1⟩
    qc.h(range(t))
    for j in range(t):                                  # U^(2^j) = «a^(2^j) mod N ile çarpma|multiplication by a^(2^j) mod N»
        qc.append(c_mod_mult(pow(a, 2 ** j, N), N, nw), [j] + list(range(t, t + nw)))
    qc.append(QFTGate(t).inverse(), range(t))
    return qc

a, N, t = 7, 15, 8
p = Statevector(shor_circuit(a, N, t)).probabilities(list(range(t)))
peaks = {int(y): round(float(p[y]), 3) for y in np.nonzero(p > 1e-6)[0]}
print("«tepeler|peaks»:", peaks)                     # 0, 64, 128, 192  (r = 4)
'''),
    M("""> **Bu bir kısayol.** `c_mod_mult` fonksiyonu U'yu 2ⁿ × 2ⁿ boyutunda bir matris olarak klasik bilgisayarda kuruyor; bunun için de bütün y değerleri için a·y mod N'yi tek tek hesaplıyor. Küçük N için kusursuz çalışır, ama hem bellek hem de hesap süresi kübit sayısıyla **üstel** büyür: 2048 bitlik bir N için matrisin 2²⁰⁴⁸ satırı olurdu. Yani bu hücre Shor algoritmasının *sonucunu* doğru gösterir, ama *hızlanmasını* göstermez.
>
> Gerçek bir Shor uygulamasında U, toplama ve çarpma devrelerinden (modüler aritmetik devreleri) kurulur; bunların kapı sayısı n'nin polinom bir fonksiyonudur ve algoritmanın asıl maliyeti buradadır. U^(2^j) adımı ise sorun değildir: a^(2^j) mod N sayısı klasik bilgisayarda art arda kare alarak hızlıca hesaplanır ve doğrudan bu sayıyla çarpan bir devre kurulur. Yukarıdaki kod da böyle yapıyor: `pow(a, 2 ** j, N)`.""",
      """> **This is a shortcut.** The `c_mod_mult` function builds U on a classical computer as a 2ⁿ × 2ⁿ matrix, computing a·y mod N for every value of y one by one. For small N it works perfectly, but both memory and run time grow **exponentially** with the number of qubits: for a 2048-bit N the matrix would have 2²⁰⁴⁸ rows. So this cell shows the *result* of Shor's algorithm correctly, but not its *speed-up*.
>
> In a real implementation of Shor's algorithm U is built from addition and multiplication circuits (modular arithmetic circuits); their gate count is a polynomial function of n, and this is where the real cost of the algorithm lies. The U^(2^j) step is no problem: the number a^(2^j) mod N is computed quickly on a classical computer by repeated squaring, and a circuit is built that multiplies directly by that number. The code above does the same: `pow(a, 2 ** j, N)`."""),
    M("""## Klasik son işlem: sürekli kesirler

Her ölçüm sonucu y için y/2ᵗ kesrini paydası N'den küçük en yakın kesre yuvarlarız (`Fraction.limit_denominator`). Payda r'nin bir bölenidir; s ile r'nin ortak çarpanı olabileceği için paydanın birkaç küçük katını da aʳ mod N = 1 olana kadar deneriz (bütün katları denemek klasik bir kaba kuvvet araması olurdu). Sonra ebob(a^(r/2) ± 1, N) çarpanları verir.""",
      """## Classical post-processing: continued fractions

For each measurement result y we round y/2ᵗ to the nearest fraction with a denominator smaller than N (`Fraction.limit_denominator`). The denominator divides r; because s and r may share a factor, we also try a few small multiples of it until aʳ mod N = 1 (trying every multiple would amount to a classical brute-force search). Then gcd(a^(r/2) ± 1, N) gives the factors."""),
    C('''
def period_from(y, t, a, N):
    s_r = Fraction(y, 2 ** t).limit_denominator(N - 1)
    if s_r == 0:
        return None                          # «y = 0 ya da çok küçük: bilgi yok|y = 0 or too small: no information»
    for k in range(1, int(np.ceil(np.log2(N))) + 1):   # «sadece küçük katlar; hepsini denemek kaba kuvvet olurdu|only small multiples; trying all would be brute force»
        r = s_r.denominator * k
        if pow(a, r, N) == 1:
            return r
    return None

rng = np.random.default_rng(3)
for y in rng.choice(2 ** t, size=6, p=p / p.sum()):
    r = period_from(int(y), t, a, N)
    if not r or r % 2:
        print(f"y = {y:3d}  →  «işe yaramadı, tekrar çalıştır|no luck, run again»"); continue
    f1, f2 = gcd(pow(a, r // 2) - 1, N), gcd(pow(a, r // 2) + 1, N)
    print(f"y = {y:3d}  →  y/2^t = {Fraction(int(y), 2 ** t)}  →  r = {r}  →  {N} = {f1} × {f2}" if f1 * f2 == N else f"y = {y:3d}  →  r = {r}")
'''),
    M("""## Alıştırmalar

1. a = 2 ve a = 11 ile 15'i çarpanlarına ayırmayı dene. Periyotlar kaç?
2. N = 21, a = 2 için periyot 6'dır ve 2⁸'i tam bölmez. t = 8 ile tepeler nerede çıkıyor? (13 kübitlik bu simülasyon birkaç saniye sürebilir.)""",
      """## Exercises

1. Try factoring 15 with a = 2 and a = 11. What are the periods?
2. For N = 21, a = 2 the period is 6, which does not divide 2⁸. Where are the peaks with t = 8? (This 13-qubit simulation may take a few seconds.)"""),
    C('''
# «Çözümler|Solutions»
for a2 in [2, 11]:
    q = Statevector(shor_circuit(a2, 15, 8)).probabilities(list(range(8)))
    ys = [int(y) for y in np.nonzero(q > 1e-6)[0]]
    print(f"1) a = {a2}: «tepeler|peaks» {ys}  →  r = {max(period_from(y, 8, a2, 15) or 0 for y in ys)}")

q = Statevector(shor_circuit(2, 21, 8)).probabilities(list(range(8)))
top = sorted(int(y) for y in np.argsort(q)[::-1][:6])
print("2) «en olası 6 sonuç|6 most likely results»:", top, "  256/6 =", round(256 / 6, 2))
'''),
    outro(),
]

# ---------------------------------------------------------------- 09
NB['09-vqe-qaoa'] = [
    intro('09', 'Varyasyonel algoritmalar: VQE ve QAOA', 'Variational algorithms: VQE and QAOA', 'Varyasyonel algoritmalar', 'Variational algorithms',
          'Bu defterde iki kübitlik bir Ising modelinin taban enerjisini VQE ile bulacak, sonucu kesin çözümle karşılaştıracak ve QAOA ile 4 düğümlü bir halkada maksimum kesimi arayacaksın.',
          'In this notebook you will find the ground-state energy of a two-qubit Ising model with VQE, compare it with the exact solution and search for the maximum cut of a 4-node ring with QAOA.'),
    install('scipy matplotlib'),
    C('''
import numpy as np
from scipy.optimize import minimize
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.quantum_info import SparsePauliOp, Statevector
from qiskit.primitives import StatevectorEstimator

def ising(h):
    return SparsePauliOp.from_list([("ZZ", -1.0), ("IX", -h), ("XI", -h)])

t0, t1 = Parameter("θ0"), Parameter("θ1")
ansatz = QuantumCircuit(2)
ansatz.ry(t0, 0); ansatz.ry(t1, 1); ansatz.cx(0, 1)
est = StatevectorEstimator()
ansatz.draw()
'''),
    M("""## VQE

Kuantum bilgisayar parametreli bir durum hazırlar ve enerjisini ölçer; klasik bir optimizasyon algoritması (burada COBYLA) parametreleri enerjiyi düşürecek şekilde günceller. Bu model için kesin taban enerjisi E₀ = −√(1 + 4h²).""",
      """## VQE

The quantum computer prepares a parametrised state and measures its energy; a classical optimiser (here COBYLA) updates the parameters to lower the energy. For this model the exact ground-state energy is E₀ = −√(1 + 4h²)."""),
    C('''
h = 1.0
H = ising(h)
history = []
def energy(th):
    e = float(est.run([(ansatz, H, th)]).result()[0].data.evs)
    history.append(e)
    return e

res = minimize(energy, x0=[2.2, -2.4], method="COBYLA")
exact = np.linalg.eigvalsh(H.to_matrix()).min()
print("VQE:", round(res.fun, 4), "  «kesin|exact»:", round(exact, 4), "  −√(1+4h²):", round(-np.sqrt(1 + 4 * h ** 2), 4))
print("«değerlendirme sayısı|evaluations»:", len(history))
'''),
    C('''
import matplotlib.pyplot as plt
plt.figure(figsize=(7, 3))
plt.plot(history); plt.axhline(exact, ls="--", c="k", label="E₀")
plt.xlabel("«adım|step»"); plt.ylabel("«enerji|energy»"); plt.legend(); plt.grid(alpha=0.3); plt.show()
'''),
    M("""Farklı h değerlerinde VQE ve kesin çözüm. Bu ansatz bu modelin taban durumunu tam olarak temsil edebilir, ama optimizasyon algoritması yerel bir minimumda takılabilir; bu yüzden birkaç farklı başlangıç noktası deniyoruz. Bu, gerçek VQE uygulamalarının da en büyük pratik sorunlarından biri.""",
      """VQE and the exact solution for different h. This ansatz can represent the ground state of this model exactly, but the optimiser can get stuck in a local minimum, so we try several starting points. This is one of the biggest practical problems of real VQE applications too."""),
    C('''
starts = np.random.default_rng(1).uniform(-np.pi, np.pi, (4, 2))   # «yerel minimumlara karşı birkaç başlangıç noktası|several starting points against local minima»
for h in [0.25, 0.5, 1.0, 2.0]:
    H = ising(h)
    f = lambda th: float(est.run([(ansatz, H, th)]).result()[0].data.evs)
    r = min((minimize(f, x0=x0, method="COBYLA") for x0 in starts), key=lambda r: r.fun)
    print(f"h = {h:4}   VQE = {r.fun:+.4f}   «kesin|exact» = {-np.sqrt(1 + 4 * h ** 2):+.4f}")
'''),
    M("""## QAOA: maksimum kesim

4 düğümlü halkada (C4) düğümleri iki gruba ayırıp gruplar arasında kalan kenar sayısını (kesimi) en büyük yapmak istiyoruz; en iyi kesim 4. QAOA'nın bir katmanı (p = 1) iki açıyla çalışır: maliyet katmanı e^(−iγC) her kenar için bir `RZZ(−γ)` kapısıdır, karıştırıcı katman her kübite `RX(2β)`.

Bilinen sonuç: C4 için p = 1'de ulaşılabilecek en büyük ortalama kesim ⟨C⟩ = 3.""",
      """## QAOA: maximum cut

On a 4-node ring (C4) we want to split the nodes into two groups so that as many edges as possible run between the groups (the cut); the best cut is 4. One QAOA layer (p = 1) has two angles: the cost layer e^(−iγC) is an `RZZ(−γ)` gate for each edge, the mixer layer is `RX(2β)` on each qubit.

Known result: for C4 the largest average cut reachable with p = 1 is ⟨C⟩ = 3."""),
    C('''
edges = [(0, 1), (1, 2), (2, 3), (3, 0)]
n = 4
def cut(bits):           # «bits: Qiskit dizisi, sağdaki karakter q0|bits: Qiskit string, rightmost character = q0»
    b = bits[::-1]
    return sum(b[i] != b[j] for i, j in edges)

def qaoa(gamma, beta):
    qc = QuantumCircuit(n)
    qc.h(range(n))
    for i, j in edges:
        qc.rzz(-gamma, i, j)
    qc.rx(2 * beta, range(n))
    return qc

def expected_cut(gamma, beta):
    return sum(p * cut(b) for b, p in Statevector(qaoa(gamma, beta)).probabilities_dict().items())

gs = np.linspace(0, np.pi, 61)
grid = np.array([[expected_cut(g, b) for g in gs] for b in gs])
bi, gi = np.unravel_index(grid.argmax(), grid.shape)
print(f"«ızgarada|on the grid» max ⟨C⟩ = {grid.max():.4f}   γ = {gs[gi]:.3f}   β = {gs[bi]:.3f}")
fine = minimize(lambda x: -expected_cut(*x), x0=[gs[gi], gs[bi]], method="COBYLA")
print(f"«ince ayardan sonra|after refinement» max ⟨C⟩ = {-fine.fun:.4f}   γ = {fine.x[0]:.3f}   β = {fine.x[1]:.3f}")
'''),
    C('''
plt.figure(figsize=(5, 4))
plt.imshow(grid, origin="lower", extent=[0, np.pi, 0, np.pi], cmap="viridis")
plt.colorbar(label="⟨C⟩"); plt.xlabel("γ"); plt.ylabel("β"); plt.scatter([gs[gi]], [gs[bi]], c="w", marker="x"); plt.show()

best = Statevector(qaoa(gs[gi], gs[bi])).probabilities_dict()
for b, p in sorted(best.items(), key=lambda kv: -kv[1])[:4]:
    print(b, f"{p:.3f}", "«kesim|cut» =", cut(b))
'''),
    M("""## Alıştırmalar

1. Bir köşegen ekle (0–2 kenarı). En iyi kesim kaç olur, QAOA p = 1 ne kadar yaklaşır?
2. p = 2 için QAOA'yı dört açıyla kur ve `minimize` ile en iyi açıları ara. ⟨C⟩ 3'ü geçiyor mu?""",
      """## Exercises

1. Add a diagonal (the edge 0–2). What is the best cut now, and how close does QAOA p = 1 get?
2. Build QAOA with p = 2 (four angles) and search for the best angles with `minimize`. Does ⟨C⟩ exceed 3?"""),
    C('''
# «Çözümler|Solutions»
edges = [(0, 1), (1, 2), (2, 3), (3, 0), (0, 2)]
best_cut = max(cut(format(z, "04b")) for z in range(16))
g2 = np.array([[expected_cut(g, b) for g in gs] for b in gs])
print("1) «en iyi kesim|best cut» =", best_cut, "  QAOA p=1 max ⟨C⟩ =", round(g2.max(), 4))

edges = [(0, 1), (1, 2), (2, 3), (3, 0)]
def qaoa2(x):
    qc = QuantumCircuit(n); qc.h(range(n))
    for layer in range(2):
        for i, j in edges: qc.rzz(-x[2 * layer], i, j)
        qc.rx(2 * x[2 * layer + 1], range(n))
    return qc
f = lambda x: -sum(p * cut(b) for b, p in Statevector(qaoa2(x)).probabilities_dict().items())
best = min((minimize(f, x0, method="COBYLA") for x0 in np.random.default_rng(0).uniform(0, np.pi, (8, 4))), key=lambda r: r.fun)
print("2) p = 2 max ⟨C⟩ ≈", round(-best.fun, 4))
'''),
    outro(),
]

# ---------------------------------------------------------------- 10
NB['10-quantum-crypto'] = [
    intro('10', 'Kuantum ve kriptografi', 'Quantum and cryptography', 'Kuantum ve Kripto', 'Quantum and Crypto',
          'Bu defterde oyuncak bir RSA anahtarını Shor algoritmasının periyot bulma adımıyla kıracak, Grover algoritmasının hash fonksiyonlarına etkisini hesaplayacak ve kuantum sonrası imzaların atası olan Lamport imzasını kuracaksın.',
          "In this notebook you will break a toy RSA key with the period-finding step of Shor's algorithm, compute what Grover's algorithm means for hash functions and build a Lamport signature, the ancestor of hash-based post-quantum signatures."),
    install(),
    C('''
import numpy as np, hashlib, secrets
from math import gcd
from fractions import Fraction
from qiskit import QuantumCircuit
from qiskit.circuit.library import QFTGate, UnitaryGate
from qiskit.quantum_info import Statevector
'''),
    M("""## Oyuncak RSA

RSA'nın güvenliği, N = p·q sayısını çarpanlarına ayırmanın zorluğuna dayanır. Burada p = 3, q = 11 seçiyoruz; gerçek anahtarlarda N 2048 bit uzunluğundadır.

Herkes açık anahtarı (N, e) bilir ve onunla şifreleyebilir. Şifreyi çözmek için gereken **gizli üs** d ise e'den farklı bir sayıdır ve onu hesaplamak için φ(N) = (p−1)(q−1)'i, yani çarpanları bilmek gerekir. RSA'yı "asimetrik" yapan şey budur.""",
      """## Toy RSA

RSA's security rests on how hard it is to factor N = p·q. Here we choose p = 3, q = 11; real keys use a 2048-bit N.

Everyone knows the public key (N, e) and can encrypt with it. The **private exponent** d needed for decryption is a different number, and computing it requires φ(N) = (p−1)(q−1), that is, the factors. This is what makes RSA "asymmetric"."""),
    C('''
p, q = 3, 11
N, phi = p * q, (p - 1) * (q - 1)       # 33, 20
e = 3                                   # «açık üs|public exponent»
d = pow(e, -1, phi)                     # «gizli üs: e·d ≡ 1 (mod φ)|private exponent: e·d ≡ 1 (mod φ)»  →  7
m = 4
c = pow(m, e, N)
print(f"«açık anahtar|public key» (N, e) = ({N}, {e})   «gizli|private» d = {d}")
print(f"«mesaj|message» {m}  →  «şifreli|ciphertext» {c}  →  «çözülmüş|decrypted» {pow(c, d, N)}")
'''),
    M("""> **Neden N = 15 değil?** Çok küçük sayılarda bir tuzak var: N = 15 (φ = 8) ya da N = 21 (φ = 12) seçseydik, hangi geçerli e'yi seçersek seçelim d = e çıkardı, çünkü bu modlarda her sayının tersi kendisidir. Bu da "şifreleme ve çözme anahtarı aynı" gibi yanlış bir izlenim bırakırdı. N = 33'te bile bazı e değerleri (9, 11, 19) kendi tersidir; biz d = 7 veren e = 3'ü seçtik. Gerçek RSA anahtarlarında e ile d tamamen farklı büyüklükte sayılardır.""",
      """> **Why not N = 15?** Very small numbers hide a trap: had we chosen N = 15 (φ = 8) or N = 21 (φ = 12), every valid e would give d = e, because in these moduli every number is its own inverse. That would leave the false impression that "the encryption and decryption keys are the same". Even for N = 33 some values of e (9, 11, 19) are their own inverse; we chose e = 3, which gives d = 7. In real RSA keys e and d are numbers of completely different size."""),
    C('''
for N_, phi_ in [(15, 8), (21, 12), (33, 20)]:
    print(N_, [(e_, pow(e_, -1, phi_)) for e_ in range(3, phi_) if gcd(e_, phi_) == 1], "  ← (e, d)")
'''),
    M("""## Saldırgan sadece (N, e)'yi biliyor

Saldırgan rastgele bir a seçer ve f(x) = aˣ mod N'nin periyodunu kuantum bilgisayarla bulur (08 numaralı defterdeki devre; oradaki "Bu bir kısayol" notu burada da geçerli). Sayma kaydında Shor'un önerdiği gibi t = 2·⌈log₂N⌉ kübit kullanıyoruz; 18 kübitlik bu simülasyon birkaç saniye sürebilir. Periyottan çarpanlar, çarpanlardan da gizli anahtar d çıkar.""",
      """## The attacker only knows (N, e)

The attacker picks a random a and finds the period of f(x) = aˣ mod N with a quantum computer (the circuit from notebook 08; its "This is a shortcut" note applies here too). As Shor suggested, the counting register has t = 2·⌈log₂N⌉ qubits; this 18-qubit simulation may take a few seconds. The period gives the factors, and the factors give the private key d."""),
    C('''
def c_mod_mult(a, N, nw):
    """«Kontrollü çarpma: kontrol 1 ise|Controlled multiplication: if the control is 1,» |y⟩ → |a·y mod N⟩ (y < N); «diğer durumlar değişmez|other states unchanged»"""
    D = 2 ** nw
    M = np.zeros((D, D))
    for y in range(D):
        M[(a * y) % N if y < N else y, y] = 1
    P0, P1 = np.diag([1, 0]), np.diag([0, 1])
    # «kübit listesindeki ilk kübit (kontrol) en düşük basamak|the first qubit in the list (the control) is the lowest digit»
    return UnitaryGate(np.kron(np.eye(D), P0) + np.kron(M, P1))

def find_period(a, N, seed=0):
    nw = int(np.ceil(np.log2(N)))
    t = 2 * nw                                           # Q = 2^t ≥ N²
    qc = QuantumCircuit(t + nw); qc.x(t); qc.h(range(t))
    for j in range(t):                                  # U^(2^j) = «a^(2^j) mod N ile çarpma|multiplication by a^(2^j) mod N»
        qc.append(c_mod_mult(pow(a, 2 ** j, N), N, nw), [j] + list(range(t, t + nw)))
    qc.append(QFTGate(t).inverse(), range(t))
    probs = Statevector(qc).probabilities(list(range(t)))
    rng = np.random.default_rng(seed)
    for _ in range(10):                                  # «kuantum adımı birkaç kez tekrarla|repeat the quantum step a few times»
        y = int(rng.choice(2 ** t, p=probs / probs.sum()))
        s_r = Fraction(y, 2 ** t).limit_denominator(N - 1)
        if s_r == 0:
            continue                                     # «bilgi yok, tekrar ölç|no information, measure again»
        for k in range(1, int(np.ceil(np.log2(N))) + 1):
            if pow(a, s_r.denominator * k, N) == 1:
                return s_r.denominator * k
    return None

a = 7
r = find_period(a, N)
f1 = gcd(pow(a, r // 2) - 1, N)
p_found, q_found = f1, N // f1
d_found = pow(e, -1, (p_found - 1) * (q_found - 1))
print(f"a = {a}   r = {r}   →   N = {p_found} × {q_found}   →   d = {d_found}   →   «çözülen mesaj|decrypted message» = {pow(c, d_found, N)}")
'''),
    M("""## Grover ve hash fonksiyonları

Hash fonksiyonları (örneğin SHA-256) ve madencilik bulmacaları için bilinen en iyi kuantum yöntemi Grover algoritmasıdır ve sadece karekök ölçüsünde hızlanma sağlar: k bitlik bir arama klasik olarak yaklaşık 2ᵏ deneme, Grover ile yaklaşık (π/4)·2^(k/2) iterasyon ister. Ayrıca her Grover iterasyonu, hash fonksiyonunu kuantum devresi olarak hesaplamak zorunda olduğu için bugünkü özel çiplerin (ASIC) bir hash hesabından çok daha yavaştır.""",
      """## Grover and hash functions

For hash functions (such as SHA-256) and mining puzzles the best known quantum method is Grover's algorithm, which gives only a square-root speed-up: a k-bit search takes about 2ᵏ classical tries but about (π/4)·2^(k/2) Grover iterations. Moreover, each Grover iteration must compute the hash function as a quantum circuit, so it is far slower than one hash on today's special-purpose chips (ASICs)."""),
    C('''
for k in [32, 64, 128, 256]:
    print(f"k = {k:3d}   «klasik|classical» ≈ 2^{k}   Grover ≈ 2^{np.log2(np.pi / 4) + k / 2:.1f}")
'''),
    M("""## Kuantum sonrası bir fikir: Lamport tek kullanımlık imzası

Lamport imzası (1979) sadece bir hash fonksiyonuna dayanır; güvenliği çarpanlara ayırmaya ya da ayrık logaritmaya bağlı olmadığı için Shor algoritmasından etkilenmez. Her anahtar sadece **bir** mesaj imzalamak için kullanılabilir. NIST'in 2024'te standartlaştırdığı SLH-DSA (FIPS 205), aynı aileden, çok daha gelişmiş bir hash tabanlı imzadır.

Fikir: 256 çift rastgele sayı gizli anahtardır, bunların hash'leri açık anahtardır. Mesajın hash'inin her biti için çiftten bir sayı açıklanır.""",
      """## A post-quantum idea: the Lamport one-time signature

The Lamport signature (1979) relies only on a hash function; since its security does not depend on factoring or discrete logarithms, Shor's algorithm does not affect it. Each key can sign only **one** message. SLH-DSA (FIPS 205), standardised by NIST in 2024, is a far more advanced hash-based signature from the same family.

The idea: 256 pairs of random numbers form the private key and their hashes form the public key. For each bit of the message hash, one number of the pair is revealed."""),
    C('''
H = lambda b: hashlib.sha256(b).digest()
bits = lambda msg: [(int.from_bytes(H(msg), "big") >> i) & 1 for i in range(256)]

sk = [[secrets.token_bytes(32) for _ in range(2)] for _ in range(256)]   # «gizli anahtar|private key»
pk = [[H(x) for x in pair] for pair in sk]                               # «açık anahtar|public key»

def sign(msg):
    return [sk[i][b] for i, b in enumerate(bits(msg))]

def verify(msg, sig):
    return all(H(s) == pk[i][b] for i, (s, b) in enumerate(zip(sig, bits(msg))))

msg = "«Alice, Bob'a 1 coin gönderiyor|Alice sends 1 coin to Bob»".encode()
sig = sign(msg)
print("«geçerli imza|valid signature»:", verify(msg, sig))
print("«değiştirilmiş mesaj|tampered message»:", verify(msg.replace(b"1", b"9"), sig))
print("«imza boyutu|signature size»:", sum(len(s) for s in sig), "bytes   (ECDSA ≈ 64–72 bytes)")
'''),
    M("""## Alıştırmalar

1. p = 3, q = 17 (N = 51), e = 3 ile yeni bir oyuncak RSA anahtarı kur ve a = 2 ile kır. d kaç çıkıyor? (Bu simülasyon birkaç saniye sürebilir.)
2. Lamport anahtarıyla iki farklı mesaj imzalarsan saldırgan neden yeni imzalar üretebilir? İki imzada açıklanan sayıları say.""",
      """## Exercises

1. Build a new toy RSA key with p = 3, q = 17 (N = 51), e = 3 and break it with a = 2. What is d? (This simulation may take a few seconds.)
2. Why can an attacker forge new signatures if you sign two different messages with the same Lamport key? Count the numbers revealed in the two signatures."""),
    C('''
# «Çözümler|Solutions»
N2, e2 = 51, 3
r2 = find_period(2, N2)
f = gcd(pow(2, r2 // 2) - 1, N2)
print("1) r =", r2, "→", N2, "=", f, "×", N2 // f, "→ d =", pow(e2, -1, (f - 1) * (N2 // f - 1)), " (e = 3)")

m1, m2 = b"mesaj 1", b"mesaj 2"
both = sum(b1 != b2 for b1, b2 in zip(bits(m1), bits(m2)))
print(f"2) «iki imzadan sonra {both} pozisyonda çiftin iki sayısı da açıkta; saldırgan bu bitleri istediği gibi seçebilir|after two signatures both numbers of the pair are revealed at {both} positions; an attacker can choose those bits freely»")
'''),
    outro(),
]


# ---------------------------------------------------------------- 11
NB['11-noise-decoherence'] = [
    intro('11', 'Gürültü ve eşevresizlik', 'Noise and decoherence', 'Gürültü ve eşevresizlik laboratuvarı', 'Noise & decoherence lab',
          'Bu defterde yoğunluk matrisleriyle çalışacak, T₁ gevşemesini, T₂ faz bozulmasını ve depolarizasyonu Qiskit Aer\'in hazır gürültü kanallarıyla uygulayacak, sitedeki gürültü laboratuvarının sayılarını yeniden üretecek ve gürültülü bir Bell devresinden örnekler alacaksın.',
          'In this notebook you will work with density matrices, apply T₁ relaxation, T₂ dephasing and depolarizing noise with the ready-made noise channels of Qiskit Aer, reproduce the numbers of the noise lab on the site and sample a noisy Bell circuit.'),
    install('qiskit-aer matplotlib'),
    M("""## Saf ve karışık durumlar

Gürültü varken bir kübiti tek bir durum vektörüyle anlatamayız; **yoğunluk matrisi** ρ kullanırız. Saf bir durumda ρ = |ψ⟩⟨ψ|, saflık Tr(ρ²) = 1 ve Bloch vektörünün uzunluğu 1'dir. Karışık durumlar kürenin içinde kalır; tamamen karışık I/2 durumu kürenin tam merkezidir.""",
      """## Pure and mixed states

With noise we can no longer describe a qubit by a single state vector; we use the **density matrix** ρ. For a pure state ρ = |ψ⟩⟨ψ|, the purity Tr(ρ²) = 1 and the Bloch vector has length 1. Mixed states lie inside the sphere; the fully mixed state I/2 is its very centre."""),
    C('''
import numpy as np
import matplotlib.pyplot as plt
from qiskit import QuantumCircuit
from qiskit.quantum_info import DensityMatrix, Statevector, Kraus, SuperOp, Pauli, state_fidelity
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, thermal_relaxation_error, depolarizing_error, ReadoutError

def bloch(rho):
    """«Tek kübitlik yoğunluk matrisinin Bloch vektörü (⟨X⟩, ⟨Y⟩, ⟨Z⟩)|Bloch vector of a single-qubit density matrix (⟨X⟩, ⟨Y⟩, ⟨Z⟩)»"""
    return np.round([float(np.real(rho.expectation_value(Pauli(p)))) for p in "XYZ"], 4) + 0.0

plus = DensityMatrix.from_label("+")
mixed = DensityMatrix(np.eye(2) / 2)
print(np.round(plus.data, 3))
for name, r in [("|+⟩", plus), ("I/2", mixed)]:
    print(f"{name:4}  «saflık|purity» Tr(ρ²) = {r.purity().real:.3f}   Bloch = {bloch(r)}")
'''),
    M("""## T₁: enerji gevşemesi

|1⟩ durumundaki kübit zamanla enerjisini çevreye verip |0⟩'a düşer: P(1) = e^(−t/T₁). Aer'in `thermal_relaxation_error(T1, T2, t)` fonksiyonu bu süreci (ve aynı anda T₂ faz bozulmasını) bir kuantum kanalı olarak kurar.""",
      """## T₁: energy relaxation

A qubit in |1⟩ gives its energy to the environment over time and falls to |0⟩: P(1) = e^(−t/T₁). Aer's `thermal_relaxation_error(T1, T2, t)` builds this process (together with T₂ dephasing) as a quantum channel."""),
    C('''
T1, T2 = 100.0, 80.0          # µs
one = DensityMatrix.from_label("1")
for t in [0, 25, 50, 100, 200]:
    ch = thermal_relaxation_error(T1, T2, t).to_quantumchannel()
    p1 = one.evolve(ch).probabilities()[1]
    print(f"t = {t:3} µs   P(1) = {p1:.4f}   e^(−t/T₁) = {np.exp(-t / T1):.4f}")
'''),
    M("""## T₂: faz bozulması

|+⟩ durumunda bilgi, yoğunluk matrisinin köşegen dışı terimlerinde (eşevrelilik) durur. Bu terimler ½·e^(−t/T₂) ile söner. T₂ iki katkıdan oluşur: enerji gevşemesi ve saf faz bozulması T_φ, yani 1/T₂ = 1/(2T₁) + 1/T_φ. Bu yüzden her zaman T₂ ≤ 2T₁ olur.""",
      """## T₂: dephasing

In the |+⟩ state the information sits in the off-diagonal terms of the density matrix (the coherence). These terms decay as ½·e^(−t/T₂). T₂ has two contributions, energy relaxation and pure dephasing T_φ: 1/T₂ = 1/(2T₁) + 1/T_φ. That is why T₂ ≤ 2T₁ always holds."""),
    C('''
ts = np.linspace(0, 300, 61)
coh, p0 = [], []
for t in ts:
    r = plus.evolve(thermal_relaxation_error(T1, T2, t).to_quantumchannel())
    coh.append(abs(r.data[0, 1]))
    p0.append(r.probabilities()[0])

plt.figure(figsize=(7, 3))
plt.plot(ts, coh, label="|ρ₀₁| (Aer)")
plt.plot(ts, 0.5 * np.exp(-ts / T2), "--", label="½·e^(−t/T₂)")
plt.plot(ts, p0, label="P(0)")
plt.xlabel("t (µs)"); plt.legend(); plt.grid(alpha=0.3); plt.show()
print(f"T_φ = {1 / (1 / T2 - 1 / (2 * T1)):.1f} µs")
'''),
    M("""Fiziksel sınırı aşan bir T₂ istersen Aer hata verir. Sitedeki laboratuvar ise bu durumda T₂'yi 2T₁'e çekip uyarı gösterir.""",
      """If you ask for a T₂ beyond the physical bound, Aer raises an error. The lab on the site instead clamps T₂ to 2T₁ and shows a warning."""),
    C('''
try:
    thermal_relaxation_error(T1, 2.5 * T1, 10)
except Exception as ex:
    print("Aer:", type(ex).__name__, "→", ex)
'''),
    M("""## Depolarizasyon: iki tanım

Depolarizasyon kanalı durumu rastgele bir X, Y ya da Z hatasıyla bozar. İki yaygın tanım vardır:

* **Nielsen–Chuang (sitedeki laboratuvar):** ρ → (1 − p)·ρ + (p/3)·(XρX + YρY + ZρZ)
* **Qiskit `depolarizing_error(λ, 1)`:** ρ → (1 − λ)·ρ + λ·I/2

İkisi λ = 4p/3 olduğunda aynı kanaldır. Bunu süper-operatörleri karşılaştırarak doğrulayalım.""",
      """## Depolarizing noise: two conventions

The depolarizing channel corrupts the state with a random X, Y or Z error. There are two common conventions:

* **Nielsen–Chuang (the lab on the site):** ρ → (1 − p)·ρ + (p/3)·(XρX + YρY + ZρZ)
* **Qiskit `depolarizing_error(λ, 1)`:** ρ → (1 − λ)·ρ + λ·I/2

They are the same channel when λ = 4p/3. Let us check this by comparing the superoperators."""),
    C('''
I2, X, Y, Z = (Pauli(s).to_matrix() for s in "IXYZ")

def nielsen(p):
    return Kraus([np.sqrt(1 - p) * I2, np.sqrt(p / 3) * X, np.sqrt(p / 3) * Y, np.sqrt(p / 3) * Z])

p = 0.06
aer = depolarizing_error(4 * p / 3, 1).to_quantumchannel()
print("«iki kanal aynı mı?|are the two channels equal?»", np.allclose(SuperOp(nielsen(p)).data, SuperOp(aer).data))
'''),
    M("""Güçlü depolarizasyon bir Bell durumunu tamamen karışık I/4 durumuna götürür. İki kübitte tamamen karışık durumun saflığı 1/4'tür.""",
      """Strong depolarizing noise drives a Bell state to the fully mixed state I/4. For two qubits the purity of the fully mixed state is 1/4."""),
    C('''
bell = QuantumCircuit(2); bell.h(0); bell.cx(0, 1)
for p in [0.0, 0.1, 0.3, 0.5, 0.75]:
    r = DensityMatrix(bell).evolve(nielsen(p), [0]).evolve(nielsen(p), [1])
    print(f"p = {p:<4}  «saflık|purity» = {r.purity().real:.3f}   «Bell'e sadakat|fidelity to Bell» = {state_fidelity(Statevector(bell), r):.3f}")
'''),
    M("""## Sitedeki laboratuvarı yeniden üretmek

Gürültü laboratuvarının adım modeli şöyle: toplam süre kapı sayısına eşit bölünür; her kapıdan sonra q0'a (CNOT'tan sonra iki kübite ayrı ayrı) depolarizasyon uygulanır; ardından her kübite o adımın süresi kadar T₁/T₂ gelir. En sonda simetrik bir okuma hatası ölçüm olasılıklarını karıştırır.

Aşağıdaki fonksiyon aynı modeli Qiskit ve Aer ile kurar. Laboratuvarı açıp **|+⟩** ve **Bell** ön ayarlarında t = 40 µs, T₁ = 100 µs, T₂ = 80 µs, p = %2, okuma hatası %1 seç; sadakat, saflık ve olasılıklar buradaki sayılarla aynı çıkmalı. (Sitenin otomatik testleri de tam olarak bu karşılaştırmayı yapar.)""",
      """## Reproducing the lab on the site

The step model of the noise lab is: the total time is split evenly over the gates; after each gate depolarizing noise acts on q0 (after a CNOT, separately on both qubits); then every qubit gets T₁/T₂ for the duration of that step. At the end a symmetric readout error mixes the measurement probabilities.

The function below builds the same model with Qiskit and Aer. Open the lab, pick the **|+⟩** and **Bell** presets with t = 40 µs, T₁ = 100 µs, T₂ = 80 µs, p = 2 %, readout error 1 %; fidelity, purity and probabilities should match the numbers here. (The site's automated tests make exactly this comparison.)"""),
    C('''
def lab(nq, gates, t, T1, T2, p, ro):
    """«Sitedeki gürültü laboratuvarının adım modeli|Step model of the noise lab on the site»"""
    T2 = min(T2, 2 * T1)                                     # «fiziksel sınır|physical bound»
    ideal, rho = Statevector.from_label("0" * nq), DensityMatrix.from_label("0" * nq)
    dep = depolarizing_error(4 * p / 3, 1).to_quantumchannel()
    dt = t / len(gates)
    for g in gates:
        qc = QuantumCircuit(nq)
        if g == "CNOT":
            qc.cx(0, 1)
        else:
            getattr(qc, g.lower())(0)
        ideal, rho = ideal.evolve(qc), rho.evolve(qc)
        for q in ([0, 1] if g == "CNOT" else [0]):
            rho = rho.evolve(dep, [q])
        for q in range(nq):
            rho = rho.evolve(thermal_relaxation_error(T1, T2, dt).to_quantumchannel(), [q])
    flip = np.array([[1 - ro, ro], [ro, 1 - ro]])
    M = np.array([[1.0]])
    for _ in range(nq):
        M = np.kron(flip, M)
    probs = M.T @ np.real(np.diag(rho.data))
    return state_fidelity(ideal, rho), rho.purity().real, probs

for name, nq, gates in [("|+⟩", 1, ["H"]), ("Bell", 2, ["H", "CNOT"])]:
    F, P, pr = lab(nq, gates, t=40, T1=100, T2=80, p=0.02, ro=0.01)
    print(f"{name:5} F = {F:.3f}   «saflık|purity» = {P:.3f}   «olasılıklar|probabilities» = {np.round(pr, 3)}")
'''),
    M("""## Örnekleme: gürültülü bir Bell devresi

Gerçek bir işlemci yoğunluk matrisini değil, ölçüm sonuçlarını (sayımları) verir. `AerSimulator`'a bir `NoiseModel` vererek aynı devreyi gürültülü çalıştırabiliriz. İdeal Bell durumunda yalnızca 00 ve 11 görülür; gürültü 01 ve 10 sonuçlarını da ortaya çıkarır.

Not: burada iki kübit kapısı için Qiskit'in iki kübitlik ortak depolarizasyon kanalını kullanıyoruz; sitedeki laboratuvar ise CNOT'tan sonra iki kübite ayrı ayrı tek kübitlik kanal uygular.""",
      """## Sampling: a noisy Bell circuit

A real processor gives measurement outcomes (counts), not the density matrix. Giving `AerSimulator` a `NoiseModel` runs the same circuit with noise. The ideal Bell state shows only 00 and 11; noise also brings up 01 and 10.

Note: here we use Qiskit's joint two-qubit depolarizing channel for the two-qubit gate, while the lab on the site applies a single-qubit channel to each qubit separately after a CNOT."""),
    C('''
nm = NoiseModel()
nm.add_all_qubit_quantum_error(depolarizing_error(0.01, 1), ["h"])
nm.add_all_qubit_quantum_error(depolarizing_error(0.05, 2), ["cx"])
nm.add_all_qubit_readout_error(ReadoutError([[0.97, 0.03], [0.03, 0.97]]))

qc = QuantumCircuit(2); qc.h(0); qc.cx(0, 1); qc.measure_all()
for name, sim in [("«ideal|ideal»", AerSimulator(seed_simulator=7)), ("«gürültülü|noisy»", AerSimulator(noise_model=nm, seed_simulator=7))]:
    counts = sim.run(qc, shots=4000).result().get_counts()
    print(f"{name:10}", dict(sorted(counts.items())))
'''),
    M("""## Alıştırmalar

1. T₁ = 50 µs olan bir kübitte saf faz bozulmasının hiç olmaması (T_φ = ∞) için T₂ kaç olmalı? Bu durumda |+⟩'nın eşevreliliği |ρ₀₁| t = 50 µs'de ne kadar kalır?
2. Bell ön ayarında t = 5 µs, T₁ = 100 µs, T₂ = 80 µs ve okuma hatası %1 iken, sadakatin 0,9'un altına düştüğü en küçük kapı başına depolarizasyon p'si yaklaşık kaçtır? (`lab` fonksiyonunu kullan, sonra laboratuvarda dene.)""",
      """## Exercises

1. For a qubit with T₁ = 50 µs, what must T₂ be for pure dephasing to vanish (T_φ = ∞)? How much coherence |ρ₀₁| does |+⟩ keep at t = 50 µs in that case?
2. In the Bell preset with t = 5 µs, T₁ = 100 µs, T₂ = 80 µs and 1 % readout error, roughly what is the smallest per-gate depolarizing p for which the fidelity drops below 0.9? (Use the `lab` function, then try it in the lab.)"""),
    C('''
# «Çözümler|Solutions»
T1e = 50.0
T2e = 2 * T1e
r = plus.evolve(thermal_relaxation_error(T1e, T2e, 50).to_quantumchannel())
print(f"1) T₂ = 2·T₁ = {T2e:.0f} µs,  |ρ₀₁| = {abs(r.data[0, 1]):.4f} = ½·e^(−1/2) = {0.5 * np.exp(-0.5):.4f}")

ps = np.arange(0, 0.301, 0.005)
fids = [lab(2, ["H", "CNOT"], 5, 100, 80, p, 0.01)[0] for p in ps]
p_star = next(p for p, f in zip(ps, fids) if f < 0.9)
print(f"2) p ≈ {p_star:.3f}  (≈ {p_star:.1%})")
'''),
    outro(),
]

# ---------------------------------------------------------------- 12
NB['12-error-correction'] = [
    intro('12', 'Kuantum hata düzeltme', 'Quantum error correction', 'Kuantum hata düzeltme (QEC) ve yüzey kodu', 'Quantum error correction (QEC) & surface code',
          'Bu defterde 3 kübitlik bit çevirme kodunu ankilla kübitlerle gerçek bir devre olarak kuracak, sendromların durumu bozmadan hatanın yerini nasıl bulduğunu görecek, d = 3 döndürülmüş yüzey kodunun stabilizörlerini Qiskit ile doğrulayacak ve mantıksal hata oranlarını hesaplayacaksın.',
          'In this notebook you will build the 3-qubit bit-flip code as a real circuit with ancilla qubits, see how syndromes locate an error without disturbing the state, verify the stabilizers of the d = 3 rotated surface code with Qiskit and compute logical error rates.'),
    install('scipy matplotlib'),
    M("""## 3 kübitlik bit çevirme kodu

α|0⟩ + β|1⟩ durumunu iki CNOT ile α|000⟩ + β|111⟩ olarak kodlarız. İki ankilla kübiti Z₀Z₁ ve Z₁Z₂ paritelerini ölçer: bu ölçümler hangi kübitin çevrildiğini söyler ama α ve β hakkında hiçbir şey söylemez.""",
      """## The 3-qubit bit-flip code

Two CNOTs encode α|0⟩ + β|1⟩ as α|000⟩ + β|111⟩. Two ancilla qubits measure the parities Z₀Z₁ and Z₁Z₂: these tell us which qubit was flipped but nothing about α and β."""),
    C('''
import numpy as np
import matplotlib.pyplot as plt
from math import comb
from itertools import product, combinations
from scipy.optimize import brentq
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector, Pauli, partial_trace, state_fidelity

def encode(theta):
    qc = QuantumCircuit(5)          # «q0–q2 veri, q3–q4 sendrom (ankilla)|q0–q2 data, q3–q4 syndrome (ancilla)»
    qc.ry(theta, 0); qc.cx(0, 1); qc.cx(0, 2)
    return qc

def syndrome_circuit():
    qc = QuantumCircuit(5)
    qc.cx(0, 3); qc.cx(1, 3)        # q3 ← Z₀Z₁
    qc.cx(1, 4); qc.cx(2, 4)        # q4 ← Z₁Z₂
    return qc

qc = encode(1.0)
qc.x(1)                              # «q1'de bit çevirme hatası|bit-flip error on q1»
qc.compose(syndrome_circuit(), inplace=True)
qc.draw()
'''),
    M("""Her hata konumu için sendromu, sendromun olasılığını ve düzeltip kodu çözdükten sonra q0'ın ilk duruma sadakatini hesaplayalım. İki farklı θ ile deneyince sendromun θ'ya bağlı olmadığını ve olasılığının hep 1 olduğunu görürsün: sendrom ölçümü süperpozisyonu çökertmez.""",
      """For each error position we compute the syndrome, its probability, and the fidelity of q0 with the initial state after correcting and decoding. Trying two different θ shows that the syndrome does not depend on θ and always has probability 1: measuring the syndrome does not collapse the superposition."""),
    C('''
LOOKUP = {(0, 0): None, (1, 0): 0, (1, 1): 1, (0, 1): 2}   # «sendrom → düzeltilecek kübit|syndrome → qubit to fix»

def run(theta, err):
    qc = encode(theta)
    if err is not None:
        qc.x(err)
    qc.compose(syndrome_circuit(), inplace=True)
    sv = Statevector(qc)
    pa = sv.probabilities_dict([3, 4])          # «ankilla olasılıkları; dizide sağdaki karakter q3|ancilla probabilities; rightmost character is q3»
    key = max(pa, key=pa.get)
    s = (int(key[1]), int(key[0]))
    fix = LOOKUP[s]
    if fix is not None:
        c = QuantumCircuit(5); c.x(fix); sv = sv.evolve(c)
    dec = QuantumCircuit(5); dec.cx(0, 2); dec.cx(0, 1)
    rho0 = partial_trace(sv.evolve(dec), [1, 2, 3, 4])
    target = Statevector([np.cos(theta / 2), np.sin(theta / 2)])
    return s, pa[key], fix, state_fidelity(rho0, target)

for theta in [0.6, 2.1]:
    for err in [None, 0, 1, 2]:
        s, prob, fix, F = run(theta, err)
        print(f"θ = {theta}   «hata|error»: {str(err):4}  «sendrom|syndrome» = {s}  P = {prob:.3f}   «düzeltme|fix»: {str(fix):4}  F = {F:.6f}")
'''),
    M("""## Tekrarlama kodunun mantıksal hata oranı

Her kübit bağımsız olarak p olasılıkla çevrilsin ve sendromlar kusursuz ölçülsün. Uzunluğu d olan tekrarlama kodu, kübitlerin yarısından fazlası çevrildiğinde yanılır:

P_L(d) = Σ_{k > d/2} C(d, k) · p^k · (1 − p)^(d − k),  d = 3 için 3p² − 2p³.

p < 0,5 iken d'yi büyütmek P_L'yi küçültür, p > 0,5 iken büyütür. Bu basit modelin "eşiği" %50'dir. Gerçek yüzey kodunda hem X hem Z hataları, kusurlu kapılar ve kusurlu sendrom ölçümleri olduğu için eşik %1 civarına iner.""",
      """## Logical error rate of the repetition code

Let each qubit flip independently with probability p and let the syndromes be measured perfectly. A repetition code of length d fails when more than half of the qubits flip:

P_L(d) = Σ_{k > d/2} C(d, k) · p^k · (1 − p)^(d − k),  which is 3p² − 2p³ for d = 3.

For p < 0.5 a larger d lowers P_L, for p > 0.5 it raises it. The "threshold" of this simple model is 50 %. In the real surface code there are both X and Z errors, imperfect gates and imperfect syndrome measurements, so the threshold drops to about 1 %."""),
    C('''
def PL_rep(p, d):
    return sum(comb(d, k) * p ** k * (1 - p) ** (d - k) for k in range(d // 2 + 1, d + 1))

rng = np.random.default_rng(3)
p = 0.1
flips = rng.random((200_000, 3)) < p
print(f"d = 3, p = {p}:  «formül|formula» = {PL_rep(p, 3):.5f}   Monte Carlo = {np.mean(flips.sum(axis=1) >= 2):.5f}")

ps = np.linspace(0.01, 0.99, 99)
plt.figure(figsize=(7, 3.2))
for d in [1, 3, 5, 7]:
    plt.plot(ps, [PL_rep(x, d) for x in ps], label=f"d = {d}")
plt.axvline(0.5, ls="--", c="k", lw=0.8)
plt.xlabel("p"); plt.ylabel("P_L"); plt.legend(); plt.grid(alpha=0.3); plt.show()
'''),
    M("""## d = 3 döndürülmüş yüzey kodu

9 veri kübiti 3 × 3 ızgarada (q = 3·satır + sütun). Sitedeki laboratuvarla aynı yerleşimi kullanıyoruz: Z-stabilizörleri X hatalarını, X-stabilizörleri Z hatalarını yakalar. Qiskit'in `Pauli` nesneleriyle önce temel kuralları doğrulayalım: bütün stabilizörler birbiriyle komüte eder, mantıksal operatörler stabilizörlerle komüte eder, X_L ile Z_L ise anti-komüte eder.""",
      """## The d = 3 rotated surface code

Nine data qubits sit on a 3 × 3 grid (q = 3·row + column). We use the same layout as the lab on the site: Z stabilizers catch X errors, X stabilizers catch Z errors. First let us check the basic rules with Qiskit `Pauli` objects: all stabilizers commute with each other, the logical operators commute with the stabilizers, and X_L anticommutes with Z_L."""),
    C('''
Z_STABS = [[0, 1, 3, 4], [4, 5, 7, 8], [1, 2], [6, 7]]
X_STABS = [[1, 2, 4, 5], [3, 4, 6, 7], [0, 3], [5, 8]]
X_L, Z_L = [0, 1, 2], [0, 3, 6]

def P(kind, qs):
    lab = ["I"] * 9
    for q in qs:
        lab[8 - q] = kind           # «Qiskit etiketinde en sağdaki karakter q0|in a Qiskit label the rightmost character is q0»
    return Pauli("".join(lab))

S = [P("Z", s) for s in Z_STABS] + [P("X", s) for s in X_STABS]
print("«stabilizörler komüte ediyor|stabilizers commute»:", all(a.commutes(b) for a in S for b in S))
print("«mantıksal operatörler stabilizörlerle komüte ediyor|logical operators commute with the stabilizers»:",
      all(s.commutes(P("X", X_L)) and s.commutes(P("Z", Z_L)) for s in S))
print("X_L, Z_L «anti-komüte|anticommute»:", not P("X", X_L).commutes(P("Z", Z_L)))
'''),
    M("""## En düşük ağırlıklı kod-çözücü

X hatalarını Z-stabilizörleriyle ararız. 4 stabilizör 16 farklı sendrom verir. Her sendrom için o sendromu üreten en az kübitli düzeltmeyi bir tabloya yazarız (sitedeki laboratuvarın kod-çözücüsü de aynı sırayla arar). Düzeltmeden sonra kalan hata Z_L ile anti-komüte ediyorsa mantıksal bir hata oluşmuştur.""",
      """## A minimum-weight decoder

We look for X errors with the Z stabilizers. Four stabilizers give 16 different syndromes. For each syndrome we store the correction with the fewest qubits that produces it (the decoder of the lab on the site searches in the same order). If the remaining error after correction anticommutes with Z_L, a logical error has happened."""),
    C('''
def syndrome(qs):
    E = P("X", qs)
    return tuple(0 if E.commutes(P("Z", s)) else 1 for s in Z_STABS)

TABLE = {}
for w in range(10):
    for qs in combinations(range(9), w):
        TABLE.setdefault(syndrome(qs), set(qs))
print(len(TABLE), "«farklı sendrom|distinct syndromes»")

def logical_error(qs):
    rest = set(qs) ^ TABLE[syndrome(qs)]        # «hata + düzeltme|error + correction»
    return not P("X", sorted(rest)).commutes(P("Z", Z_L))

print("«tek hatalar düzeliyor mu?|are single errors corrected?»", not any(logical_error([q]) for q in range(9)))
print("X₀X₁ → «düzeltme|correction»", sorted(TABLE[syndrome([0, 1])]), "→ «mantıksal hata|logical error»:", logical_error([0, 1]))
'''),
    M("""X₀X₁ hatasının sendromunu tek bir X₂ de üretir; kod-çözücü daha olası olan tek hatayı seçer ve geriye X₀X₁X₂ = X_L kalır. d = 3 kod yalnızca 1 hatayı garanti eder.

## Kod kapasitesi gürültüsünde mantıksal hata oranı

Her veri kübiti bağımsız olarak p olasılıkla X hatası alsın ve sendromlar kusursuz olsun. 2⁹ = 512 hata desenini tek tek denersek P_L(p)'yi kesin olarak hesaplayabiliriz. Kodlamanın işe yaradığı bölge P_L < p olan bölgedir; kesişim noktasına **sözde eşik** denir.""",
      """The syndrome of X₀X₁ is also produced by a single X₂; the decoder picks the more likely single error and X₀X₁X₂ = X_L is left. A d = 3 code guarantees only 1 error.

## Logical error rate under code-capacity noise

Let each data qubit get an X error independently with probability p and let the syndromes be perfect. Trying all 2⁹ = 512 error patterns gives P_L(p) exactly. Encoding helps where P_L < p; the crossing point is called the **pseudo-threshold**."""),
    C('''
fails = {w: 0 for w in range(10)}
for bits in product([0, 1], repeat=9):
    qs = [q for q in range(9) if bits[q]]
    fails[len(qs)] += logical_error(qs)
print("«ağırlığa göre mantıksal hataya yol açan desen sayısı|patterns causing a logical error, by weight»:", fails)

def PL_surface(p):
    return sum(n * p ** w * (1 - p) ** (9 - w) for w, n in fails.items())

p_star = brentq(lambda p: PL_surface(p) - p, 1e-3, 0.4)
print(f"«sözde eşik|pseudo-threshold»: p ≈ {p_star:.3f}")

ps = np.logspace(-3, -0.4, 60)
plt.figure(figsize=(7, 3.2))
plt.loglog(ps, ps, "--", c="k", lw=0.8, label="«kodlanmamış|unencoded» (P_L = p)")
plt.loglog(ps, [PL_surface(x) for x in ps], label="«yüzey kodu|surface code» d = 3")
plt.axvline(p_star, c="gray", lw=0.8)
plt.xlabel("p"); plt.ylabel("P_L"); plt.legend(); plt.grid(alpha=0.3, which="both"); plt.show()
'''),
    M("""Küçük p'de P_L ≈ 18·p² olur (18, mantıksal hataya yol açan iki kübitlik desen sayısı). Bu oyuncak modeldeki sözde eşik, gerçek eşikten çok yüksektir: gerçek donanımda sendrom ölçümleri de hata yapar, bu yüzden sendromlar d tur boyunca tekrarlanır ve 3B bir uzay-zaman grafiği üzerinde MWPM gibi bir kod-çözücü çalışır. Google'ın 2025 deneyinde (bkz. ders kaynakları) kod mesafesi 3 → 5 → 7 büyütüldükçe mantıksal hata her adımda yaklaşık 2 kattan fazla azaldı.

## Alıştırmalar

1. Mantıksal hataya yol açan iki kübitlik X hatalarını listele. Hepsinin ortak noktası ne? (İpucu: Düzeltmeyle birleştiğinde nereden nereye uzanan bir zincir oluşuyor?)
2. Tekrarlama kodu d = 5 için p = %5'te P_L'yi formülle hesapla ve Monte Carlo ile doğrula.""",
      """At small p, P_L ≈ 18·p² (18 is the number of two-qubit patterns that cause a logical error). The pseudo-threshold of this toy model is much higher than the real threshold: on real hardware the syndrome measurements also fail, so syndromes are repeated for d rounds and a decoder such as MWPM runs on a 3D space-time graph. In Google's 2025 experiment (see the lesson's sources) the logical error dropped by more than a factor of 2 at each step as the code distance grew 3 → 5 → 7.

## Exercises

1. List the two-qubit X errors that cause a logical error. What do they have in common? (Hint: combined with the correction, what kind of chain do they form, and from where to where?)
2. Compute P_L for the d = 5 repetition code at p = 5 % with the formula and check it with Monte Carlo."""),
    C('''
# «Çözümler|Solutions»
bad = [qs for qs in combinations(range(9), 2) if logical_error(list(qs))]
print(f"1) {len(bad)} «desen|patterns»:", bad)
for qs in bad[:3]:
    print("   ", qs, "+", sorted(TABLE[syndrome(list(qs))]), "=", sorted(set(qs) ^ TABLE[syndrome(list(qs))]),
          "«→ soldan sağa uzanan bir X_L zinciri|→ an X_L chain running from the left edge to the right edge»")

flips = np.random.default_rng(5).random((400_000, 5)) < 0.05
print(f"2) «formül|formula» = {PL_rep(0.05, 5):.6f}   Monte Carlo = {np.mean(flips.sum(axis=1) >= 3):.6f}")
'''),
    outro(),
]


# ---------------------------------------------------------------- 13
NB['13-laser-control'] = [
    intro('13', 'Lazer ve kontrol: Rabi ve Ramsey', 'Laser control: Rabi and Ramsey', 'Lazer ve kontrol teknikleri', 'Laser and control techniques',
          'Bu defterde bir lazer darbesini Qiskit\'te zaman evrimi olarak kuracak, genelleştirilmiş Rabi formülünü doğrulayacak, π darbesinin bir X kapısı olduğunu görecek ve Ramsey saçaklarının neden çoğu zaman Gauss biçiminde söndüğünü sayısal olarak göstereceksin.',
          'In this notebook you will build a laser pulse in Qiskit as a time evolution, check the generalised Rabi formula, see that a π pulse is an X gate and show numerically why Ramsey fringes often decay with a Gaussian envelope.'),
    install('scipy matplotlib'),
    M("""## Dönen çerçevede lazer darbesi

Lazerin frekansıyla birlikte dönen bir çerçevede (dönen dalga yaklaşımı) iki seviyeli atomun Hamiltoniyeni basit bir biçim alır:

H = (Ω/2)·X + (Δ/2)·Z

Ω Rabi frekansı (lazerin gücüyle büyür), Δ ise lazer frekansının atomun geçiş frekansından sapmasıdır. Süresi t olan bir darbe, U = e^(−iHt) birimsel dönüşümünü uygular. Birimler: Ω ve Δ için rad/µs, t için µs; Ω/2π = 1 MHz demek, Ω = 2π rad/µs demektir.""",
      """## A laser pulse in the rotating frame

In a frame that rotates with the laser frequency (the rotating-wave approximation), the Hamiltonian of a two-level atom takes a simple form:

H = (Ω/2)·X + (Δ/2)·Z

Ω is the Rabi frequency (it grows with laser power) and Δ is the detuning of the laser from the atom's transition frequency. A pulse of length t applies the unitary U = e^(−iHt). Units: rad/µs for Ω and Δ, µs for t; Ω/2π = 1 MHz means Ω = 2π rad/µs."""),
    C('''
import numpy as np
import matplotlib.pyplot as plt
from scipy.linalg import expm
from scipy.optimize import curve_fit
from qiskit import QuantumCircuit
from qiskit.circuit.library import UnitaryGate
from qiskit.quantum_info import SparsePauliOp, Statevector, Operator

TWO_PI = 2 * np.pi

def pulse(omega, delta, t):
    """«Süresi t olan lazer darbesi: e^(−iHt), H = (Ω/2)X + (Δ/2)Z|A laser pulse of length t: e^(−iHt), H = (Ω/2)X + (Δ/2)Z»"""
    H = SparsePauliOp.from_list([("X", omega / 2), ("Z", delta / 2)]).to_matrix()
    qc = QuantumCircuit(1)
    qc.append(UnitaryGate(expm(-1j * t * H), label="«darbe|pulse»"), [0])
    return qc

def p1(qc):
    return float(Statevector(qc).probabilities()[1])

def rabi_formula(omega, delta, t):
    w = np.hypot(omega, delta)                       # Ω_eff
    return (omega / w) ** 2 * np.sin(w * t / 2) ** 2

for o, d, t in [(TWO_PI, 0, 0.5), (TWO_PI, TWO_PI * 0.5, 0.37), (TWO_PI * 0.8, -TWO_PI, 1.9)]:
    print(f"Ω/2π = {o / TWO_PI:.1f} MHz, Δ/2π = {d / TWO_PI:+.1f} MHz, t = {t} µs:   Qiskit = {p1(pulse(o, d, t)):.6f}   «formül|formula» = {rabi_formula(o, d, t):.6f}")
'''),
    M("""## Rabi salınımı ve rezonans sapması

Rezonansta (Δ = 0) kübit |0⟩ ile |1⟩ arasında tam genlikle salınır. Lazer frekansı saptıkça salınım hızlanır (Ω_eff = √(Ω² + Δ²)) ama tepe noktası (Ω/Ω_eff)²'ye düşer: kübit artık tam olarak |1⟩'e ulaşamaz.""",
      """## Rabi oscillation and detuning

On resonance (Δ = 0) the qubit oscillates between |0⟩ and |1⟩ with full amplitude. As the laser is detuned the oscillation speeds up (Ω_eff = √(Ω² + Δ²)) but its peak drops to (Ω/Ω_eff)²: the qubit can no longer reach |1⟩ completely."""),
    C('''
ts = np.linspace(0, 3, 121)
omega = TWO_PI * 1.0
plt.figure(figsize=(7, 3))
for dfrac in [0, 0.5, 1.0]:
    plt.plot(ts, [p1(pulse(omega, dfrac * omega, t)) for t in ts], label=f"Δ = {dfrac}·Ω")
plt.xlabel("t (µs)"); plt.ylabel("P(1)"); plt.legend(); plt.grid(alpha=0.3); plt.show()
'''),
    M("""## π darbesi bir X kapısıdır

Rezonansta Ω·t = π olan darbe, global bir faz dışında tam olarak RX(π) kapısıdır, yani bir X kapısı. Ω·t = π/2 olan darbe ise RX(π/2): kübiti ekvatora, %50/%50 süperpozisyona taşır.""",
      """## A π pulse is an X gate

On resonance, a pulse with Ω·t = π is exactly the RX(π) gate up to a global phase, that is, an X gate. A pulse with Ω·t = π/2 is RX(π/2): it takes the qubit to the equator, a 50/50 superposition."""),
    C('''
for angle, name in [(np.pi, "π"), (np.pi / 2, "π/2")]:
    t = angle / omega
    ref = QuantumCircuit(1); ref.rx(angle, 0)
    print(f"{name:3} «darbesi|pulse»: t = {t:.3f} µs   RX({name}) «ile aynı mı?|equal?»", Operator(pulse(omega, 0, t)).equiv(Operator(ref)), f"  P(1) = {p1(pulse(omega, 0, t)):.3f}")
'''),
    M("""## Ramsey girişimi

Ramsey deneyi: bir π/2 darbesi, τ süresince lazersiz bekleme, ikinci bir π/2 darbesi ve ölçüm. Bekleme sırasında Δ sapması bir faz biriktirir; bu, Z ekseni etrafında Δ·τ açısıyla bir dönüştür (RZ). Gürültü yoksa P(1) = ½·(1 + cos Δτ).""",
      """## Ramsey interference

The Ramsey experiment: a π/2 pulse, a wait of length τ without the laser, a second π/2 pulse and a measurement. During the wait the detuning Δ builds up a phase, which is a rotation by Δ·τ about the Z axis (RZ). Without noise, P(1) = ½·(1 + cos Δτ)."""),
    C('''
def ramsey(delta, tau):
    qc = QuantumCircuit(1)
    qc.rx(np.pi / 2, 0)
    qc.rz(delta * tau, 0)          # «bekleme: faz birikimi|wait: phase build-up»
    qc.rx(np.pi / 2, 0)
    return p1(qc)

D = TWO_PI * 0.8
for tau in [0.0, 0.3, 0.625, 1.25]:
    print(f"τ = {tau:5} µs   Qiskit = {ramsey(D, tau):.4f}   ½(1 + cos Δτ) = {0.5 * (1 + np.cos(D * tau)):.4f}")
'''),
    M("""## Saçaklar neden söner? Yarı durağan frekans gürültüsü

Gerçek bir deneyde atomun geçiş frekansı (yani Δ) her tekrarda biraz farklıdır: manyetik alan dalgalanır, lazer frekansı kayar. Δ'nın ortalaması Δ₀ ve standart sapması σ olan bir Gauss dağılımından geldiğini düşünelim. Her tekrar mükemmel bir Ramsey saçağı verir, ama ortalamaları söner:

P(1) = ½·(1 + e^(−σ²τ²/2)·cos Δ₀τ)

Bu zarf **Gauss biçimlidir**, yani e^(−(τ/T₂*)²) ve T₂* = √2/σ. Sitedeki laboratuvar ise sade bir üstel zarf e^(−τ/T₂*) kullanıyor; o biçim, hızlı ve belleksiz (beyaz) frekans gürültüsüne karşılık gelir. Yukarıda Qiskit ile doğruladığımız formülü 4000 rastgele Δ üzerinden ortalayalım.""",
      """## Why do the fringes decay? Quasi-static frequency noise

In a real experiment the atom's transition frequency, and so Δ, is slightly different in every repetition: the magnetic field fluctuates, the laser frequency drifts. Suppose Δ comes from a Gaussian distribution with mean Δ₀ and standard deviation σ. Each repetition gives a perfect Ramsey fringe, but their average decays:

P(1) = ½·(1 + e^(−σ²τ²/2)·cos Δ₀τ)

This envelope is **Gaussian**, e^(−(τ/T₂*)²) with T₂* = √2/σ. The lab on the site uses a simple exponential envelope e^(−τ/T₂*) instead; that shape corresponds to fast, memoryless (white) frequency noise. Let us average the formula we checked with Qiskit above over 4000 random values of Δ."""),
    C('''
rng = np.random.default_rng(1)
sigma = TWO_PI * 0.15
taus = np.linspace(0, 3, 121)
deltas = D + rng.normal(0, sigma, 4000)
avg = np.array([np.mean(0.5 * (1 + np.cos(deltas * t))) for t in taus])
gauss = 0.5 * (1 + np.exp(-(sigma * taus) ** 2 / 2) * np.cos(D * taus))
T2s = np.sqrt(2) / sigma
print(f"T₂* = √2/σ = {T2s:.3f} µs   «ortalama ile formül arasındaki en büyük fark|largest gap between average and formula»: {np.max(np.abs(avg - gauss)):.4f}")

plt.figure(figsize=(7, 3))
plt.plot(taus, avg, label="«4000 tekrarın ortalaması|average of 4000 repetitions»")
plt.plot(taus, 0.5 + 0.5 * np.exp(-(taus / T2s) ** 2), "--", c="k", lw=0.8, label="«Gauss zarf|Gaussian envelope»")
plt.plot(taus, 0.5 - 0.5 * np.exp(-(taus / T2s) ** 2), "--", c="k", lw=0.8)
plt.xlabel("τ (µs)"); plt.ylabel("P(1)"); plt.legend(); plt.grid(alpha=0.3); plt.show()
'''),
    M("""## Ölçümden T₂* çıkarmak

Deneyde P(1) her τ için sınırlı sayıda ölçümden tahmin edilir. 200 ölçümlük "veri" üretip iki zarfı da uyduralım. Gürültünün yarı durağan olduğu bu durumda Gauss zarf veriye belirgin biçimde daha iyi uyar. Gerçek deneylerde zarfın biçimi, gürültünün kaynağı hakkında ipucu verir.""",
      """## Extracting T₂* from measurements

In an experiment P(1) is estimated from a finite number of shots at each τ. Let us generate "data" with 200 shots per point and fit both envelopes. For this quasi-static noise the Gaussian envelope fits the data clearly better. In real experiments, the shape of the envelope gives a hint about the source of the noise."""),
    C('''
shots = 200
data = rng.binomial(shots, np.clip(avg, 0, 1)) / shots
f_exp = lambda t, T, d: 0.5 * (1 + np.exp(-t / T) * np.cos(d * t))
f_gau = lambda t, T, d: 0.5 * (1 + np.exp(-(t / T) ** 2) * np.cos(d * t))
pe, _ = curve_fit(f_exp, taus, data, p0=[1.5, D])
pg, _ = curve_fit(f_gau, taus, data, p0=[1.5, D])
for name, f, p in [("«üstel|exponential»", f_exp, pe), ("Gauss", f_gau, pg)]:
    print(f"{name:12}  T₂* = {p[0]:.3f} µs   Δ/2π = {p[1] / TWO_PI:.3f} MHz   «artık kareler toplamı|residual sum of squares» = {np.sum((f(taus, *p) - data) ** 2):.4f}")
'''),
    M("""## Alıştırmalar

1. Ω/2π = 0,8 MHz iken π darbesinin süresi kaç µs? Rezonansta P(1)'in 1 olduğunu `pulse` ile doğrula.
2. Ω/2π = 1 MHz, Δ/2π = 0,5 MHz iken kübit en fazla hangi olasılıkla |1⟩'e ulaşır? Formülle hesapla, Rabi eğrisinin tepesiyle karşılaştır.""",
      """## Exercises

1. With Ω/2π = 0.8 MHz, how long is a π pulse in µs? Check with `pulse` that P(1) = 1 on resonance.
2. With Ω/2π = 1 MHz and Δ/2π = 0.5 MHz, what is the highest probability with which the qubit reaches |1⟩? Compute it with the formula and compare with the peak of the Rabi curve."""),
    C('''
# «Çözümler|Solutions»
o = TWO_PI * 0.8
t_pi = np.pi / o
print(f"1) t_π = π/Ω = 1/(2·«0,8|0.8» MHz) = {t_pi:.4f} µs   P(1) = {p1(pulse(o, 0, t_pi)):.6f}")

o, d = TWO_PI * 1.0, TWO_PI * 0.5
peak = max(p1(pulse(o, d, t)) for t in np.linspace(0, 2, 2001))
print(f"2) (Ω/Ω_eff)² = 1/(1 + «0,5|0.5»²) = {o ** 2 / (o ** 2 + d ** 2):.4f}   «eğrinin tepesi|peak of the curve» = {peak:.4f}")
'''),
    outro(),
]

# ---------------------------------------------------------------- 14
NB['14-bb84-qkd'] = [
    intro('14', 'BB84 kuantum anahtar dağıtımı', 'BB84 quantum key distribution', 'Kuantum anahtar dağıtımı (BB84 QKD)', 'Quantum key distribution (BB84 QKD)',
          'Bu defterde BB84 protokolünü her fotonu bir kübit olan bir Qiskit devresi olarak kuracak, dinleyici Eve\'in ölçüp yeniden gönderme saldırısını ekleyecek, hata oranını (QBER) açıklanan bir örnekten tahmin edecek ve %11 güvenlik sınırına göre karar vereceksin.',
          'In this notebook you will build the BB84 protocol as a Qiskit circuit in which every photon is a qubit, add the eavesdropper Eve\'s intercept-resend attack, estimate the error rate (QBER) from a revealed sample and decide against the 11 % security limit.'),
    install('qiskit-aer matplotlib'),
    M("""## Protokol

1. **Alice** her foton için rastgele bir bit ve rastgele bir baz seçer: dik (+, yani |0⟩/|1⟩) ya da çapraz (×, yani |+⟩/|−⟩). Devrede bu, bit 1 ise X, baz × ise H kapısıdır.
2. **Eve** (varsa) fotonların bir kısmını kendi seçtiği rastgele bazda ölçer ve ölçtüğü durumu yeniden gönderir.
3. **Bob** her fotonu rastgele seçtiği bir bazda ölçer.
4. Alice ve Bob bazlarını açık kanalda karşılaştırır, aynı bazı seçtikleri bitleri saklar (**eleme**).

Bütün işlemler (X, H, ölçüm) Clifford işlemleri olduğu için Qiskit Aer'in **stabilizör** simülatörü yüzlerce kübiti tek devrede kolayca simüle eder (Gottesman–Knill teoremi; bkz. Donanım dersi).""",
      """## The protocol

1. **Alice** picks a random bit and a random basis for every photon: rectilinear (+, i.e. |0⟩/|1⟩) or diagonal (×, i.e. |+⟩/|−⟩). In the circuit this is an X gate if the bit is 1 and an H gate if the basis is ×.
2. **Eve** (if present) measures some of the photons in a random basis of her own and resends the state she measured.
3. **Bob** measures every photon in a randomly chosen basis.
4. Alice and Bob compare their bases over a public channel and keep the bits where they chose the same basis (**sifting**).

All operations (X, H, measurement) are Clifford operations, so the **stabilizer** simulator of Qiskit Aer easily simulates hundreds of qubits in one circuit (the Gottesman–Knill theorem; see the Hardware lesson)."""),
    C('''
import numpy as np
import matplotlib.pyplot as plt
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit_aer import AerSimulator

def bb84(n, eve_fraction, seed):
    rng = np.random.default_rng(seed)
    a_bits, a_bases = rng.integers(0, 2, n), rng.integers(0, 2, n)     # «baz: 0 = +, 1 = ×|basis: 0 = +, 1 = ×»
    b_bases = rng.integers(0, 2, n)
    eve_on, e_bases = rng.random(n) < eve_fraction, rng.integers(0, 2, n)

    q = QuantumRegister(n, "photon")
    ce, cb = ClassicalRegister(n, "eve"), ClassicalRegister(n, "bob")
    qc = QuantumCircuit(q, ce, cb)
    for i in range(n):
        if a_bits[i]: qc.x(i)                    # Alice
        if a_bases[i]: qc.h(i)
        if eve_on[i]:                            # «Eve: ölç ve aynı durumu yeniden gönder|Eve: measure and resend the same state»
            if e_bases[i]: qc.h(i)
            qc.measure(i, ce[i])
            if e_bases[i]: qc.h(i)
        if b_bases[i]: qc.h(i)                   # Bob
        qc.measure(i, cb[i])

    counts = AerSimulator(method="stabilizer", seed_simulator=seed).run(qc, shots=1).result().get_counts()
    bob_str = next(iter(counts)).split()[0]      # «ilk alan son eklenen kayıt (bob); sağdaki karakter foton 0|first field is the last register added (bob); rightmost character is photon 0»
    b_bits = np.array([int(c) for c in bob_str[::-1]])
    return a_bits, a_bases, b_bases, b_bits

a_bits, a_bases, b_bases, b_bits = bb84(1000, 0.0, seed=3)
keep = a_bases == b_bases
print("«elemeden sonra kalan bit|bits kept after sifting»:", keep.sum(), "/ 1000")
print("«Eve yokken uyuşmayan bit|mismatched bits without Eve»:", np.sum(a_bits[keep] != b_bits[keep]))
'''),
    M("""## QBER'i tahmin etmek

Alice ve Bob bütün anahtarı açıklarsa geriye gizli bir şey kalmaz. Bu yüzden elenmiş bitlerin rastgele bir bölümünü (burada %20) açık kanalda karşılaştırır, hata oranını bu örnekten tahmin eder ve açıklanan bitleri atarlar. QBER yaklaşık %11'in altındaysa kalan bitlerden hata düzeltme ve gizlilik büyütmeyle ortak gizli anahtar üretilebilir (Shor–Preskill sınırı); üstündeyse anahtar iptal edilir.""",
      """## Estimating the QBER

If Alice and Bob revealed the whole key, nothing secret would be left. So they compare a random part of the sifted bits (here 20 %) over the public channel, estimate the error rate from this sample and discard the revealed bits. If the QBER is below about 11 %, error correction and privacy amplification turn the remaining bits into a shared secret key (the Shor–Preskill bound); above it, the key is aborted."""),
    C('''
def run_protocol(n, eve_fraction, seed, sample=0.2):
    a_bits, a_bases, b_bases, b_bits = bb84(n, eve_fraction, seed)
    idx = np.flatnonzero(a_bases == b_bases)
    rng = np.random.default_rng(seed + 1)
    revealed = rng.random(idx.size) < sample
    qber_est = np.mean(a_bits[idx[revealed]] != b_bits[idx[revealed]])
    qber_all = np.mean(a_bits[idx] != b_bits[idx])
    return idx.size, revealed.sum(), qber_est, qber_all

for f in [0.0, 0.25, 0.5, 1.0]:
    n_sift, n_rev, est, true = run_protocol(1000, f, seed=7)
    verdict = "«anahtar üretilebilir|key can be made»" if est < 0.11 else "«İPTAL: dinleme var|ABORT: eavesdropping»"
    print(f"Eve: {f:4.0%}   «elenen|sifted» = {n_sift}   «açıklanan|revealed» = {n_rev}   «tahmini|estimated» QBER = {est:.3f}   («tümü|all»: {true:.3f})   → {verdict}")
'''),
    M("""## Neden %25?

Eve bir fotonu ölçtüğünde bazı %50 olasılıkla yanlış seçer. Yanlış bazda ölçtüğü foton, Alice'in bazında artık rastgele bir durumdadır; Bob doğru bazda ölçse bile %50 olasılıkla yanlış bit okur. Toplam: ½ · ½ = ¼. Eve fotonların f kadarını dinlerse beklenen QBER f/4 olur.""",
      """## Why 25 %?

When Eve measures a photon, she picks the wrong basis with probability 50 %. A photon measured in the wrong basis is now in a random state with respect to Alice's basis; even when Bob measures in the right basis he reads the wrong bit with probability 50 %. In total: ½ · ½ = ¼. If Eve listens to a fraction f of the photons, the expected QBER is f/4."""),
    C('''
fs = np.linspace(0, 1, 11)
qbers = [np.mean([run_protocol(1000, f, seed=s)[3] for s in range(5)]) for f in fs]
plt.figure(figsize=(7, 3))
plt.plot(fs, qbers, "o", label="«simülasyon (5 tekrar ortalaması)|simulation (mean of 5 runs)»")
plt.plot(fs, fs / 4, "--", c="k", lw=0.8, label="f/4")
plt.axhline(0.11, c="r", lw=0.8, label="%11")
plt.xlabel("«Eve'in dinlediği oran f|fraction f Eve listens to»"); plt.ylabel("QBER"); plt.legend(); plt.grid(alpha=0.3); plt.show()
'''),
    M("""## Alıştırmalar

1. Eve fotonların en fazla ne kadarını dinlerse QBER %11 sınırının altında kalır? Formülle hesapla ve simülasyonla kontrol et. (Not: Bu sınırın altında kalan dinleme, gizlilik büyütme adımında anahtardan "silinir".)
2. Eve bazını rastgele değil, hep + seçerse QBER ne olur? `bb84` fonksiyonunu buna göre değiştirip dene.""",
      """## Exercises

1. What is the largest fraction of photons Eve can listen to while the QBER stays below the 11 % limit? Compute it with the formula and check with the simulation. (Note: eavesdropping below this limit is "erased" from the key in the privacy amplification step.)
2. What is the QBER if Eve always picks the + basis instead of a random one? Change the `bb84` function accordingly and try it."""),
    C('''
# «Çözümler|Solutions»
f_max = 4 * 0.11
print(f"1) f/4 < «0,11|0.11» → f < {f_max:.2f};  «simülasyon|simulation» (f = {f_max:.2f}): QBER = {np.mean([run_protocol(2000, f_max, seed=s)[3] for s in range(5)]):.3f}")

def bb84_fixed_eve(n, seed):
    rng = np.random.default_rng(seed)
    a_bits, a_bases, b_bases = rng.integers(0, 2, n), rng.integers(0, 2, n), rng.integers(0, 2, n)
    qc = QuantumCircuit(QuantumRegister(n), ClassicalRegister(n, "eve"), ClassicalRegister(n, "bob"))
    for i in range(n):
        if a_bits[i]: qc.x(i)
        if a_bases[i]: qc.h(i)
        qc.measure(i, i)                         # «Eve hep + bazında ölçer|Eve always measures in the + basis»
        if b_bases[i]: qc.h(i)
        qc.measure(i, n + i)
    bob_str = next(iter(AerSimulator(method="stabilizer", seed_simulator=seed).run(qc, shots=1).result().get_counts())).split()[0]
    b_bits = np.array([int(c) for c in bob_str[::-1]])
    keep = a_bases == b_bases
    return np.mean(a_bits[keep] != b_bits[keep])

print(f"2) QBER = {bb84_fixed_eve(2000, seed=11):.3f}  «(yine ≈ %25: × bazındaki fotonların yarısında hata, + bazındakilerde hiç hata yok; ama Eve + bitlerini tam öğrenir)|(still ≈ 25 %: errors on half of the × photons, none on the + photons; but Eve learns the + bits exactly)»")
'''),
    outro(),
]


def build(lang):
    OUT[lang].mkdir(parents=True, exist_ok=True)
    paths = []
    for name, cells in NB.items():
        nb = nbf.v4.new_notebook()
        nb.metadata = {'kernelspec': {'name': 'python3', 'display_name': 'Python 3', 'language': 'python'},
                       'language_info': {'name': 'python'}, 'colab': {'provenance': []}}
        for c in cells:
            if c[0] == 'md':
                nb.cells.append(nbf.v4.new_markdown_cell(c[1] if lang == 'tr' else c[2]))
            else:
                nb.cells.append(nbf.v4.new_code_cell(pick(c[1], lang)))
        p = OUT[lang] / f'{name}.ipynb'
        nbf.write(nb, p)
        paths.append(p)
    return paths


def run(paths):
    from nbconvert.preprocessors import ExecutePreprocessor
    ok = True
    for p in paths:
        nb = nbf.read(p, as_version=4)
        try:
            ExecutePreprocessor(timeout=600, kernel_name='python3').preprocess(nb, {'metadata': {'path': str(p.parent)}})
            # Kurulum hücresinin çıktısını temizle (ortama göre değişir)
            nb.cells[1].outputs = []
            nb.cells[1].execution_count = None
            nbf.write(nb, p)
            print('ok  ', p.relative_to(ROOT))
        except Exception as ex:
            ok = False
            print('FAIL', p.relative_to(ROOT), str(ex)[-1500:])
    return ok


if __name__ == '__main__':
    paths = build('tr') + build('en')
    if '--run' in sys.argv and not run(paths):
        sys.exit(1)
    pub = ROOT / 'public' / 'notebooks'
    if pub.exists():
        shutil.rmtree(pub)
    shutil.copytree(ROOT / 'notebooks', pub, ignore=shutil.ignore_patterns('*.py'))
    print('public/notebooks güncellendi')
