export const STR = {
  tr: {
    docTitle: 'Beyinden Triptofana · Süper Işıma · Gerçekliğin Geleceği Quantum',
    title: 'Triptofan Süper Işıması',
    subtitle: 'Mikrotübüllerdeki triptofan ağlarında tek bir uyarımın kuantum dinamiği',
    model: 'Model ve kaynaklar',
    structure: 'Yapı',
    size: 'Boyut',
    sizes: { dimer: 'Tek tübülin dimeri (8 Trp)', 1: '1 sarmal · 13 dimer (104 Trp)', 2: '2 sarmal (208 Trp)', 3: '3 sarmal (312 Trp)', 4: '4 sarmal (416 Trp)', 6: '6 sarmal (624 Trp)' },
    tpl: 'Trp yerleşimi (temsilî)',
    tpls: { A: 'A · varsayılan', B: 'B', C: 'C' },
    orient: 'Geçiş dipolleri',
    orients: { native: 'Yapıya bağlı (şablon)', axial: 'Hepsi eksene paralel (ideal)', random: 'Rastgele (simetri yok)' },
    env: 'Ortam',
    disorder: 'Statik düzensizlik W',
    temp: 'Sıcaklık T',
    kT: 'kT',
    newReal: 'Yeni düzensizlik örneği',
    excitation: 'Uyarım (t = 0)',
    exc: {
      center: 'Tek Trp · ortada',
      end: 'Tek Trp · uçta',
      'uv-par': 'UV ışık · eksene paralel kutuplanma',
      'uv-perp': 'UV ışık · eksene dik kutuplanma',
      bright: 'En parlak özdurum',
      lowest: 'En düşük enerjili durum',
      click: 'Seçilen Trp',
    },
    cap: {
      center: 'Bir foton ortadaki tek bir Trp\'yi uyarıyor. Parlaklık olasılığı, renk göreli fazı gösterir; uyarımın komşulara nasıl yayıldığını izle (doğrusal zamanda en iyi görünür).',
      end: 'Uyarım bir uçtan başlıyor: karşı uca ne kadar ulaşabildiğine bak ("kuantum fiber optik" iddiası).',
      'uv-par': 'UV ışık, eksene paralel kutuplanmış bir dalga olarak ağın tamamını aynı anda uyarıyor. Parlak özdurumlara düşen pay pikosaniyeler içinde ışıyıp gidiyor (mor fotonlar); karanlık durumlara düşen pay nanosaniyelerce kalıyor.',
      'uv-perp': 'Kutuplanma eksene dik: bu kez başka dipoller uyarılıyor. Süper ışımanın geometriye ne kadar bağlı olduğunu paralel kutuplanmayla karşılaştır.',
      bright: 'En parlak özdurum. Aynı renkteki Trp\'ler aynı fazda salınıyor; dipolleri birbirini güçlendirdiği için ışıma hızı η kat artıyor.',
      lowest: 'Bandın en alt durumu: oda sıcaklığında en çok dolan durumlardan biri. Parlak mı karanlık mı olduğunu Spektrum sekmesinde gör.',
      click: 'Seçtiğin Trp\'den başlayan uyarım. Başka bir Trp\'ye tıklayarak yeniden başlatabilirsin.',
    },
    clickHint: 'Sahnede bir Trp\'ye tıklayarak uyarımı oradan başlatabilirsin.',
    view: 'Görünüm',
    shell: 'Protein kabuğu',
    dipoles: 'Dipol okları',
    photons: 'Yayılan fotonlar',
    phase: 'Faz rengi',
    resetCam: 'Kamerayı sıfırla',
    axisView: 'Eksenden bak',
    results: 'Sonuçlar',
    N: 'Trp sayısı',
    length: 'Uzunluk',
    eta: 'Süper ışıma çarpanı η = Γmax/γ',
    tauBright: 'En parlak durumun ömrü',
    gT: 'Isıl ortalama ⟨Γ⟩/γ',
    qy: 'Floresans verimi (model)',
    qyExp: 'deney: Trp %12,4 · dimer %10,6 · mikrotübül %17,6',
    computing: 'Hesaplanıyor…',
    computed: (ms) => `Çözüldü (${ms} ms)`,
    tabs: { claims: 'İddia laboratuvarı', spectrum: 'Spektrum', dynamics: 'Dinamik', sweeps: 'Taramalar', scales: 'Zaman ölçekleri' },
    play: 'Oynat', pause: 'Duraklat', restart: 'Baştan',
    timeMode: { log: 'Logaritmik zaman (1 fs → 10 ns)', lin: 'Doğrusal zaman (0 → 3 ps)' },
    speed: 'Hız',
    hud: { t: 't', P: 'Uyarılmış kalma olasılığı', pr: 'Yayıldığı Trp sayısı (katılım oranı)', rms: 'Başlangıçtan RMS uzaklık', rate: 'Anlık ışıma hızı' },
    spectrumTitle: 'Özdurumlar: enerji ve ışıma hızı',
    spectrumX: 'Enerji (cm⁻¹, tek Trp geçişine göre)',
    spectrumY: 'Γ / γ (log)',
    spectrumNote: (b, d, n) => `${n} durumun ${b} tanesi parlak (Γ > γ), ${d} tanesi karanlık (Γ < 0,1γ). Nokta parlaklığı, T sıcaklığındaki Boltzmann ağırlığını gösterir.`,
    dynTitle: 'Uyarılmış kalma olasılığı P(t)',
    dynRef: 'Tek Trp (e^(−γt))',
    dynCur: 'Seçili uyarım',
    spreadTitle: 'Uyarımın yayılması (tek Trp, ortada)',
    spreadPR: 'Katılım oranı (Trp)',
    spreadRMS: 'RMS uzaklık (nm)',
    sweepW: 'η ve verim · düzensizliğe göre',
    sweepN: 'Verim · yapı büyüklüğüne göre',
    runSweepW: 'Düzensizlik taraması',
    runSweepN: 'Boyut taraması',
    sweepNote: 'Taramalar 3 düzensizlik örneğinin ortalamasıdır; büyük yapılarda birkaç saniye sürebilir.',
    expPts: 'Deney (Babcock 2024, 280 nm)',
    modelPts: 'Model',
    scalesTitle: 'Zaman ölçekleri (logaritmik)',
    scaleItems: {
      bright: 'En parlak durumun ışıma süresi (bu yapı)',
      thermal: 'Isıl dengedeki ortalama ışıma süresi',
      single: 'Tek Trp ışıma süresi (μ = 6 D)',
      spread: 'Uyarımın yapıya yayılma süresi',
      ap: 'Nöronda aksiyon potansiyeli (~1 ms)',
      paper: 'Makalede en parlak durumlar (10⁵ Trp): yüzlerce fs',
    },
    claimsIntro: 'Metindeki iddiaları bu modelde sına. "Dene" düğmesi deneyi kurar; karar, şu anki ayarlarla hesaplanan sonuçlardan çıkar.',
    claimsNote: 'Kararlar bu basitleştirilmiş modele aittir (en fazla 624 Trp, temsilî geometri). Gerçek ağlar 10⁵ Trp\'ye ulaşır.',
    tryIt: 'Dene',
    verdict: { yes: 'Doğru', partial: 'Kısmen', no: 'Desteklenmiyor', na: 'Bu modelle sınanamaz', pending: 'Önce dene' },
    claims: [
      { q: 'Her tübülin dimerinde 8 triptofan bulunur.' },
      { q: 'Tek bir foton bir moleküle çarpınca uyarım binlerce triptofana yayılır (delokalize eksiton).' },
      { q: 'Halkaların fazları kilitlenir; yapıcı girişimle senkronize olurlar.' },
      { q: 'Ağ, ışığı normalden çok daha parlak ve pikosaniyeler içinde yayar.' },
      { q: 'Bu, hücre içi bilgi iletimini klasik sinyallerden milyarlarca kat hızlı yapar ("kuantum fiber optik").' },
      { q: 'Süper ışıma, beynin ısıl gürültüsüne karşı bir kalkan gibi korunur.' },
    ],
    modelBody: `
<h3>Ne simüle ediliyor?</h3>
<p>Mikrotübül duvarındaki her triptofan (Trp), 280 nm'de ışık soğuran iki seviyeli bir sistem gibi ele alınır. Tek bir uyarım (tek foton) ağın tamamına yayılabilir. Etkin Hamiltoniyen</p>
<p class="eq">H = Σ ε<sub>i</sub>|i⟩⟨i| + Σ Δ<sub>ij</sub>|i⟩⟨j| − (i/2) Σ G<sub>ij</sub>|i⟩⟨j|</p>
<p>Δ dipol-dipol eşleşmesi (yakın, ara ve uzak alan terimleriyle), G ise ortak ışıma terimidir (G<sub>ii</sub> = γ). Hermitsel kısım tam olarak köşegenleştirilir; her özdurumun ışıma hızı Γ<sub>j</sub> = v<sub>j</sub>ᵀGv<sub>j</sub> ile hesaplanır. Bu birinci derece yaklaşım, tam (Hermitsel olmayan) çözümle karşılaştırıldı: η ve verimdeki fark %0,01'in altında.</p>
<h3>Basitleştirmeler</h3>
<ul>
<li><b>Temsilî geometri:</b> Mikrotübül düzeni (13 protofilament, 3 başlangıçlı sarmal, 8 nm dimer, dimer başına 8 Trp) gerçekçidir; ama Trp'lerin monomer içindeki konum ve yönleri kristal yapıdan (ör. PDB 1JFF) değil, tohumlu rastgele şablonlardan gelir. A şablonu, deneydeki yönle (tek dimerde verim hafif düşer, mikrotübülde artar) niteliksel olarak uyduğu için varsayılan; B ve C, sonuçların geometriye ne kadar duyarlı olduğunu gösterir. Sayılar niteliksel olarak okunmalı.</li>
<li><b>Boyut:</b> Tarayıcıda en fazla 624 Trp (6 sarmal, ~55 nm). Makaledeki hesaplar 10⁵ Trp'yi aşar; süper ışıma çarpanı yapı büyüdükçe artar.</li>
<li><b>Düzensizlik:</b> Yalnızca statik, düzgün dağılımlı enerji düzensizliği (W). Titreşimlerle (fononlarla) dinamik eşleşme yok; makale de daha gerçekçi modellere ihtiyaç olduğunu yazıyor.</li>
<li><b>Verim:</b> QY = ⟨Γ⟩<sub>T</sub>/(⟨Γ⟩<sub>T</sub> + Γ<sub>nr</sub>); ışımasız kayıp hızı Γ<sub>nr</sub>, tek Trp verimi %12,4 olacak şekilde sabittir. Isıl ortalama Boltzmann ağırlıklıdır.</li>
<li><b>Ortam:</b> Boşlukta ışıma (kırılma indisi yok); tek uyarım sınırı; γ, μ = 6 D'den hesaplanır (τ ≈ 1,94 ns).</li>
<li><b>Görsel:</b> Fotonlar, ışıma hızının görsel bir gösterimidir; sayıları büyütülmüştür.</li>
</ul>
<h3>"Kuantum" ne anlamda?</h3>
<p>Uyarımın birçok molekül üzerinde aynı anda bulunması gerçek bir kuantum süperpozisyonudur. Ama tek uyarım sınırında aynı enerji ve ışıma hızları, birbirine bağlı klasik dipollerle de hesaplanabilir. Bu yüzden süper ışıma, uzun süre korunan bir kuantum hesabın kanıtı değildir.</p>
<h3>Doğrulama</h3>
<p>İki paralel dipol (simetrik durum 2γ, antisimetrik 0), 12 teğetsel dipollü halka (iki parlak durum, her biri N/2) ve toplam kuralı (ΣΓ<sub>j</sub> = Nγ) sağlandı. Enerjiler ve ışıma hızları bağımsız bir numpy uygulamasıyla 10⁻⁷ cm⁻¹ içinde aynı; tam Hermitsel olmayan çözüm ve matris üsteli ile dinamik karşılaştırıldı.</p>
<h3>Kaynaklar</h3>
<ol class="src">
<li>N. S. Babcock, G. Montes-Cabrera, K. E. Oberhofer, M. Chergui, G. L. Celardo, P. Kurian, "Ultraviolet Superradiance from Mega-Networks of Tryptophan in Biological Architectures", <i>J. Phys. Chem. B</i> 128, 4035 (2024). doi:10.1021/acs.jpcb.3c07936</li>
<li>G. L. Celardo, M. Angeli, T. J. A. Craddock, P. Kurian, "On the existence of superradiant excitonic states in microtubules", <i>New J. Phys.</i> 21, 023005 (2019). arXiv:1809.03438</li>
<li>H. Patwa, N. S. Babcock, P. Kurian, "Quantum-enhanced photoprotection in neuroprotein architectures emerges from collective light-matter interactions", <i>Front. Phys.</i> 12, 1387271 (2024).</li>
<li>A. P. Kalra ve ark., "Electronic Energy Migration in Microtubules", <i>ACS Cent. Sci.</i> 9, 352 (2023).</li>
<li>R. H. Dicke, "Coherence in Spontaneous Radiation Processes", <i>Phys. Rev.</i> 93, 99 (1954).</li>
<li>R. H. Lehmberg, "Radiation from an N-Atom System", <i>Phys. Rev. A</i> 2, 883 (1970).</li>
<li>M. Tegmark, "Importance of quantum decoherence in brain processes", <i>Phys. Rev. E</i> 61, 4194 (2000).</li>
</ol>
<p class="small">Gerçekliğin Geleceği Quantum · Kod MIT, metin CC BY 4.0 · Claude (Anthropic) ile birlikte hazırlandı; uzman incelemesi bekliyor.</p>`,
    close: 'Kapat',
    tipSite: (m, eps, p) => `Trp · protofilament ${m.pf + 1}, dimer ${m.dimer + 1}, ${m.mono ? 'β' : 'α'}-tübülin, konum ${m.site + 1}<br>ε = ${eps} cm⁻¹ · |ψ|² = ${p}`,
    units: { fs: 'fs', ps: 'ps', ns: 'ns', us: 'µs', ms: 'ms', s: 's', nm: 'nm', cm: 'cm⁻¹', K: 'K' },
    lang: 'EN',
    workerFallback: 'Not: tarayıcı Web Worker açamadı; hesaplar ana iş parçacığında yapılıyor.',
    ctxLost: 'WebGL bağlamı kesildi; geri yükleniyor…',
    aria: { journey: 'Ölçek yolculuğu', timeMode: 'Zaman ölçeği', speed: 'Oynatma hızı', timeline: 'Zaman çizelgesi', settings: 'Model ayarları', panels: 'Grafikler ve iddialar' },
    refLabel: 'ref',
  },
  en: {
    docTitle: 'From Brain to Tryptophan · Superradiance · The Future of Reality: Quantum',
    title: 'Tryptophan Superradiance',
    subtitle: 'Quantum dynamics of a single excitation in the tryptophan networks of microtubules',
    model: 'Model & sources',
    structure: 'Structure',
    size: 'Size',
    sizes: { dimer: 'Single tubulin dimer (8 Trp)', 1: '1 spiral · 13 dimers (104 Trp)', 2: '2 spirals (208 Trp)', 3: '3 spirals (312 Trp)', 4: '4 spirals (416 Trp)', 6: '6 spirals (624 Trp)' },
    tpl: 'Trp placement (representative)',
    tpls: { A: 'A · default', B: 'B', C: 'C' },
    orient: 'Transition dipoles',
    orients: { native: 'Tied to structure (template)', axial: 'All parallel to the axis (ideal)', random: 'Random (no symmetry)' },
    env: 'Environment',
    disorder: 'Static disorder W',
    temp: 'Temperature T',
    kT: 'kT',
    newReal: 'New disorder sample',
    excitation: 'Excitation (t = 0)',
    exc: {
      center: 'Single Trp · centre',
      end: 'Single Trp · end',
      'uv-par': 'UV light · polarised along the axis',
      'uv-perp': 'UV light · polarised across the axis',
      bright: 'Brightest eigenstate',
      lowest: 'Lowest-energy state',
      click: 'Selected Trp',
    },
    cap: {
      center: 'A photon excites a single Trp in the middle. Brightness shows probability, colour the relative phase; watch how the excitation spreads to its neighbours (best seen in linear time).',
      end: 'The excitation starts at one end: see how far it can reach towards the other end (the "quantum fibre optics" claim).',
      'uv-par': 'UV light, a wave polarised along the axis, excites the whole network at once. The share in bright eigenstates is emitted within picoseconds (violet photons); the share in dark states stays for nanoseconds.',
      'uv-perp': 'Polarisation across the axis: now other dipoles are excited. Compare with parallel polarisation to see how much superradiance depends on geometry.',
      bright: 'The brightest eigenstate. Trp of the same colour oscillate in phase; because their dipoles add up, the emission rate grows η-fold.',
      lowest: 'The state at the bottom of the band, one of the most populated at room temperature. Check in the Spectrum tab whether it is bright or dark.',
      click: 'The excitation starts on the Trp you selected. Click another Trp to start again.',
    },
    clickHint: 'Click a Trp in the scene to start the excitation there.',
    view: 'View',
    shell: 'Protein shell',
    dipoles: 'Dipole arrows',
    photons: 'Emitted photons',
    phase: 'Phase colour',
    resetCam: 'Reset camera',
    axisView: 'View along axis',
    results: 'Results',
    N: 'Number of Trp',
    length: 'Length',
    eta: 'Superradiance factor η = Γmax/γ',
    tauBright: 'Lifetime of the brightest state',
    gT: 'Thermal average ⟨Γ⟩/γ',
    qy: 'Fluorescence quantum yield (model)',
    qyExp: 'experiment: Trp 12.4 % · dimer 10.6 % · microtubule 17.6 %',
    computing: 'Computing…',
    computed: (ms) => `Solved (${ms} ms)`,
    tabs: { claims: 'Claim lab', spectrum: 'Spectrum', dynamics: 'Dynamics', sweeps: 'Sweeps', scales: 'Time scales' },
    play: 'Play', pause: 'Pause', restart: 'Restart',
    timeMode: { log: 'Log time (1 fs → 10 ns)', lin: 'Linear time (0 → 3 ps)' },
    speed: 'Speed',
    hud: { t: 't', P: 'Probability still excited', pr: 'Trp the excitation spans (participation ratio)', rms: 'RMS distance from start', rate: 'Instantaneous emission rate' },
    spectrumTitle: 'Eigenstates: energy and emission rate',
    spectrumX: 'Energy (cm⁻¹, relative to a single Trp)',
    spectrumY: 'Γ / γ (log)',
    spectrumNote: (b, d, n) => `Of ${n} states, ${b} are bright (Γ > γ) and ${d} are dark (Γ < 0.1γ). Point brightness shows the Boltzmann weight at temperature T.`,
    dynTitle: 'Probability still excited P(t)',
    dynRef: 'Single Trp (e^(−γt))',
    dynCur: 'Selected excitation',
    spreadTitle: 'Spreading of the excitation (single Trp, centre)',
    spreadPR: 'Participation ratio (Trp)',
    spreadRMS: 'RMS distance (nm)',
    sweepW: 'η and yield · versus disorder',
    sweepN: 'Yield · versus structure size',
    runSweepW: 'Disorder sweep',
    runSweepN: 'Size sweep',
    sweepNote: 'Sweeps average 3 disorder samples; large structures can take a few seconds.',
    expPts: 'Experiment (Babcock 2024, 280 nm)',
    modelPts: 'Model',
    scalesTitle: 'Time scales (logarithmic)',
    scaleItems: {
      bright: 'Emission time of the brightest state (this structure)',
      thermal: 'Mean emission time at thermal equilibrium',
      single: 'Single Trp emission time (μ = 6 D)',
      spread: 'Time for the excitation to spread over the structure',
      ap: 'Action potential in a neuron (~1 ms)',
      paper: 'Brightest states in the paper (10⁵ Trp): hundreds of fs',
    },
    claimsIntro: 'Test the claims of the text in this model. "Try it" sets up the experiment; the verdict follows from the results computed with the current settings.',
    claimsNote: 'Verdicts belong to this simplified model (at most 624 Trp, representative geometry). Real networks reach 10⁵ Trp.',
    tryIt: 'Try it',
    verdict: { yes: 'True', partial: 'Partly', no: 'Not supported', na: 'Cannot be tested here', pending: 'Try it first' },
    claims: [
      { q: 'Every tubulin dimer contains 8 tryptophans.' },
      { q: 'When a single photon hits one molecule, the excitation spreads over thousands of tryptophans (delocalised exciton).' },
      { q: 'The phases of the rings lock and synchronise through constructive interference.' },
      { q: 'The network emits light much brighter than normal, within picoseconds.' },
      { q: 'This makes information transfer inside the cell billions of times faster than classical signals ("quantum fibre optics").' },
      { q: 'Superradiance is protected, like a shield, against the thermal noise of the brain.' },
    ],
    modelBody: `
<h3>What is simulated?</h3>
<p>Every tryptophan (Trp) in the microtubule wall is treated as a two-level system that absorbs at 280 nm. A single excitation (one photon) can spread over the whole network. The effective Hamiltonian is</p>
<p class="eq">H = Σ ε<sub>i</sub>|i⟩⟨i| + Σ Δ<sub>ij</sub>|i⟩⟨j| − (i/2) Σ G<sub>ij</sub>|i⟩⟨j|</p>
<p>Δ is the dipole–dipole coupling (with near-, intermediate- and far-field terms) and G the collective radiative term (G<sub>ii</sub> = γ). The Hermitian part is diagonalised exactly; each eigenstate's emission rate is Γ<sub>j</sub> = v<sub>j</sub>ᵀGv<sub>j</sub>. This first-order approximation was compared with the full non-Hermitian solution: η and the yield differ by less than 0.01 %.</p>
<h3>Simplifications</h3>
<ul>
<li><b>Representative geometry:</b> the microtubule lattice (13 protofilaments, 3-start helix, 8 nm dimers, 8 Trp per dimer) is realistic, but the positions and orientations of the Trp inside each monomer come from seeded random templates, not from the crystal structure (e.g. PDB 1JFF). Template A is the default because it follows the experimental trend qualitatively (the yield drops slightly for a single dimer and rises for a microtubule); B and C show how sensitive the results are to geometry. Read the numbers qualitatively.</li>
<li><b>Size:</b> at most 624 Trp in the browser (6 spirals, ~55 nm). The paper's calculations exceed 10⁵ Trp; the superradiance factor grows with size.</li>
<li><b>Disorder:</b> static, uniformly distributed energy disorder (W) only. No dynamic coupling to vibrations (phonons); the paper itself says more realistic models are needed.</li>
<li><b>Yield:</b> QY = ⟨Γ⟩<sub>T</sub>/(⟨Γ⟩<sub>T</sub> + Γ<sub>nr</sub>); the non-radiative rate Γ<sub>nr</sub> is fixed so that a single Trp has 12.4 %. The thermal average uses Boltzmann weights.</li>
<li><b>Medium:</b> emission in vacuum (no refractive index); single-excitation limit; γ from μ = 6 D (τ ≈ 1.94 ns).</li>
<li><b>Visuals:</b> photons are a visual cue for the emission rate; their number is exaggerated.</li>
</ul>
<h3>In what sense "quantum"?</h3>
<p>An excitation that sits on many molecules at once is a genuine quantum superposition. But in the single-excitation limit the same energies and emission rates can also be computed with coupled classical dipoles. Superradiance is therefore not evidence of a long-lived quantum computation.</p>
<h3>Verification</h3>
<p>Two parallel dipoles (symmetric state 2γ, antisymmetric 0), a ring of 12 tangential dipoles (two bright states of N/2 each) and the sum rule (ΣΓ<sub>j</sub> = Nγ) are satisfied. Energies and emission rates agree with an independent numpy implementation within 10⁻⁷ cm⁻¹; the dynamics were compared with the full non-Hermitian solution and the matrix exponential.</p>
<h3>Sources</h3>
<ol class="src">
<li>N. S. Babcock, G. Montes-Cabrera, K. E. Oberhofer, M. Chergui, G. L. Celardo, P. Kurian, "Ultraviolet Superradiance from Mega-Networks of Tryptophan in Biological Architectures", <i>J. Phys. Chem. B</i> 128, 4035 (2024). doi:10.1021/acs.jpcb.3c07936</li>
<li>G. L. Celardo, M. Angeli, T. J. A. Craddock, P. Kurian, "On the existence of superradiant excitonic states in microtubules", <i>New J. Phys.</i> 21, 023005 (2019). arXiv:1809.03438</li>
<li>H. Patwa, N. S. Babcock, P. Kurian, "Quantum-enhanced photoprotection in neuroprotein architectures emerges from collective light-matter interactions", <i>Front. Phys.</i> 12, 1387271 (2024).</li>
<li>A. P. Kalra et al., "Electronic Energy Migration in Microtubules", <i>ACS Cent. Sci.</i> 9, 352 (2023).</li>
<li>R. H. Dicke, "Coherence in Spontaneous Radiation Processes", <i>Phys. Rev.</i> 93, 99 (1954).</li>
<li>R. H. Lehmberg, "Radiation from an N-Atom System", <i>Phys. Rev. A</i> 2, 883 (1970).</li>
<li>M. Tegmark, "Importance of quantum decoherence in brain processes", <i>Phys. Rev. E</i> 61, 4194 (2000).</li>
</ol>
<p class="small">The Future of Reality: Quantum · Code MIT, text CC BY 4.0 · Prepared together with Claude (Anthropic); awaiting expert review.</p>`,
    close: 'Close',
    tipSite: (m, eps, p) => `Trp · protofilament ${m.pf + 1}, dimer ${m.dimer + 1}, ${m.mono ? 'β' : 'α'}-tubulin, site ${m.site + 1}<br>ε = ${eps} cm⁻¹ · |ψ|² = ${p}`,
    units: { fs: 'fs', ps: 'ps', ns: 'ns', us: 'µs', ms: 'ms', s: 's', nm: 'nm', cm: 'cm⁻¹', K: 'K' },
    lang: 'TR',
    workerFallback: 'Note: the browser could not open a Web Worker; computations run on the main thread.',
    ctxLost: 'WebGL context lost; restoring…',
    aria: { journey: 'Scale journey', timeMode: 'Time scale', speed: 'Playback speed', timeline: 'Timeline', settings: 'Model settings', panels: 'Charts and claims' },
    refLabel: 'ref',
  },
};
