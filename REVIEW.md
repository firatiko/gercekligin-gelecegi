# Bilimsel inceleme dosyası

Bu dosya, platform yayına girmeden önce bir **fizikçinin** gözden geçirmesi için hazırlandı. Her satırda sitede yapılan bir iddia, dayandığı kaynak ve iddianın ne kadar kesin olduğu var. İncelemeyi kolaylaştırmak için, emin olunmayan ya da yorum gerektiren noktalar **⚠** ile işaretlendi.

**İncelemeci için öneri:** Önce ⚠ satırlarına, sonra "Simülasyon basitleştirmeleri" bölümüne bakmak yeterli. Her satırın yanına ✅ (doğru), ✏️ (düzeltilmeli) ya da ❓ (tartışmalı) yazman bizim için yeterli.

Hazırlayan: Claude (Anthropic) ve Fırat · Tarih: 1 Aralık 2026 (Aşama 2), 7 Aralık 2026 (Aşama 3) · Durum: inceleme bekliyor

İngilizce sayfalar (`src/pages/en/`) Türkçe derslerin çevirisidir ve aynı iddiaları içerir; ayrıca incelenmeleri gerekmez, ama terim seçimi için göz atılabilir.

---

## 0. Sayısal doğrulama (otomatik)

| Kontrol | Yöntem | Sonuç |
|---|---|---|
| Tek/çok kübit kapıları (H, X, Z, S, T, CX, CZ) | 6 adlandırılmış + 30 rastgele devre, 2–6 kübit, Qiskit 2.6.2 `Statevector` ile genlik genlik karşılaştırma | ✅ 10⁻⁹ içinde eşit |
| Animasyon için sürekli kapılar `rotGate(N,t)` | t=1'de tam kapı, her t'de birimlik (norm korunumu) | ✅ |
| Bloch vektörü, ⟨XX⟩, ⟨YY⟩, ⟨ZZ⟩ | Bell durumunda 0 uzunluk, ZZ=XX=1, YY=−1 | ✅ |
| Shor periyot bulma dağılımı | Kapalı form formül ve Qiskit QPE devresi (UnitaryGate + ters QFTGate), N=15, 21 için 5 durum | ✅ 10⁻⁹ içinde eşit |
| Shor son işlem | N=15, a=7, y=64 → r=4 → 3×5; y=0 ve y=1 bilgi vermez; payda ve sadece küçük katları (k ≤ ⌈log₂N⌉) denenir, periyot kaba kuvvetle aranmaz | ✅ |
| Ek kapılar (Y, S†, P, RX, RY, RZ, CP, SWAP, çoklu kontrollü Z) | Qiskit `Statevector` ile karşılaştırma | ✅ 10⁻⁹ |
| Deutsch–Jozsa, Grover (kâhin + difüzyon), QFT, ters QFT, faz kestirimi | Qiskit devreleri (`QFTGate`, `mcx`, global faz dahil) | ✅ 10⁻⁹ |
| VQE ansatz enerjisi ve QAOA ⟨C⟩ | Qiskit `Statevector` / `SparsePauliOp` beklenen değerleri | ✅ 10⁻⁹ |
| Laboratuvar devre biçimi | kodlama/çözme, Qiskit koduna çevirme; üretilen kod Qiskit'te çalıştırılıp olasılıklar karşılaştırıldı | ✅ |
| Derslerdeki sayısal iddialar | Grover N=8, k=2 → %94,53; QPE φ=1/3 tepeleri 5 (t=4) ve 85 (t=8); en yakın tahmin ≥ 4/π²; C4 için QAOA p=1 en iyi ⟨C⟩ = 3; E₀ = −√(1+4h²) | ✅ |
| Qiskit defterleri (14 × 2 dil) | `scripts/make_notebooks.py --run` ile baştan sona çalıştırıldı; çıktılar metindeki iddialarla karşılaştırıldı | ✅ |
| Gürültü laboratuvarı (`src/lib/noise.ts`) | 12 devre (1–2 kübit, kapısız bekleme, T₂ > 2T₁ sınırı, T₂ = 2T₁, t = 0, kaydırıcı uç değerleri): yoğunluk matrisinin her elemanı, olasılıklar, sadakat, saflık ve Bloch vektörleri Qiskit `DensityMatrix` + Aer `thermal_relaxation_error` / `depolarizing_error(4p/3)` / `ReadoutError` ile karşılaştırıldı | ✅ 10⁻⁹ |
| Yüzey kodu (`src/lib/qec.ts`) | Qiskit `Pauli`: stabilizörler komüte ediyor, 8 bağımsız üreteç, mantıksal operatörler grupta değil; kod mesafesi 4⁹ Pauli üzerinde kaba kuvvetle 3; 16 sendromun her biri için kod-çözücünün düzeltmesi en düşük ağırlıklı; 40 rastgele hatada sendrom ve mantıksal parite | ✅ |
| Lazer (`src/lib/laser.ts`) | Genelleştirilmiş Rabi: expm(−iHt), H = (Ω/2)X + (Δ/2)Z; Ramsey: Rx(π/2) – serbest evrim – Aer faz sönümü – Rx(π/2) | ✅ 10⁻¹⁰ |
| BB84 (`src/lib/qkd.ts`) | Eve fotonların f kadarını dinlediğinde QBER ≈ f/4 (f = 0,2 / 0,5 / 0,8; 20 000 foton) | ✅ |
| Ders üst bilgileri | Her .mdx üst bilgisi geçerli YAML; önceki/sonraki zinciri iki yönlü tutarlı; ders numaraları modül içinde tutarlı; defter bağlantıları var olan dosyalara gidiyor | ✅ |

---

## 1. Temeller · Ders 1: Kübit ve Bloch küresi (`src/pages/temeller/kubit.mdx`)

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 1.1 | Kübit durumu α\|0⟩+β\|1⟩, \|α\|²+\|β\|²=1 | Nielsen & Chuang §1.2 | standart |
| 1.2 | Global faz ölçülemez; iki gerçek parametre (θ, φ) kalır | N&C §1.2, §2.2 | standart |
| 1.3 | Kapı tablosu: X, Z, H, S, T matrisleri ve Bloch küresinde dönüş eksenleri/açıları | N&C §4.2 | standart |
| 1.4 | "Hem 0 hem 1" yanılgısı; ortogonal durumlar kürede zıt kutuplarda | N&C §1.2 | ⚠ pedagojik ifade: uygun mu? |

## 2. Ders 2: Süperpozisyon ve ölçüm (`olcum.mdx`)

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 2.1 | Born kuralı P(0)=\|α\|² | Born 1926; N&C §2.2.3 | standart |
| 2.2 | Ölçüm sonrası çökme, tekrarlanan ölçüm aynı sonucu verir | N&C §2.2.3 | ideal projektif ölçüm varsayımı |
| 2.3 | N atışta standart hata √(p(1−p)/N); p=0,5 için 100 atışta ≈ ±%5, 10 000 atışta ≈ ±%0,5 | temel istatistik | standart |
| 2.4 | Kopyalanamazlık teoremi, durum tomografisi | Wootters & Zurek 1982 | standart |
| 2.5 | X tabanında ölçüm = önce H, sonra Z ölçümü | N&C | standart |
| 2.6 | Tuzaklı iyonlarda ölçüm: bir durum floresans verir, diğeri karanlık | Bruzewicz ve ark. 2019 | standart |
| 2.7 | "Ölçümün bilinçle ilgisi yoktur; altında ne olduğu yorum tartışmasıdır" | — | ⚠ felsefi ifade dengeli mi? |

## 3. Ders 3: Girişim (`girisim.mdx`)

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 3.1 | HH=I; yapıcı/yıkıcı girişim yolları | N&C | standart |
| 3.2 | H·P(φ)·H sonrası genlikler (1±e^{iφ})/2, P(0)=cos²(φ/2) | doğrudan hesap, testte doğrulandı | ✅ |
| 3.3 | Deney Mach–Zehnder interferometresinin kübit karşılığı | standart benzetme | ⚠ benzetme yeterince doğru mu? |
| 3.4 | Deutsch–Jozsa, Grover ve Shor'un girişime dayanması | N&C §1.4, §5, §6 | özetleyici ifade |
| 3.5 | "Kuantum bilgisayar her şeyi aynı anda dener" yanılgısı | Aaronson 2008 | standart |

## 4. Ders 4: Dolanıklık (`dolaniklik.mdx`)

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 4.1 | n kübit = 2ⁿ genlik; 20 kübitte ≈10⁶, 50 kübitte ≈10¹⁵ | aritmetik | ✅ |
| 4.2 | Çarpım durumu koşulu ad = bc | doğrudan hesap | ✅ |
| 4.3 | Dolanık alt sistemin Bloch vektörü kürenin içinde; Bell durumunda merkezde | N&C §2.4 | standart |
| 4.4 | Bell 1964: yerel gizli değişken modelleri belirli taban seçimlerinde kuantum korelasyonlarını üretemez | Bell 1964 | ⚠ kısaltılmış ifade; teknik olarak yeterli mi? |
| 4.5 | 2022 Nobel Fizik Ödülü (Aspect, Clauser, Zeilinger) Bell testleri için | nobelprize.org | standart |
| 4.6 | İletişimsizlik teoremi | N&C | standart |
| 4.7 | İyonlarda CNOT: ortak titreşim, Mølmer–Sørensen; nötr atomlarda Rydberg | Mølmer & Sørensen 1999; Saffman ve ark. 2010 | standart |

## 5. Donanım (`donanim/index.mdx`)

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 5.1 | Paul tuzağı: RF elektrotlar, ultra yüksek vakum, birkaç mikrometre aralıklı iyon zinciri | Bruzewicz ve ark. 2019 | ⚠ "birkaç µm" aralık tipik mi? |
| 5.2 | Optik pompalama ile hazırlama, Raman/lazer ile Rabi salınımı | Bruzewicz ve ark. 2019 | standart |
| 5.3 | Mølmer–Sørensen: ortak titreşim modu üzerinden, kapı sonunda titreşimden ayrışma | Mølmer & Sørensen 1999 | standart |
| 5.4 | Nötr atomlar optik cımbızlarda; istenen 2B desenler | Bluvstein ve ark. 2024 | standart |
| 5.5 | Rydberg blokajı ve koşullu kapılar | Saffman, Walker, Mølmer 2010 | standart |
| 5.6 | Nötr atom kaybının en yaygın nedeni arka plan gaz çarpışmaları | genel literatür | ⚠ doğrudan alıntı yapılacak bir kaynak eklenmeli |
| 5.7 | Kozmik parçacıklar asıl olarak süperiletken çipler için tartışılan bir hata kaynağı | McEwen ve ark., Nature Physics 18 (2022) | ✅ kaynak eklendi; "asıl olarak" ifadesi uygun mu? |
| 5.8 | 2025: 3 000+ atomluk dizi, 2 saatten uzun süre sürekli doldurma, saklanan kübitlerin durumu korunarak | Chiu ve ark., Nature 646 (2025) | ✅ özetten doğrulandı |
| 5.9 | Kapı süreleri: "mikrosaniyenin altından birkaç yüz mikrosaniyeye", ölçüm "yüzlerce µs – ms" | genel literatür | ⚠ aralıklar platform başına kontrol edilmeli |

## 6. Kuantum ve Kripto (`kripto/index.mdx`)

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 6.1 | Bitcoin ve Ethereum secp256k1 kullanır | protokol belgeleri | standart |
| 6.2 | Shor: faktörizasyon ve ayrık logaritma polinom zamanda | Shor 1997 | standart |
| 6.3 | secp256k1: <1200 mantıksal kübit ve <90M Toffoli (ya da <1450 ve <70M); 10⁻³ hata oranlı düzlemsel süperiletken mimaride <500 bin fiziksel kübitle dakikalar | Babbush ve ark. 2026 (arXiv:2603.28846) | ✅ özetten |
| 6.4 | 256 bit EC: ~50M Toffoli | Litinski 2023 | ✅ |
| 6.5 | 256 bit EC: 2330 mantıksal kübit | Roetteler ve ark. 2017 | ✅ (Häner ve ark. 2020 tarafından da aktarılıyor) |
| 6.6 | RSA-2048: <1M gürültülü kübit, <1 hafta; 2019'da 20M | Gidney 2025 | ✅ |
| 6.7 | 2024: 280 fiziksel kübit, 48'e kadar mantıksal kübitli devreler | Bluvstein ve ark. 2024 | ⚠ 48 mantıksal kübit [[8,3,2]] hata *tespit* koduyla; ifade yeterince açık mı? |
| 6.8 | Glassnode 2026: 1,92M BTC yapısal (%9,6), 4,12M BTC operasyonel (%20,6) açık | Glassnode | ⚠ ticari analiz şirketi; rakamlar diğer tahminlerle (≈6–7M BTC) uyumlu |
| 6.9 | Taproot (P2TR) dönüştürülmüş açık anahtarı içerir | Glassnode; BIP-341 | standart |
| 6.10 | Grover: hash'lere karekök hızlanma; ASIC'ler nedeniyle madencilik yakın vadede görece güvenli | Aggarwal ve ark. 2018 | ✅ |
| 6.11 | NIST FIPS 203/204/205, 13 Ağustos 2024; ML-KEM, ML-DSA, SLH-DSA | NIST | ✅ |
| 6.12 | BIP-360 (P2MR) Taproot anahtar yolunu kaldırır; tek başına tam koruma değil | Cointelegraph, crypto.news haberleri | ⚠ birincil kaynak (BIP metni) eklenmeli |

## 7. Simülasyon basitleştirmeleri (3D)

Bunlar sitede zaten açıkça yazılı. İncelemeciden istenen, listenin **eksiksiz** olup olmadığını kontrol etmesi.

1. Zaman ölçeği büyük ölçüde yavaşlatıldı.
2. H ve CNOT, doğal kapı dizileri yerine tek darbe olarak gösteriliyor.
3. Parlak durum \|1⟩ seçildi (türe ve kodlamaya bağlı).
4. Lazer renkleri temsilî; dalga boylarını yansıtmıyor.
5. Atom kaybı görselde kozmik parçacıkla gösteriliyor, metinde gerçek neden açıklanıyor.
6. Kaybolan atom dolanık değildi; dolanık atom kaybında bilgi kaybolur (hata düzeltme gerekir).
7. Yeniden doldurma tek hareketli cımbızla; gerçek deneyde taşıyıcı bantlar kullanıldı.
8. Bloch küreleri kavramsal; fiziksel nesneler değil.
9. İyon titreşimi abartılı ve tek modlu gösteriliyor (kutuya eklendi). ⚠ "nanometre ölçeği" ifadesi doğru mu?
10. Nötr atom senaryosunda CNOT etiketi; doğal kapının genellikle CZ olduğu kutuya eklendi.


---

# Aşama 2

## 8. Algoritmalar · Ders 1: Deutsch–Jozsa (`algoritmalar/deutsch-jozsa.mdx`)

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 8.1 | Klasik deterministik algoritma en kötü durumda 2ⁿ⁻¹+1 sorgu ister; kuantum tek sorgu | Deutsch & Jozsa 1992 | standart |
| 8.2 | Faz geri tepmesi: U_f\|x⟩\|−⟩ = (−1)^f(x)\|x⟩\|−⟩ | Cleve ve ark. 1998 | ✅ testte doğrulandı |
| 8.3 | ⟨000\|ψ⟩ = (1/8)Σ(−1)^f(x) | doğrudan hesap | ✅ |
| 8.4 | Rastgele klasik algoritma k sorguda en fazla 2^−(k−1) olasılıkla yanılır | basit olasılık (iadeli seçim için üst sınır) | ⚠ ifade yeterince açık mı? |
| 8.5 | Simon problemi rastgele klasik algoritmalara karşı da üstel fark gösterir | Simon 1997 (DOI eklendi) | standart |

## 9. Ders 2: Grover (`grover.mdx`)

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 9.1 | Sorgu sayısı ≈ (π/4)√N; 10⁶ elemanda ≈ 785 | Grover 1996 | ✅ aritmetik |
| 9.2 | P(başarı) = sin²((2k+1)θ), sin θ = 1/√N; M çözümde (π/4)√(N/M) | Boyer ve ark. 1998 | ✅ testte ve defterde doğrulandı |
| 9.3 | Devre difüzyonu (H X MCZ X H) = 2\|s⟩⟨s\|−I, −1 global faz farkıyla | doğrudan hesap | ✅ testte doğrulandı |
| 9.4 | √N alt sınırı (BBBV 1997) | Bennett ve ark. 1997 | standart |
| 9.5 | Karesel hızlanmaların hata düzeltmeli donanımda pratik avantaja dönüşmesi zor | Babbush ve ark., PRX Quantum 2021 | ⚠ makalenin vardığı sonucun özeti doğru mu? |
| 9.6 | "Kuantum veritabanı araması" ifadesi yanıltıcı; veri yükleme ≥ N adım | genel literatür | ⚠ |

## 10. Ders 3: QFT (`qft.mdx`)

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 10.1 | QFT\|x⟩ = (1/√N)Σ e^(2πixy/N)\|y⟩ (Qiskit `QFTGate` ile aynı işaret kuralı) | N&C §5.1 | ✅ testte doğrulandı |
| 10.2 | Periyodik durumda çıktı N/r katlarında; kaydırma sadece fazı değiştirir | doğrudan hesap | ✅ |
| 10.3 | Kapı sayısı ≈ n²/2; FFT n·2ⁿ; QFT çıktısı çarpım durumu | N&C §5.1 | standart |
| 10.4 | "QFT, FFT'den üstel hızlı" ifadesinin sınırları (veri yükleme/okuma) | genel literatür | ⚠ |

## 11. Ders 4: Faz kestirimi ve Shor (`faz-kestirimi.mdx`)

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 11.1 | t bitle tam yazılabilen φ için kesin sonuç; aksi hâlde en yakın tahmin olasılığı ≥ 4/π² | N&C §5.2 | ✅ testte doğrulandı |
| 11.2 | U_a\|y⟩=\|ay mod N⟩'nin özdeğerleri e^(2πis/r) | N&C §5.3 | standart |
| 11.3 | Gerçek donanımda Shor ile çarpanlarına ayrılan sayılar 15, 21 gibi küçük sayılar; bazı deneyler devreyi cevabı bilerek sadeleştirdi | Smolin, Smith, Vargo 2013 | ⚠ "bugüne kadar" ifadesi güncel mi? |
| 11.4 | Son işlemde payda ve küçük katları denenir | Shor 1997; N&C §5.3.1 | ✅ laboratuvar buna göre düzeltildi |

## 12. Ders 5: VQE ve QAOA (`varyasyonel.mdx`)

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 12.1 | NISQ tanımı | Preskill 2018 | standart |
| 12.2 | Varyasyon ilkesi E(θ) ≥ E₀ | standart | standart |
| 12.3 | H = −Z₀Z₁ − h(X₀+X₁) için E₀ = −√(1+4h²) | doğrudan köşegenleştirme | ✅ |
| 12.4 | RY+RY+CNOT ansatzı taban durumuna ulaşır; CNOT'suz ansatz ulaşamaz | doğrudan hesap | ✅ testte ve defterde |
| 12.5 | Parametre kaydırma kuralı (θ ± π/2) | Mitarai ve ark. 2018 | ✅ testte |
| 12.6 | QAOA maliyet ve karıştırma adımları; C4 için p=1'de en iyi ⟨C⟩ = 3 | Farhi ve ark. 2014 | ✅ testte |
| 12.7 | Goemans–Williamson: beklenen değer olarak ≥ %87,8 | Goemans & Williamson 1995 | ✅ "beklenen değer olarak" eklendi |
| 12.8 | Çorak platolar | McClean ve ark. 2018 | standart |
| 12.9 | Pratik boyutlarda kanıtlanmış üstünlük yok | Tilly ve ark. 2022 | ⚠ güncel literatürle uyumlu mu? |

## 13. Laboratuvar ve 3D simülasyon (Aşama 2 eklemeleri)

| # | İddia / özellik | Not |
|---|---|---|
| 13.1 | Laboratuvar 1–5 kübit, 16 sütun; kapılar Qiskit tanımlarıyla aynı (RX, RY, RZ dahil) | ✅ test edildi |
| 13.2 | Üretilen Qiskit kodu çalıştırıldı, olasılıklar laboratuvarla aynı | ✅ |
| 13.3 | 3D simülasyonda Z, S, T gibi faz kapıları için "çoğu zaman lazer darbesi gerektirmez, sonraki darbelerin fazı kaydırılarak uygulanır" (sanal Z kapısı) | ⚠ iyon platformları için genelleme doğru mu? |
| 13.4 | 3D simülasyonda SWAP üç CNOT olarak animasyonlu; iyonlar fiziksel olarak yer değiştirmiyor | standart ayrıştırma |
| 13.5 | Simülasyon, laboratuvardan gelen her kapıyı tek bir lazer darbesi olarak gösteriyor | basitleştirme (7.2 ile aynı) |

## 14. Qiskit defterleri (`notebooks/`)

| # | Defter | İçerik | Not |
|---|---|---|---|
| 14.1 | 04 · Dolanıklık | CHSH değeri S = 2√2 (A=Z, A'=X, B=(Z±X)/√2) | ✅ hesaplandı |
| 14.2 | 08 · Faz kestirimi ve Shor | N=15, a=7 için modüler çarpma permütasyon matrisiyle; N=21, a=2 alıştırması | ✅ |
| 14.3 | 10 · Kripto | Oyuncak RSA artık N=33 (e=3, d=7); N=15 ve N=21'de her geçerli e için d=e çıktığı (bu modlarda her eleman kendi tersi) defterde gösteriliyor; alıştırma N=51 (e=3, d=11). Sayma kaydı t = 2⌈log₂N⌉. Grover maliyet tablosu; Lamport tek kullanımlık imzası (SLH-DSA'nın atası olarak anılıyor) | ⚠ "ata" ifadesi uygun mu? |
| 14.5 | 08 · Shor | "Bu bir kısayol" notu: U'nun 2ⁿ×2ⁿ matris olarak kurulması üstel bellek ve süre ister; gerçek hızlanma modüler aritmetik devreleriyle gelir. U^(2^j) artık doğrudan a^(2^j) mod N ile çarpma olarak kuruluyor | ✅ |
| 14.4 | 09 · VQE/QAOA | VQE'de COBYLA yerel minimumda takılabiliyor; defter bunu birkaç başlangıç noktasıyla gösteriyor | ✅ |
| 14.6 | 11 · Gürültü ve eşevresizlik | Aer `thermal_relaxation_error` ile P(1) = e^(−t/T₁) ve \|ρ₀₁\| = ½e^(−t/T₂); T₂ > 2T₁ için Aer'in hata vermesi; Nielsen p ↔ Qiskit λ = 4p/3 süper-operatör eşitliği; Bell saflığı p = 0,75'te 1/4; sitedeki laboratuvarın \|+⟩ ve Bell ön ayarlarının yeniden üretilmesi; AerSimulator ile gürültülü Bell sayımları | ✅ |
| 14.7 | 12 · Hata düzeltme | 3 kübit bit çevirme kodu ankillalı devre olarak; sendrom olasılığı her θ için 1, düzeltme sonrası sadakat 1; tekrarlama kodu P_L formülü + Monte Carlo; d = 3 yüzey kodu Pauli denetimi; 512 hata deseninin hepsiyle kesin P_L(p); sözde eşik ≈ %7,5 (kod kapasitesi gürültüsü, kusursuz sendrom); 18 iki kübitlik desen mantıksal hata verir | ✅ |
| 14.8 | 13 · Lazer kontrolü | Darbe e^(−iHt), H = (Ω/2)X + (Δ/2)Z, Qiskit `UnitaryGate` ile; genelleştirilmiş Rabi formülüyle aynı; rezonansta Ωt = π darbesi RX(π) ile (global faz dışında) aynı; Ramsey: RX(π/2)–RZ(Δτ)–RX(π/2) = ½(1 + cos Δτ); yarı durağan Gauss frekans gürültüsü ortalamasıyla Gauss zarf e^(−σ²τ²/2), T₂* = √2/σ; 200 ölçümlük sahte veride Gauss zarf üstelden daha iyi uyuyor | ✅ |
| 14.9 | 14 · BB84 | Her foton bir kübit, Aer stabilizör simülatörü (Clifford devre); Eve yokken QBER 0; tam intercept-resend ≈ %25; QBER ≈ f/4; %20 açıklanan örnekle tahmin ve %11 karar; f < 0,44; Eve hep + bazını seçse de QBER ≈ %25 | ✅ |

## 15. Dış inceleme sonrası eklemeler (1 Aralık 2026)

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 15.1 | Donanım sayfası: 3D simülasyon 20 kübiti seyrek durum vektörüyle (sadece sıfırdan farklı genlikler) simüle ediyor; GHZ devresinde her adımda en fazla 2 genlik | kod (`src/lib/quantum.ts`) | ✅ |
| 15.2 | Gottesman–Knill: H, S, CNOT ve ölçümden oluşan devreler, kübit sayısının karesiyle büyüyen bir bit tablosuyla verimli simüle edilir; binlerce kübit mümkün; dolanıklık tek başına hızlanma için yeterli değil | Gottesman 1998; Aaronson & Gottesman, PRA 70, 052328 (2004) | ⚠ ifade sadeleştirildi; uygun mu? |
| 15.3 | QFT dersi: Qiskit (q0 en düşük basamak, en sağda) ile Nielsen & Chuang (j₁ en yüksek basamak) gösterim farkı; Qiskit `QFTGate` SWAP'larla birlikte tanımın aynısı | N&C §5.1; Qiskit belgeleri | ✅ |
| 15.4 | Laboratuvar ve dışa aktarılan Qiskit kodu: "sağdaki bit q0" notu | — | ✅ |

## 16. Aralık 2026 güncellemesi: kavram kontrolü, donanım karşılaştırması, kurumsal PQC

Bu bölümler ilk olarak derlenmiş HTML üzerinde eklendi, sonra kaynağa taşınıp düzeltildi.

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 16.1 | 33 kavram kontrolü sorusu (iki dilde) | ders metinleri | ✅ doğru cevaplar tek tek kontrol edildi; şıklar karıştırılıyor, sadece ilk cevap sayılıyor |
| 16.2 | Süperiletken: IBM Heron CZ ≈ 68 ns, medyan hata ~0,1–0,4 %; eski cross-resonance CX 181–519 ns | arXiv:2511.22158, 2504.15187, 2201.09866 (kalibrasyon verileri) | ⚠ cihaz verileri sürekli değişir |
| 16.3 | Tuzaklı iyon: 2 kübit kapı "onlarca–yüzlerce µs" | Bruzewicz ve ark. 2019 derlemesi | ⚠ bu aralık için daha doğrudan bir kaynak gerekli |
| 16.4 | Tuzaklı iyon doğruluğu: %99,8 (H2), %99,97 (2025), >%99,99 (2025, ön baskı) | Moses 2023; Löschnauer 2025; Hughes 2025 | ✅ |
| 16.5 | Nötr atom: 2 kübit kapı "µs'nin altı" | Saffman ve ark. 2010 derlemesi | ⚠ doğrudan bir ölçüm kaynağı eklenmeli |
| 16.6 | Nötr atom doğruluğu: %99,35 (2024), %99,5 (2023), %99,854 ham (2026, ön baskı) | Radnaev 2024; Evered 2023; Evered 2026 | ✅ |
| 16.7 | Fotonik: kapı süresi doğrudan karşılaştırılamaz (füzyon tabanlı hesaplama); dedektörler kriyojenik | Bartolucci 2023 | ⚠ dedektör sıcaklığı için kaynak eklenebilir |
| 16.8 | Silikon spin: CNOT %99,5, 103 ns; CPHASE >%99,8; fabrika üretimi >%99; 1 K üzerinde çalışma | Noiri 2022; Mills 2022; Steinacker 2025; Yang 2020 | ✅ |
| 16.9 | Mosca eşitsizliği x + y > z | Mosca, ePrint 2015/1075 | ✅ |
| 16.10 | QKD: önemli işlevsel sınırlamalar, niş kullanım; öncelik PQC'de | ANSSI/BSI/NLNCSA/İsveç ortak görüşü (Ocak 2024) | ✅ |
| 16.11 | QKD kimlik doğrulama için önceden paylaşılmış anahtar ya da imza ister | aynı belge | ✅ |
| 16.12 | Hibrit TLS 1.3 anahtar değişimi örneği: X25519MLKEM768 | IETF draft-ietf-tls-ecdhe-mlkem | ✅ |

## 17. Aşama 3 (7 Aralık 2026): gürültü, hata düzeltme, lazer kontrolü, BB84

Aşama 3 kaynağı ayrıca hazırlanıp denetlendi. Denetimde bulunan ve düzeltilen noktalar: üç Türkçe dersin üst bilgisindeki tırnaksız ":" derlemeyi kırıyordu; yeni derslere modül sayfalarından bağlantı yoktu ve ders zinciri tek yönlüydü; ρ tablosu yalnızca gerçel kısmı gösteriyordu (S/T kapılarından sonra eşevrelilik görünmüyordu); Ramsey modunda Δ = 0 gizlice 0,8 MHz'e çevriliyordu; gürültü dersindeki adım modeli açıklaması koda uymuyordu.

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 17.1 | 1/T₂ = 1/(2T₁) + 1/T_φ, dolayısıyla T₂ ≤ 2T₁ | Krantz ve ark. 2019; N&C §8.3 | ✅ standart |
| 17.2 | Depolarizasyon: X, Y, Z her biri p/3 (N&C tanımı); Qiskit `depolarizing_error(λ)` ile λ = 4p/3 | N&C §8.3.4; Qiskit Aer belgeleri | ✅ sayısal olarak doğrulandı |
| 17.3 | Gürültü laboratuvarının basitleştirmeleri: belleksiz (Markov) kanallar; CNOT gürültüsü iki ayrı tek kübit kanalı; iki kübitte tek kübit kapıları yalnızca q0'a; simetrik okuma hatası | — | ⚠ ders kutusunda yazılı; eğitim için yeterli mi? |
| 17.4 | Tekrarlama kodu: Z₀Z₁ ve Z₁Z₂ pariteleri tek bit çevirmesinin yerini bulur; d = 3 kod t = ⌊(d−1)/2⌋ = 1 hatayı garanti eder | N&C §10.1; Fowler 2012 | ✅ |
| 17.5 | Döndürülmüş yüzey kodu: 2d² − 1 fiziksel kübit (d = 7 → 97) | Fowler 2012; Google 2025 (Denk. 1 ve metin) | ✅ Google'ın d = 7 deneyi sızıntı ankillalarıyla 101 kübit kullanıyor |
| 17.6 | Eşik eğrisi: p_L ≈ 0,1·(p/%1)^((d+1)/2), eğitim amaçlı sadeleştirme | Fowler 2012 Denk. 11: P_L ≅ 0,03·(p/p_th)^((d+1)/2), p_th ≈ %0,57; Google 2025 Denk. 1: ε_d ∝ (p/p_thr)^((d+1)/2) | ⚠ ön katsayı ve eşik yuvarlak; ders kutusunda açıkça yazılı |
| 17.7 | Google 2025: mesafe 2 arttıkça mantıksal hata Λ = 2,14 ± 0,02 kat azalıyor (defter 12) | Google Quantum AI, Nature 638, 920 (2025) | ✅ |
| 17.8 | Genelleştirilmiş Rabi: P₁ = (Ω/Ω_eff)² sin²(Ω_eff t/2); π darbesi Ωt = π; π/2 darbesi %50 | Foot 2005, Bölüm 7 | ✅ sayısal zaman evrimiyle doğrulandı |
| 17.9 | Ramsey: P₁ = ½(1 + e^(−τ/T₂*) cos Δτ); üstel sönüm bir sadeleştirme, yarı durağan gürültüde Gauss biçimli | Foot 2005 | ⚠ ders kutusunda yazılı |
| 17.10 | BB84: tam intercept-resend saldırısı elenmiş bitlerde %25 QBER; tek yönlü işlemde güvenlik sınırı ≈ %11 | Bennett–Brassard 1984; Shor–Preskill 2000 | ✅ |
| 17.11 | QBER, elenmiş bitlerin açıklanıp atılan rastgele bir örneğinden tahmin edilir (simülatör tüm bitleri kullanır); gerçek sistemlerde tuzak durum (decoy-state) protokolü | Shor–Preskill 2000 | ✅ ders kutusunda yazılı |
| 17.12 | QKD tek başına kimlik doğrulamaz; geniş ölçekte ana geçiş yolu PQC | NSA QKD değerlendirmesi; ANSSI/BSI/NLNCSA/İsveç (2024) | ✅ |
| 17.13 | 12 yeni kavram kontrolü sorusu (4 ders × 3, iki dilde) | ders metinleri | ✅ BB84 ilk sorusu "eleme aşamasında" diye daraltıldı |

## 18. Keşif · Beyinden triptofana (v0.3.1, 10 Aralık 2026)

Tek HTML dosyası olarak `public/kesif/` altında yayımlanan, kaynağı `labs/triptofan-super-isima/` altında olan vaka çalışması. Fizik çekirdeği (tek uyarım alt uzayında Lehmberg–Dicke etkin Hamiltoniyeni) bağımsız bir numpy/scipy hesabıyla denetleniyor (`npm test`, modül klasöründe): enerjiler 10⁻⁷ cm⁻¹, ışıma hızları ve kuantum verimi %0,01 içinde aynı. Yolculuk sahneleri (beyin, korteks, nöron, akson) ölçülerle tutarlı ama temsilîdir; mikrotübül kafesi ve dimerdeki 8 triptofanın hesabı laboratuvarla aynı modelden gelir.

| # | İddia | Kaynak | Not |
|---|---|---|---|
| 18.1 | Tubulin dimerinde 8 triptofan (α ve β'da 4'er) | Babcock ve ark. 2024 | ✅ |
| 18.2 | Serbest triptofan floresans verimi %12,4, mikrotübülde %17,6 | Babcock ve ark. 2024, J. Phys. Chem. B 128:4035 | ✅ |
| 18.3 | Mikrotübülde uyarım yayılma uzunluğu ≈ 6,6 nm; etomidat ve izofluran bunu azaltıyor | Kalra ve ark. 2023, ACS Cent. Sci. 9:352 | ✅ bilinçle bağlantı kurulmadığı kartta açıkça yazılı |
| 18.4 | Triptofan konum ve yönelimleri (şablon A/B/C) | — | ⚠ temsilî; PDB 1JFF'ten gerçek koordinatlar sıradaki adım |
| 18.5 | Ortam kırılma indisi n = 1 (boşluk) alındı | — | ⚠ su/protein ortamı (n ≈ 1,33–1,5) ileride duyarlılık seçeneği olarak eklenebilir |
| 18.6 | İnsan beyninde ≈ 86 milyar nöron (korteks ≈ 16, beyincik ≈ 69 milyar) | Azevedo ve ark. 2009, J. Comp. Neurol. 513:532 | ✅ |
| 18.7 | Aksonda ≈ 190 nm aralıklı aktin–spektrin halkaları | Xu, Zhong ve Zhuang 2013, Science 339:452 | ✅ |
| 18.8 | "Kuantum fiber optik", "milyarlarca kat hızlı iletim" iddiaları | iddia laboratuvarı | ✅ model sonucu: desteklenmiyor; uyarım pikosaniyede birkaç nm yayılıyor |
