// 3D simülasyonun metinleri (tr / en): senaryolar, adım açıklamaları, sahne etiketleri, arayüz.
import { pairsOf } from '../lib/quantum';

const fmtA = (t) => { const r = t / Math.PI; for (const d of [1, 2, 3, 4, 6, 8]) { const k = Math.round(r * d); if (Math.abs(r * d - k) < 1e-6) return k === 0 ? '0' : `${k < 0 ? '−' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}π${d === 1 ? '' : '/' + d}`; } return t.toFixed(3); };
const SINGLE = ['H', 'X', 'Y', 'Z', 'S', 'T', 'RX', 'RY', 'RZ'];

/* ============================== TÜRKÇE ============================== */
const TR = {
  labels: { trap: 'Paul tuzağı · RF elektrotlar', rail: 'Adresleme lazerleri · hareketli ray', laserA: 'Lazer A', laserB: 'Lazer B', pump: 'Pompa / algılama lazeri', lens: 'Objektif + kamera', cell: 'Ultra yüksek vakum hücresi', reservoir: 'Yedek atom deposu', aod: 'Hareketli cımbız (AOD)' },
  ui: {
    rigIon: 'Tuzaklı iyon kuantum bilgisayarı · 3D', rigAtom: 'Nötr atom kuantum bilgisayarı · optik cımbız dizisi · 3D',
    done: (n) => `TAMAMLANDI · ${n} adım`, result: 'Sonuç', replayNote: 'Tekrar oynatınca sonuç değişebilir. "⚡ 100 atış" ile istatistiği gör.',
    now: 'ŞİMDİ', next: 'SIRADAKİ', step: 'ADIM', play: '▶ Oynat', pause: '⏸ Duraklat', replay: '↻ Tekrar',
    probTitle: 'Olasılıklar · genlik²', probTitleList: 'En olası durumlar · genlik²',
    probNote: 'Çubuk yüksekliği = ölçüm olasılığı, renk = faz (mavi 0°, turuncu 180°, mor +90°, yeşil −90°). Etiket sırası Qiskit\'teki gibi: sağdaki bit q0.',
    probNoteList: (n) => `${n} kübit = 2^${n} = ${(2 ** n).toLocaleString('tr-TR')} olası durum. Sadece sıfır olmayan genlikler gösteriliyor. Renk = faz.`,
    noShots: 'Henüz ölçüm yok.', shotsTotal: (t) => `Toplam ${t} atış · `, moreTerms: (k) => `+ ${k} terim`, more: (k) => `… ve ${k} terim daha`,
  },
  customName: '7 · Laboratuvardan gelen devre',
  customIntro: 'Bu devre laboratuvarda senin kurduğun devre. Her kapı, tuzaklı iyonlara lazer darbeleriyle sırayla uygulanıyor.',
  honey: {
    name: '6 · 20 kübit bal peteği · nötr atom + yedek atom',
    init: 'Bir atom bulutundan (MOT) yakalanan atomlar, alttaki objektiften yukarı odaklanan <b>optik cımbızlarda</b> (soluk kırmızı ışınlar) tek tek tutuluyor ve bal peteği desenine dizilmiş durumda. Nötr atom bilgisayarlarında dizilim serbest: kare, üçgen, petek, istenen her şekil olabilir. Kırmızı pompa ışığı bütün atomları |0⟩\'a hazırlıyor. Sağdaki küçük grup <b>yedek atom deposu</b>: hesaba katılmıyorlar, kayıp olduğunda devreye girecekler.',
    h: (r) => `Merkeze yakın q${r} atomuna adresleme lazeri (mor) odaklanıyor ve atomu süperpozisyona alıyor. 20 kübitlik GHZ durumunu buradan başlatıp, dolanıklığı petek boyunca dalga gibi yayacağız.`,
    round: (k, i, R, last) => `<b>Rydberg kapıları · ${k} çift aynı anda</b> (tur ${i + 1}/${R}). Yeşil lazer her çiftteki atomları <b>Rydberg seviyesine</b> uyarıyor: dış elektron çekirdekten çok uzak bir yörüngeye çıkıyor ve atom yüzlerce kat "şişiyor" (yeşil küreler). Rydberg durumundaki bir atom, komşusunun da aynı duruma çıkmasını engeller. Buna <b>Rydberg blokajı</b> denir ve CNOT/CZ kapısı bu koşullu davranış üzerine kurulur. Nötr atomların büyük avantajı birbirinden uzak çiftlerin <b>paralel</b> işlenebilmesi. Pembe bağlar dolanıklığın petekte nasıl yayıldığını gösteriyor.` + (last ? ' <b>Son tur: 20 atomun hepsi artık tek bir GHZ durumunda.</b>' : ''),
    loss: (q) => `<b>Beklenmedik olay: q${q} atomu kayboldu!</b> Simülasyonda bunu uzaydan gelen yüksek enerjili bir parçacık olarak gösteriyoruz. Gerçek nötr atom sistemlerinde en yaygın neden, vakum odasında kalan tek tük gaz moleküllerinden birinin atoma çarpıp onu cımbızdan fırlatması. (Kozmik ışınlar ise asıl olarak süperiletken çipler için ciddi bir sorun.) Şansımıza q${q} henüz hesaba katılmamıştı, durumu sadece |0⟩'dı.`,
    detect: (q) => `<b>Kayıp tespiti:</b> Kısa bir görüntüleme darbesi bütün atomları bir anlığına parlatıyor ve kamera hangi cımbızın boş kaldığını görüyor. Kontrol bilgisayarı q${q} sitesini "boş" olarak işaretliyor (kırmızı halka). Hata düzeltme dilinde buna <b>silme hatası</b> (erasure) deniyor. Hatanın <i>nerede</i> olduğunu bilmek, onu düzeltmeyi çok daha kolay hâle getiriyor.`,
    refill: () => `<b>Yedek atom yerleştirme:</b> Hareketli cımbız (AOD ile yönlendirilen sarı lazer) depodan bir yedek atomu yakalıyor, diğer atomlara çarpmadan üstlerinden geçirip boş siteye taşıyor ve sabit cımbıza bırakıyor. Kısa bir pompa darbesiyle |0⟩'a hazırlanan atomla proses kaldığı yerden devam ediyor. <b>Önemli:</b> Kaybolan atom zaten dolanık olsaydı, taşıdığı kuantum bilgisi de onunla birlikte giderdi. O durumda bilgi, kuantum hata düzeltme kodlarıyla komşu atomlardaki fazlalıktan yeniden inşa edilir.`,
    m: 'Ölçüm: 20 atomun hepsi ya birlikte parlar ya birlikte karanlık kalır, yani sonuç |00…0⟩ ya da |11…1⟩. 2²⁰ ≈ 1 milyon olası sonuçtan sadece bu ikisi çıkabiliyor. Bu, 20 parçacığın tek bir kuantum nesnesi gibi davrandığının kanıtı.',
  },
  algos: (honey) => ({
    sup: { name: '1 · Süperpozisyon (H)', rig: 'ion', n: 1, steps: [{ t: 'init' }, { t: 'H', q: [0] }, { t: 'M' }] },
    interf: { name: '2 · Girişim (H ardından H)', rig: 'ion', n: 1, steps: [{ t: 'init' }, { t: 'H', q: [0] },
      { t: 'H', q: [0], d: 'İkinci Hadamard darbesi. Okun ekvatordan kuzey kutbuna geri döndüğünü izle. Matris diliyle: |1⟩\'e giden iki yolun genlikleri (+½ ve −½) birbirini götürüyor, |0⟩\'a gidenler (+½ ve +½) toplanıyor. Buna <b>girişim</b> denir. Sonuç rastgele değil, kesin olarak |0⟩.' },
      { t: 'M', d: 'İyon karanlık kalıyor, sonuç her seferinde %100 |0⟩. "⚡ 100 atış" ile dene.' }] },
    bell: { name: '3 · Bell durumu (2 kübit dolanıklık)', rig: 'ion', n: 2, steps: [{ t: 'init' }, { t: 'H', q: [0] }, { t: 'CX', q: [0, 1] },
      { t: 'M', d: 'İki iyon ya birlikte parlar (|11⟩) ya birlikte karanlık kalır (|00⟩). |01⟩ ya da |10⟩ asla çıkmaz. Tek tek sonuçlar rastgele ama her zaman <b>birbirine eşit</b>: dolanıklığın imzası bu.' }] },
    ghz: { name: '4 · GHZ durumu (4 kübit, iyon zinciri)', rig: 'ion', n: 4, steps: [{ t: 'init' }, { t: 'H', q: [0] }, { t: 'CX', q: [0, 1] },
      { t: 'CX', q: [1, 2], d: 'Dolanıklık zincirleniyor: q1 artık q0 ile dolanık ve kontrol kübiti olarak q2\'yi gruba bağlıyor.' },
      { t: 'CX', q: [2, 3], d: 'Dört iyon artık tek bir kuantum nesnesi gibi: (|0000⟩ + |1111⟩)/√2. Tüm okların merkeze çekildiğine bak.' },
      { t: 'M', d: 'Dört iyon ya hep birlikte parlar ya hep birlikte karanlık kalır.' }] },
    grover: { name: '5 · Grover araması (|11⟩ aranıyor)', rig: 'ion', n: 2, steps: [{ t: 'init' },
      { t: 'H', q: [0, 1], d: 'İki lazer paralel çalışıyor. Dört olası cevap (|00⟩, |01⟩, |10⟩, |11⟩) eşit %25 olasılıkla süperpozisyonda.' },
      { t: 'CZ', q: [0, 1], d: '<b>Kâhin (oracle):</b> aranan |11⟩ cevabının işaretini −\'ye çeviriyor. Olasılıklar hâlâ %25, ama |11⟩ çubuğunun rengi (faz) değişti. Bilgi şu an fazda saklı.' },
      { t: 'H', q: [0, 1], d: '<b>Difüzyon 1/5 (H):</b> H·X·CZ·X·H dizisi genlikleri ortalama etrafında yansıtıyor. Eksi işaretli genlik ortalamanın altında kaldığı için yansıyınca büyüyecek.' },
      { t: 'X', q: [0, 1], d: '<b>Difüzyon 2/5 (X):</b> π darbesi, |0⟩ ↔ |1⟩.' },
      { t: 'CZ', q: [0, 1], d: '<b>Difüzyon 3/5 (CZ):</b> Yansıtmanın kalbi.' },
      { t: 'X', q: [0, 1], d: '<b>Difüzyon 4/5 (X):</b> X kapılarını geri alıyoruz.' },
      { t: 'H', q: [0, 1], d: '<b>Difüzyon 5/5 (H):</b> Girişim tamamlanıyor: yanlış cevaplar birbirini söndürdü ve |11⟩ %100\'e çıktı.' },
      { t: 'M', d: 'İki iyon da parlıyor, sonuç |11⟩. Grover algoritması N elemanlı bir listede √N sorguda arama yapar.' }] },
    honey,
  }),
  stepInfo(st) {
    const qs = (st.q || []).map((q) => 'q' + q).join(' ve ');
    switch (st.t) {
      case 'init': return { title: 'Hazırlama · optik pompalama', short: 'Hazırla', desc: st.d || 'Kırmızı pompa lazeri zincirin tamamını aydınlatıyor. İyonlar foton soğurup yeniden yaydıkça |0⟩ seviyesine "düşüyor" ve birkaç mikrosaniye içinde hepsi |0⟩ durumunda toplanıyor. Bloch okları kuzey kutbunu (|0⟩) gösteriyor.' };
      case 'H': return { title: `Hadamard (H) → ${qs}`, short: `H ${qs}`, desc: st.d || `Lazer kafası ${qs} iyonunun hizasına kayıp ona odaklanıyor. Lazer frekansı |0⟩ ile |1⟩ arasındaki enerji farkına ayarlı, açık kaldığı sürece elektron iki seviye arasında dönüyor (<b>Rabi salınımı</b>). Hadamard oku kuzeyden ekvatora taşıyor: sonuç <b>eşit süperpozisyon</b>.` };
      case 'X': return { title: `X (NOT) → ${qs}`, short: `X ${qs}`, desc: st.d || 'π darbesi: ok kuzeyden güneye döner, |0⟩ ile |1⟩ yer değiştirir.' };
      case 'Y': return { title: `Y → ${qs}`, short: `Y ${qs}`, desc: st.d || 'y ekseni etrafında 180° dönüş. X gibi |0⟩ ↔ |1⟩ çevirir, ama ek bir faz (±i) ekler.' };
      case 'Z': return { title: `Z → ${qs}`, short: `Z ${qs}`, desc: st.d || 'z ekseni etrafında 180° dönüş: |1⟩ bileşeninin işareti ters döner. Olasılıklar değişmez, sadece faz değişir. Gerçek cihazlarda bu tür faz kapıları çoğu zaman lazer darbesi bile gerektirmez; kontrol yazılımı sonraki darbelerin fazını kaydırarak uygular.' };
      case 'S': case 'T': return { title: `${st.t} → ${qs}`, short: `${st.t} ${qs}`, desc: st.d || `z ekseni etrafında ${st.t === 'S' ? '90°' : '45°'} faz dönüşü. Ok ekvator üzerinde döner; ölçüm olasılıkları değişmez.` };
      case 'RX': case 'RY': case 'RZ': return { title: `${st.t}(${fmtA(st.theta)}) → ${qs}`, short: `${st.t} ${qs}`, desc: st.d || `${st.t[1].toLowerCase()} ekseni etrafında ${fmtA(st.theta)} kadar dönüş. Lazer darbesinin süresi ve fazı dönüş açısını ve eksenini belirler.` };
      case 'CX': { const P = pairsOf(st); return { title: P.length > 1 ? `CNOT × ${P.length} (paralel)` : `CNOT · q${P[0][0]} → q${P[0][1]}`, short: P.length > 1 ? `CNOT×${P.length}` : `CNOT ${P[0][0]}→${P[0][1]}`,
        desc: st.d || `İki lazer kontrol (q${P[0][0]}) ve hedef (q${P[0][1]}) iyonlarına aynı anda odaklanıyor. İyonlar Coulomb itmesiyle bir <b>yay zinciri</b> gibi birbirine bağlı. Lazerler zincirin ortak titreşimini (<b>fonon</b>) uyarıyor ve bu titreşim iki iyonun iç durumunu birbirine bağlıyor (Mølmer–Sørensen etkileşimi). Titreşim söndüğünde geride <b>dolanıklık</b> kalıyor. Bloch okları merkeze doğru küçülüyor: bilgi artık tek tek kübitlerde değil, aralarındaki korelasyonda.` }; }
      case 'CZ': { const [a, b] = pairsOf(st)[0]; return { title: `Kontrollü-Z · q${a}, q${b}`, short: 'CZ', desc: st.d || 'Sadece iki kübit de |1⟩ iken fazı ters çevirir. İki kübitlik bir kapı olduğu için iyonlarda yine ortak titreşim üzerinden uygulanır.' }; }
      case 'SWAP': { const [a, b] = pairsOf(st)[0]; return { title: `SWAP · q${a} ↔ q${b}`, short: `SWAP ${a}↔${b}`, desc: st.d || 'İki kübitin durumu yer değiştirir. Donanımda SWAP üç CNOT ile yapılır; simülasyonda bu üç parça art arda oynatılıyor. İyonlar fiziksel olarak yer değiştirmiyor, sadece taşıdıkları kuantum durumları değişiyor.' }; }
      case 'LOSS': return { title: `☄ Atom kaybı · q${st.q[0]}`, short: `☄ Kayıp q${st.q[0]}`, desc: st.d };
      case 'DETECT': return { title: 'Kayıp tespiti · görüntüleme', short: 'Tespit', desc: st.d };
      case 'REFILL': return { title: `Yedek atom → q${st.q[0]}`, short: `Yedek→q${st.q[0]}`, desc: st.d };
      case 'M': return { title: 'Ölçüm · durum algılama', short: 'Ölç', desc: st.d || 'Algılama lazeri ateşleniyor: |1⟩ durumundaki kübit foton saçıp parlıyor, |0⟩ durumundaki karanlık kalıyor. Kamera fotonları sayıyor. Süperpozisyon <b>çöküyor</b> ve sonuç olasılıklara göre rastgele seçiliyor.' };
      default: return { title: st.t, short: st.t, desc: st.d || '' };
    }
  },
};

/* ============================== ENGLISH ============================== */
const EN = {
  labels: { trap: 'Paul trap · RF electrodes', rail: 'Addressing lasers · moving rail', laserA: 'Laser A', laserB: 'Laser B', pump: 'Pump / detection laser', lens: 'Objective + camera', cell: 'Ultra-high vacuum cell', reservoir: 'Atom reservoir', aod: 'Moving tweezer (AOD)' },
  ui: {
    rigIon: 'Trapped-ion quantum computer · 3D', rigAtom: 'Neutral-atom quantum computer · optical tweezer array · 3D',
    done: (n) => `FINISHED · ${n} steps`, result: 'Result', replayNote: 'Play again and the result may change. Use "⚡ 100 shots" to see the statistics.',
    now: 'NOW', next: 'NEXT', step: 'STEP', play: '▶ Play', pause: '⏸ Pause', replay: '↻ Replay',
    probTitle: 'Probabilities · amplitude²', probTitleList: 'Most likely states · amplitude²',
    probNote: 'Bar height = measurement probability, colour = phase (blue 0°, orange 180°, purple +90°, green −90°). Labels follow Qiskit order: the rightmost bit is q0.',
    probNoteList: (n) => `${n} qubits = 2^${n} = ${(2 ** n).toLocaleString('en-US')} possible states. Only nonzero amplitudes are shown. Colour = phase.`,
    noShots: 'No measurements yet.', shotsTotal: (t) => `${t} shots in total · `, moreTerms: (k) => `+ ${k} terms`, more: (k) => `… and ${k} more terms`,
  },
  customName: '7 · Circuit from the lab',
  customIntro: 'This is the circuit you built in the lab. Each gate is applied to the trapped ions one after another with laser pulses.',
  honey: {
    name: '6 · 20-qubit honeycomb · neutral atoms + reservoir',
    init: 'Atoms captured from a cold atom cloud (MOT) are held one by one in <b>optical tweezers</b> (faint red beams focused upwards from the objective below) and arranged in a honeycomb pattern. In neutral-atom computers the layout is free: square, triangular, honeycomb, any shape. The red pump light prepares every atom in |0⟩. The small group on the right is the <b>atom reservoir</b>: these atoms are not part of the computation and step in when an atom is lost.',
    h: (r) => `The addressing laser (purple) focuses on atom q${r} near the centre and puts it into superposition. We start the 20-qubit GHZ state here and spread the entanglement through the honeycomb like a wave.`,
    round: (k, i, R, last) => `<b>Rydberg gates · ${k} pairs at once</b> (round ${i + 1}/${R}). The green laser excites the atoms of each pair to a <b>Rydberg level</b>: the outer electron moves to an orbit very far from the nucleus and the atom "swells" hundreds of times (green spheres). An atom in a Rydberg state prevents its neighbour from reaching the same state. This is the <b>Rydberg blockade</b>, and CNOT/CZ gates are built on this conditional behaviour. A big advantage of neutral atoms is that distant pairs can be processed <b>in parallel</b>. The pink bonds show how the entanglement spreads through the honeycomb.` + (last ? ' <b>Last round: all 20 atoms are now in a single GHZ state.</b>' : ''),
    loss: (q) => `<b>Unexpected event: atom q${q} is lost!</b> The simulation shows this as a high-energy particle from space. In real neutral-atom systems the most common cause is a stray gas molecule left in the vacuum chamber hitting the atom and knocking it out of its tweezer. (Cosmic rays are mainly a serious problem for superconducting chips.) Luckily q${q} had not yet joined the computation; its state was just |0⟩.`,
    detect: (q) => `<b>Loss detection:</b> A short imaging pulse makes every atom glow for a moment and the camera sees which tweezer is empty. The control computer marks site q${q} as "empty" (red ring). In error-correction language this is an <b>erasure error</b>. Knowing <i>where</i> an error happened makes it much easier to correct.`,
    refill: () => `<b>Placing a spare atom:</b> The moving tweezer (yellow laser steered by an AOD) grabs a spare atom from the reservoir, carries it over the other atoms to the empty site and hands it to the static tweezer. After a short pump pulse prepares it in |0⟩, the process continues where it left off. <b>Important:</b> if the lost atom had already been entangled, its quantum information would have left with it. In that case the information is rebuilt from the redundancy in neighbouring atoms using quantum error-correcting codes.`,
    m: 'Measurement: all 20 atoms either glow together or stay dark together, so the result is |00…0⟩ or |11…1⟩. Out of 2²⁰ ≈ 1 million possible outcomes only these two can appear. This is the proof that the 20 particles behave as a single quantum object.',
  },
  algos: (honey) => ({
    sup: { name: '1 · Superposition (H)', rig: 'ion', n: 1, steps: [{ t: 'init' }, { t: 'H', q: [0] }, { t: 'M' }] },
    interf: { name: '2 · Interference (H then H)', rig: 'ion', n: 1, steps: [{ t: 'init' }, { t: 'H', q: [0] },
      { t: 'H', q: [0], d: 'The second Hadamard pulse. Watch the arrow return from the equator to the north pole. In matrix language: the amplitudes of the two paths to |1⟩ (+½ and −½) cancel, those to |0⟩ (+½ and +½) add up. This is <b>interference</b>. The result is not random; it is |0⟩ with certainty.' },
      { t: 'M', d: 'The ion stays dark: the result is |0⟩ 100% of the time. Try "⚡ 100 shots".' }] },
    bell: { name: '3 · Bell state (2-qubit entanglement)', rig: 'ion', n: 2, steps: [{ t: 'init' }, { t: 'H', q: [0] }, { t: 'CX', q: [0, 1] },
      { t: 'M', d: 'The two ions either glow together (|11⟩) or stay dark together (|00⟩). |01⟩ or |10⟩ never appear. Individual results are random but always <b>equal to each other</b>: this is the signature of entanglement.' }] },
    ghz: { name: '4 · GHZ state (4 qubits, ion chain)', rig: 'ion', n: 4, steps: [{ t: 'init' }, { t: 'H', q: [0] }, { t: 'CX', q: [0, 1] },
      { t: 'CX', q: [1, 2], d: 'The entanglement is chained: q1 is now entangled with q0 and, as a control qubit, brings q2 into the group.' },
      { t: 'CX', q: [2, 3], d: 'The four ions now behave as a single quantum object: (|0000⟩ + |1111⟩)/√2. Notice how all the arrows have shrunk to the centre.' },
      { t: 'M', d: 'The four ions either all glow or all stay dark.' }] },
    grover: { name: "5 · Grover's search (looking for |11⟩)", rig: 'ion', n: 2, steps: [{ t: 'init' },
      { t: 'H', q: [0, 1], d: 'Two lasers work in parallel. The four possible answers (|00⟩, |01⟩, |10⟩, |11⟩) are in superposition with 25% probability each.' },
      { t: 'CZ', q: [0, 1], d: '<b>Oracle:</b> flips the sign of the answer |11⟩. The probabilities are still 25%, but the colour (phase) of the |11⟩ bar changed. The information is now hidden in the phase.' },
      { t: 'H', q: [0, 1], d: '<b>Diffusion 1/5 (H):</b> the sequence H·X·CZ·X·H reflects the amplitudes about their mean. The negative amplitude lies below the mean, so the reflection makes it grow.' },
      { t: 'X', q: [0, 1], d: '<b>Diffusion 2/5 (X):</b> a π pulse, |0⟩ ↔ |1⟩.' },
      { t: 'CZ', q: [0, 1], d: '<b>Diffusion 3/5 (CZ):</b> the heart of the reflection.' },
      { t: 'X', q: [0, 1], d: '<b>Diffusion 4/5 (X):</b> undo the X gates.' },
      { t: 'H', q: [0, 1], d: '<b>Diffusion 5/5 (H):</b> the interference completes: wrong answers cancelled each other and |11⟩ reached 100%.' },
      { t: 'M', d: "Both ions glow: the result is |11⟩. Grover's algorithm searches a list of N items with about √N queries." }] },
    honey,
  }),
  stepInfo(st) {
    const qs = (st.q || []).map((q) => 'q' + q).join(' and ');
    switch (st.t) {
      case 'init': return { title: 'Preparation · optical pumping', short: 'Prepare', desc: st.d || 'The red pump laser illuminates the whole chain. As the ions absorb and re-emit photons they "fall" into the |0⟩ level, and within a few microseconds all of them are in |0⟩. The Bloch arrows point to the north pole (|0⟩).' };
      case 'H': return { title: `Hadamard (H) → ${qs}`, short: `H ${qs}`, desc: st.d || `The laser head slides to ion ${qs} and focuses on it. The laser frequency matches the energy difference between |0⟩ and |1⟩; while it is on, the electron rotates between the two levels (<b>Rabi oscillation</b>). The Hadamard takes the arrow from the north pole to the equator: the result is an <b>equal superposition</b>.` };
      case 'X': return { title: `X (NOT) → ${qs}`, short: `X ${qs}`, desc: st.d || 'A π pulse: the arrow turns from north to south and |0⟩ and |1⟩ swap.' };
      case 'Y': return { title: `Y → ${qs}`, short: `Y ${qs}`, desc: st.d || 'A 180° rotation about the y axis. Like X it flips |0⟩ ↔ |1⟩, but adds an extra phase (±i).' };
      case 'Z': return { title: `Z → ${qs}`, short: `Z ${qs}`, desc: st.d || 'A 180° rotation about the z axis: the sign of the |1⟩ component flips. The probabilities stay the same, only the phase changes. On real devices such phase gates often need no laser pulse at all; the control software applies them by shifting the phase of later pulses.' };
      case 'S': case 'T': return { title: `${st.t} → ${qs}`, short: `${st.t} ${qs}`, desc: st.d || `A ${st.t === 'S' ? '90°' : '45°'} phase rotation about the z axis. The arrow turns along the equator; measurement probabilities do not change.` };
      case 'RX': case 'RY': case 'RZ': return { title: `${st.t}(${fmtA(st.theta)}) → ${qs}`, short: `${st.t} ${qs}`, desc: st.d || `A rotation by ${fmtA(st.theta)} about the ${st.t[1].toLowerCase()} axis. The duration and phase of the laser pulse set the rotation angle and axis.` };
      case 'CX': { const P = pairsOf(st); return { title: P.length > 1 ? `CNOT × ${P.length} (parallel)` : `CNOT · q${P[0][0]} → q${P[0][1]}`, short: P.length > 1 ? `CNOT×${P.length}` : `CNOT ${P[0][0]}→${P[0][1]}`,
        desc: st.d || `Two lasers focus on the control (q${P[0][0]}) and target (q${P[0][1]}) ions at the same time. The ions never touch, but the Coulomb repulsion links them like a <b>chain of springs</b>. The lasers excite a shared vibration of the chain (a <b>phonon</b>) that couples the internal states of the two ions (the Mølmer–Sørensen interaction). When the vibration dies away, <b>entanglement</b> remains. The Bloch arrows shrink towards the centre: the information is no longer in the individual qubits but in their correlation.` }; }
      case 'CZ': { const [a, b] = pairsOf(st)[0]; return { title: `Controlled-Z · q${a}, q${b}`, short: 'CZ', desc: st.d || 'Flips the phase only when both qubits are |1⟩. Being a two-qubit gate, on ions it is also applied through the shared vibration.' }; }
      case 'SWAP': { const [a, b] = pairsOf(st)[0]; return { title: `SWAP · q${a} ↔ q${b}`, short: `SWAP ${a}↔${b}`, desc: st.d || 'The states of two qubits are exchanged. In hardware a SWAP takes three CNOTs; the simulation plays these three parts one after another. The ions do not physically move; only the quantum states they carry are exchanged.' }; }
      case 'LOSS': return { title: `☄ Atom loss · q${st.q[0]}`, short: `☄ Loss q${st.q[0]}`, desc: st.d };
      case 'DETECT': return { title: 'Loss detection · imaging', short: 'Detect', desc: st.d };
      case 'REFILL': return { title: `Spare atom → q${st.q[0]}`, short: `Spare→q${st.q[0]}`, desc: st.d };
      case 'M': return { title: 'Measurement · state detection', short: 'Measure', desc: st.d || 'The detection laser fires: a qubit in |1⟩ scatters photons and glows, a qubit in |0⟩ stays dark. The camera counts the photons. The superposition <b>collapses</b> and the result is chosen at random according to the probabilities.' };
      default: return { title: st.t, short: st.t, desc: st.d || '' };
    }
  },
};

export const SINGLE_GATES = SINGLE;
export function simText(lang) { return lang === 'en' ? EN : TR; }
