/** Algoritma laboratuvarlarının arayüz metinleri (tr / en). */
export const DJ = {
  tr: {
    title: 'Deutsch–Jozsa laboratuvarı', tag: 'Etkileşimli',
    oracle: 'Gizli fonksiyon f', reroll: 'Yeni rastgele dengeli f',
    oracles: ['Sabit: f(x) = 0', 'Sabit: f(x) = 1', 'Dengeli: f(x) = x₀', 'Dengeli: f(x) = x₀ ⊕ x₁ ⊕ x₂', 'Dengeli: rastgele'],
    truth: 'Doğruluk tablosu (normalde gizli)', show: 'Göster', hide: 'Gizle',
    steps: ['Başlangıç: |000⟩|0⟩', 'X: yardımcı kübit |1⟩', 'H: hepsi süperpozisyonda', 'Kâhin: f bir kez sorgulanır', 'H: giriş kübitlerine tekrar'],
    back: '← Geri', fwd: 'İleri →', all: 'Hepsini çalıştır', reset: '↺ Başa dön',
    regLabel: 'Giriş yazmacının genlikleri (yardımcı kübit ayrı tutuldu)', anc: 'Yardımcı kübit',
    p000: 'P(000) =', constant: 'Sonuç: SABİT', balanced: 'Sonuç: DENGELİ', pending: 'Son adıma kadar ilerle.',
    hint: 'Çubuklar giriş yazmacının gerçel genlikleri: yukarı = pozitif, aşağı = negatif. Kâhin adımında işaretlerin nasıl değiştiğine (faz geri tepmesi) dikkat et.',
  },
  en: {
    title: 'Deutsch–Jozsa lab', tag: 'Interactive',
    oracle: 'Hidden function f', reroll: 'New random balanced f',
    oracles: ['Constant: f(x) = 0', 'Constant: f(x) = 1', 'Balanced: f(x) = x₀', 'Balanced: f(x) = x₀ ⊕ x₁ ⊕ x₂', 'Balanced: random'],
    truth: 'Truth table (normally hidden)', show: 'Show', hide: 'Hide',
    steps: ['Start: |000⟩|0⟩', 'X: ancilla to |1⟩', 'H: everything in superposition', 'Oracle: f is queried once', 'H: on the input qubits again'],
    back: '← Back', fwd: 'Next →', all: 'Run all', reset: '↺ Restart',
    regLabel: 'Amplitudes of the input register (ancilla kept separate)', anc: 'Ancilla qubit',
    p000: 'P(000) =', constant: 'Result: CONSTANT', balanced: 'Result: BALANCED', pending: 'Step through to the end.',
    hint: 'The bars are the real amplitudes of the input register: up = positive, down = negative. Watch how the signs change at the oracle step (phase kickback).',
  },
};

export const GROVER = {
  tr: {
    title: 'Grover laboratuvarı', tag: 'Etkileşimli',
    n: 'Kübit sayısı', marked: 'Aranan değer', clickHint: '(ya da bir çubuğa tıkla)',
    oracle: '① Kâhin', diffuse: '② Difüzyon', iter: 'Tam iterasyon (① + ②)', best: 'En iyi sayıda iterasyon', reset: '↺ Sıfırla', measure: 'Ölç',
    amps: 'Genlikler · sarı kesikli çizgi = ortalama', iterN: 'İterasyon', success: 'Aranan değeri bulma olasılığı', optimal: 'En iyi iterasyon sayısı',
    curve: 'Başarı olasılığı – iterasyon sayısı', got: 'Ölçüm sonucu', found: 'bulundu!', miss: 'yanlış; tekrar dene',
    afterOracle: 'Kâhin, aranan değerin genliğini ters çevirdi. Olasılıklar henüz değişmedi.',
    afterDiffuse: 'Difüzyon her genliği ortalamanın öbür yanına yansıttı: ters çevrilen genlik büyüdü, diğerleri küçüldü.',
    over: 'Dikkat: en iyi noktayı geçtin. İterasyona devam edince başarı olasılığı yeniden düşer.',
  },
  en: {
    title: 'Grover lab', tag: 'Interactive',
    n: 'Number of qubits', marked: 'Marked value', clickHint: '(or click a bar)',
    oracle: '① Oracle', diffuse: '② Diffusion', iter: 'Full iteration (① + ②)', best: 'Optimal number of iterations', reset: '↺ Reset', measure: 'Measure',
    amps: 'Amplitudes · dashed yellow line = mean', iterN: 'Iteration', success: 'Probability of finding the marked value', optimal: 'Optimal number of iterations',
    curve: 'Success probability vs. iterations', got: 'Measurement result', found: 'found!', miss: 'wrong; try again',
    afterOracle: 'The oracle flipped the sign of the marked amplitude. The probabilities have not changed yet.',
    afterDiffuse: 'Diffusion reflected every amplitude to the other side of the mean: the flipped amplitude grew, the others shrank.',
    over: 'Careful: you passed the optimum. More iterations make the success probability drop again.',
  },
};

export const QFTL = {
  tr: {
    title: 'Kuantum Fourier dönüşümü laboratuvarı', tag: 'Etkileşimli',
    n: 'Kübit sayısı', input: 'Giriş durumu', basis: 'Taban durumu |x⟩', periodic: 'Periyodik durum', x: 'x =', r: 'periyot r =', shift: 'kaydırma =',
    inT: 'Giriş', outT: 'QFT çıktısı', applyQ: 'QFT uygula', inv: 'Ters QFT', clock: 'Her daire bir taban durumu: okun uzunluğu genliğin büyüklüğü, açısı faz.',
    basisNote: (x: number, N: number) => `|${x}⟩ girişinde bütün çıktı genlikleri eşit büyüklükte; faz her adımda 360°·${x}/${N} kadar dönüyor. Giriş sayısı bir "frekansa" dönüştü.`,
    perNote: (r: number, N: number) => `Periyodik girişin çıktısında olasılık sadece N/r = ${(N / r).toFixed(2)} sayısının katlarında toplanıyor. Kaydırma (başlangıç noktası) çıktının fazlarını değiştirir ama olasılıklarını değiştirmez.`,
  },
  en: {
    title: 'Quantum Fourier transform lab', tag: 'Interactive',
    n: 'Number of qubits', input: 'Input state', basis: 'Basis state |x⟩', periodic: 'Periodic state', x: 'x =', r: 'period r =', shift: 'offset =',
    inT: 'Input', outT: 'QFT output', applyQ: 'Apply QFT', inv: 'Inverse QFT', clock: 'Each circle is a basis state: the arrow length is the amplitude magnitude, its angle the phase.',
    basisNote: (x: number, N: number) => `For input |${x}⟩ all output amplitudes have the same magnitude; the phase turns by 360°·${x}/${N} at each step. The input number became a "frequency".`,
    perNote: (r: number, N: number) => `For a periodic input the output probability gathers only on multiples of N/r = ${(N / r).toFixed(2)}. The offset (starting point) changes the output phases but not the probabilities.`,
  },
};

export const QPEL = {
  tr: {
    title: 'Faz kestirimi laboratuvarı', tag: 'Etkileşimli',
    phi: 'Gizli faz φ', t: 'Sayma kübiti t', dist: 'Sayma yazmacının ölçüm dağılımı',
    best: 'En olası sonuç', est: 'Kestirim y / 2ᵗ', err: 'Hata', exact: 'φ, t bitle tam yazılabiliyor: sonuç kesin.',
    approx: 'φ, t bitle tam yazılamıyor: olasılık en yakın değerlerin çevresine yayılıyor. t\'yi artırınca tepe sivrileşir.',
    measure: 'Ölç', got: 'Ölçülen',
  },
  en: {
    title: 'Phase estimation lab', tag: 'Interactive',
    phi: 'Hidden phase φ', t: 'Counting qubits t', dist: 'Measurement distribution of the counting register',
    best: 'Most likely outcome', est: 'Estimate y / 2ᵗ', err: 'Error', exact: 'φ can be written exactly with t bits: the result is certain.',
    approx: 'φ cannot be written exactly with t bits: the probability spreads around the nearest values. Increase t and the peak sharpens.',
    measure: 'Measure', got: 'Measured',
  },
};

export const VQEL = {
  tr: {
    title: 'VQE laboratuvarı: iki spinin taban enerjisi', tag: 'Etkileşimli',
    h: 'Alan şiddeti h', ent: 'CNOT (dolanıklık) kullan', land: 'Enerji yüzeyi E(θ₀, θ₁) · koyu = düşük enerji · tıklayarak parametre seç',
    opt: 'Optimize et', reset: '↺ Rastgele başlangıç', E: 'Ölçülen enerji ⟨H⟩', exact: 'Tam taban enerjisi', gap: 'Fark',
    noEnt: 'CNOT kapalıyken ansatz sadece dolanık olmayan durumları üretebilir; en iyi enerji tam değerin üstünde kalır.',
    yesEnt: 'CNOT açıkken ansatz tam taban durumuna ulaşabilir.', steps: 'adım',
  },
  en: {
    title: 'VQE lab: ground energy of two spins', tag: 'Interactive',
    h: 'Field strength h', ent: 'Use CNOT (entanglement)', land: 'Energy landscape E(θ₀, θ₁) · dark = low energy · click to choose parameters',
    opt: 'Optimize', reset: '↺ Random start', E: 'Measured energy ⟨H⟩', exact: 'Exact ground energy', gap: 'Gap',
    noEnt: 'Without the CNOT the ansatz can only produce unentangled states; the best energy stays above the exact value.',
    yesEnt: 'With the CNOT the ansatz can reach the exact ground state.', steps: 'steps',
  },
};

export const QAOAL = {
  tr: {
    title: 'QAOA laboratuvarı: en büyük kesim (MaxCut)', tag: 'Etkileşimli',
    graph: 'Grafik', graphs: ['Kare (4 düğüm)', 'Kare + köşegen', 'Beşgen + köşegen', 'İki üçgen (6 düğüm)'],
    land: '⟨C⟩(γ, β) · açık renk = daha iyi · tıklayarak parametre seç', opt: 'En iyi γ, β\'yı bul', measure: 'Ölç (bir çözüm örnekle)',
    exp: 'Beklenen kesim ⟨C⟩', best: 'En büyük kesim', ratio: 'Yaklaşım oranı ⟨C⟩ / en büyük', dist: 'En olası 8 çözüm',
    sample: 'Örneklenen çözüm', cut: 'kesilen kenar', optimal: 'en iyi çözüm!',
    note: 'Düğüm renkleri iki grubu gösteriyor; kesik çizgiler iki grup arasında kalan (kesilen) kenarlar.',
  },
  en: {
    title: 'QAOA lab: maximum cut (MaxCut)', tag: 'Interactive',
    graph: 'Graph', graphs: ['Square (4 nodes)', 'Square + diagonal', 'Pentagon + diagonal', 'Two triangles (6 nodes)'],
    land: '⟨C⟩(γ, β) · bright = better · click to choose parameters', opt: 'Find the best γ, β', measure: 'Measure (sample a solution)',
    exp: 'Expected cut ⟨C⟩', best: 'Maximum cut', ratio: 'Approximation ratio ⟨C⟩ / max', dist: 'Top 8 solutions',
    sample: 'Sampled solution', cut: 'edges cut', optimal: 'optimal solution!',
    note: 'Node colours show the two groups; dashed lines are the edges between the groups (the cut edges).',
  },
};

export const LAB = {
  tr: {
    nq: 'Kübit sayısı', presets: 'Hazır devre', clear: 'Temizle', undo: 'Geri al',
    presetNames: { empty: 'Boş', superposition: 'Süperpozisyon', interference: 'Girişim (H, H)', bell: 'Bell durumu', ghz: 'GHZ (3 kübit)', grover: 'Grover (2 kübit, |11⟩)', kickback: 'Faz geri tepmesi', rotation: 'Döndürme kapıları' },
    palette: 'Kapı seç, sonra devrede bir hücreye tıkla', erase: 'Sil', angle: 'Açı',
    twoHint: 'İki kübitli kapı: önce kontrol, sonra aynı sütunda hedef kübite tıkla.',
    pending: (q: number) => `Kontrol q${q} seçildi; şimdi aynı sütunda hedef kübite tıkla (Esc: iptal).`,
    upto: 'Durumu göster', after: 'sütundan sonra', all: 'tüm devre',
    state: 'Durum vektörü', probs: 'Ölçüm olasılıkları · renk = faz',
    order: "Kübit sırası Qiskit'teki gibi: etiketin en sağındaki bit q0. Örneğin |01⟩, q1 = 0 ve q0 = 1 demek. Nielsen & Chuang gibi ders kitaplarının çoğu ise en soldaki biti ilk kübit olarak yazar; karşılaştırırken etiketi ters oku.", bloch: 'Kübitlerin Bloch küreleri (dolanık kübitin oku kısalır)',
    shots: '1000 kez ölç', shotsT: '1000 atışın sonucu',
    run3d: '3D donanımda çalıştır →', run3dNote: 'Devren tuzaklı iyon simülasyonunda adım adım oynatılır.',
    code: 'Qiskit kodu', copy: 'Kopyala', copied: 'Kopyalandı!', share: 'Paylaşım bağlantısını kopyala', shareDone: 'Bağlantı kopyalandı!',
    len: 'ok uzunluğu',
  },
  en: {
    nq: 'Qubits', presets: 'Preset', clear: 'Clear', undo: 'Undo',
    presetNames: { empty: 'Empty', superposition: 'Superposition', interference: 'Interference (H, H)', bell: 'Bell state', ghz: 'GHZ (3 qubits)', grover: 'Grover (2 qubits, |11⟩)', kickback: 'Phase kickback', rotation: 'Rotation gates' },
    palette: 'Pick a gate, then click a cell in the circuit', erase: 'Erase', angle: 'Angle',
    twoHint: 'Two-qubit gate: click the control first, then the target qubit in the same column.',
    pending: (q: number) => `Control q${q} selected; now click the target qubit in the same column (Esc: cancel).`,
    upto: 'Show the state', after: 'after column', all: 'whole circuit',
    state: 'State vector', probs: 'Measurement probabilities · colour = phase',
    order: 'Qubit order as in Qiskit: the rightmost bit of a label is q0. For example |01⟩ means q1 = 0 and q0 = 1. Most textbooks, such as Nielsen & Chuang, write the first qubit on the left; read the label backwards when you compare.', bloch: 'Bloch spheres of the qubits (an entangled qubit has a shorter arrow)',
    shots: 'Measure 1000 times', shotsT: 'Result of 1000 shots',
    run3d: 'Run on 3D hardware →', run3dNote: 'Your circuit plays step by step in the trapped-ion simulation.',
    code: 'Qiskit code', copy: 'Copy', copied: 'Copied!', share: 'Copy share link', shareDone: 'Link copied!',
    len: 'arrow length',
  },
};
