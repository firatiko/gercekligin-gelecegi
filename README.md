# Gerçekliğin Geleceği Quantum

**Kuantum bilgisayarın içine gir: lazerden algoritmaya.**

[![Test ve yayın](https://github.com/firatiko/gercekligin-gelecegi/actions/workflows/deploy.yml/badge.svg)](https://github.com/firatiko/gercekligin-gelecegi/actions/workflows/deploy.yml)
[![Site](https://img.shields.io/badge/site-canlı-35e8ff)](https://firatiko.github.io/gercekligin-gelecegi/)
[![Qiskit](https://img.shields.io/badge/Qiskit%202.x-referans%20testli-6929C4)](tests/fixtures)
[![Kod: MIT](https://img.shields.io/badge/kod-MIT-blue)](LICENSE)
[![İçerik: CC BY 4.0](https://img.shields.io/badge/içerik-CC%20BY%204.0-lightgrey)](LICENSE-CONTENT.md)

🇬🇧 **[English README](README.en.md)**

Kuantum bilgisayarların içinde neler olduğunu okuyarak ve simülasyonla öğrenmek için **Türkçe ve İngilizce**, açık kaynak, kaynaklı bir eğitim platformu. Dersler, etkileşimli laboratuvarlar, tuzaklı iyon ve nötr atom donanımının 3D simülasyonu ve Qiskit defterleri tek bir yerde. Simülasyon motorları her değişiklikte Qiskit ve Qiskit Aer referanslarıyla otomatik olarak karşılaştırılıyor. Site internet bağlantısı olmadan da çalışıyor.

**Canlı site:** https://firatiko.github.io/gercekligin-gelecegi/

<p align="center">
  <img src="docs/img/notr-atom-3d.gif" alt="Nötr atom kuantum bilgisayarının 3D simülasyonu: optik cımbızlardaki 20 atom, Rydberg kapıları, atom kaybı ve yedek atom deposundan yeniden doldurma" width="720">
  <br><sub>Nötr atom işlemcisi: optik cımbızlarda 20 kübit, paralel Rydberg kapıları, atom kaybı ve yedek atomla yeniden doldurma.</sub>
</p>

> Durum: **Aşama 3 · ön sürüm.** İçerik henüz bilimsel danışman incelemesinden geçmedi. İnceleme listesi için [REVIEW.md](REVIEW.md) dosyasına bak; fizikçi incelemesi en çok ihtiyaç duyduğumuz katkı.

## Neler var?

| Bölüm | İçerik |
|---|---|
| **Temeller** (4 ders) | Kübit ve Bloch küresi, ölçüm, girişim, dolanıklık |
| **Algoritmalar** (6 ders) | Deutsch–Jozsa, Grover, QFT, faz kestirimi ve Shor, VQE ve QAOA, kuantum hata düzeltme (tekrarlama kodu, d=3 yüzey kodu, eşik eğrisi) |
| **Laboratuvar** | 1–5 kübitlik devre kur, durumu canlı izle, Qiskit koduna çevir, 3D donanımda çalıştır |
| **Gürültü laboratuvarı** | Yoğunluk matrisi; T₁, T₂, depolarizasyon ve okuma hatası; Bloch vektörü, saflık, sadakat |
| **Donanım ve 3D simülasyon** | Tuzaklı iyon ve nötr atom platformları, beş platformun kaynaklı karşılaştırması, 6 senaryolu 3D simülasyon |
| **Lazer ve kontrol** | Rabi salınımı, rezonans sapması, Ramsey girişimi |
| **Kuantum ve kripto** | Shor demosu, Bitcoin imzalarına yönelik risk, kuantum sonrası kriptografi, kurumlar için Mosca hesaplayıcısı, BB84 kuantum anahtar dağıtımı simülatörü |
| **Keşif · Beyinden triptofana** | 15 cm'den 1 nm'ye 3D ölçek yolculuğu (beyin, korteks, nöron, akson, mikrotübül, tubulin dimeri) ve mikrotübüllerdeki triptofan ağlarında süper ışıma laboratuvarı (Lehmberg–Dicke modeli). Popüler "kuantum beyin" iddialarını gerçek hesapla sınar; tek HTML dosyası, internetsiz çalışır |
| **Qiskit defterleri** (14 × 2 dil) | Donanım giriş dersi dışında her derse eşlik eden, çıktılarıyla yayımlanan, Colab uyumlu defterler |

Her dersin sonunda 3 soruluk bir **kavram kontrolü**, kaynak listesi ve simülasyonun neyi basitleştirdiğini anlatan bir kutu var.

<table>
  <tr>
    <td width="50%"><img src="docs/img/iyon-3d.jpg" alt="Tuzaklı iyon 3D simülasyonu: lazer q0 iyonuna Hadamard kapısı uyguluyor"></td>
    <td width="50%"><img src="docs/img/gurultu-lab.jpg" alt="Gürültü laboratuvarı: Bell durumu, Bloch vektörleri, ölçüm olasılıkları ve yoğunluk matrisi"></td>
  </tr>
  <tr>
    <td><sub>Tuzaklı iyon zinciri: lazer ilk iyona Hadamard kapısı uyguluyor; durum vektörü ve devre canlı güncelleniyor.</sub></td>
    <td><sub>Gürültü laboratuvarı: T₁, T₂ ve depolarizasyon altında Bell durumu; yoğunluk matrisinin gerçel ve sanal kısımları.</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/img/yuzey-kodu.jpg" alt="d=3 döndürülmüş yüzey kodu: d4 kübitindeki X hatası iki Z sendromunu tetikliyor"><br><sub>d = 3 döndürülmüş yüzey kodu: d4'teki X hatası iki Z-sendromunu tetikliyor; kod-çözücü hatayı buluyor.</sub></td>
  </tr>
</table>

## Kimler için?

- **Öğrenciler ve öğretmenler:** Lise sonu ve üniversite düzeyinde, formülden önce sezgi. Dersler sınıfta kullanılabilir; çevrimdışı sürüm internet gerektirmez.
- **Mühendisler ve araştırmacılar:** Her laboratuvarın arkasında test edilmiş bir simülasyon motoru ve aynı konunun Qiskit defteri var.
- **Karar vericiler ve yatırımcılar:** Donanım platformlarının kaynaklı karşılaştırması, kuantum sonrası kriptografiye geçiş ve Mosca hesaplayıcısı.

## Doğruluk nasıl sağlanıyor?

1. **Tek motor:** Bütün laboratuvarlar ve 3D simülasyon aynı durum vektörü motorunu (`src/lib/quantum.ts`) kullanır.
2. **Qiskit karşılaştırması:** `tests/fixtures/make_fixtures.py`; adlandırılmış devreleri, 30 rastgele devreyi, laboratuvardaki bütün kapı türlerini, Deutsch–Jozsa, Grover, QFT, faz kestirimi, VQE, QAOA ve Shor periyot bulma devrelerini Qiskit 2.6'da çalıştırır.
3. **Aşama 3 laboratuvarları:** `tests/fixtures/make_stage3_fixtures.py`; gürültü laboratuvarının 12 devresini Qiskit `DensityMatrix` ve Aer'in `thermal_relaxation_error` / `depolarizing_error` kanallarıyla, yüzey kodunun stabilizörlerini ve 16 sendromun en düşük ağırlıklı düzeltmelerini Qiskit `Pauli` hesabıyla (kod mesafesi 4⁹ Pauli üzerinde kaba kuvvetle 3 bulunur), Rabi ve Ramsey formüllerini sayısal zaman evrimiyle hesaplar.
4. `npm test`, sitedeki TypeScript kodunun bu referanslarla 10⁻⁹ hassasiyetle aynı sonucu verdiğini doğrular. **Derslerdeki sayısal iddialar** (Grover başarı olasılığı, QAOA'nın en iyi değeri vb.), iki dilli sayfa yapısı ve ders zinciri de test edilir: toplam 180'den fazla otomatik test.
5. **Defterler:** `npm run notebooks` bütün defterleri baştan sona çalıştırır; GitHub Actions bunu her gönderimde tekrarlar.
6. **Kaynaklar** her dersin sonunda listelenir. **Basitleştirmeler** her sayfada ayrı bir kutuda yazılır.
7. **İnsan incelemesi:** [REVIEW.md](REVIEW.md), bir fizikçinin onaylaması gereken iddiaları kaynaklarıyla listeler.

Testler simülasyon kodunun doğru hesapladığını kanıtlar; ders metinlerinin bilimsel doğruluğu ise insan incelemesiyle güvence altına alınır.

## Nasıl hazırlandı?

Proje, Fırat Koçyiğit'in yönlendirmesiyle Anthropic'in yapay zekâ modeli Claude ile birlikte geliştirildi. Fikir, kapsam, hedef kitle ve her aşamada neyin kalacağı kararları Fırat'a ait; kodun, ders metinlerinin ve Qiskit defterlerinin büyük kısmını Claude yazdı. Yapay zekâ ile hazırlanan içerik de hata içerebilir. Bu yüzden simülasyonlar otomatik testlerle Qiskit'e karşı denetleniyor, ders metinleri ise bir fizikçinin incelemesini bekliyor ([REVIEW.md](REVIEW.md)). Hatalardan ve projenin bakımından proje yürütücüsü sorumludur.

## Hızlı başlangıç

Gereken: Node.js 22+. Qiskit referanslarını ve defterleri yeniden üretmek için ek olarak Python 3.10+.

```bash
npm ci
npm run dev            # http://localhost:4321
npm test               # bütün testler
npm run build          # dist/ klasörüne statik site
npm run build:offline  # offline/ klasörüne çevrimdışı sürüm (BASLAT.html)
npm run kesif          # Keşif modülünü labs/ altından derleyip public/kesif/'e kopyala
```

Referansları ve defterleri yeniden üretmek için:

```bash
pip install "qiskit>=2.0" qiskit-aer numpy scipy matplotlib nbformat nbconvert ipykernel
npm run fixtures     # Qiskit ve Qiskit Aer referansları
npm run notebooks    # defterleri üret, çalıştır, public/notebooks/'a kopyala
npm test
```

## Proje yapısı

```
src/
  site.config.ts          ← site adı, slogan, depo ve site adresi, menü, ders sırası (tr + en)
  lib/i18n.ts             ← dil tespiti, iki dildeki eş sayfalar (ROUTES), ortak arayüz metinleri
  lib/quantum.ts          ← kuantum durum vektörü motoru (seyrek gösterim, Qiskit bit sırası)
  lib/algorithms.ts       ← Deutsch–Jozsa, Grover, faz kestirimi, VQE, QAOA yardımcıları
  lib/shor.ts             ← Shor periyot bulma: kesin dağılım + sürekli kesirler
  lib/circuit.ts          ← laboratuvar devre biçimi: kodlama, Qiskit koduna çevirme, hazır devreler
  lib/noise.ts            ← yoğunluk matrisi ve Kraus kanalları (T₁/T₂, depolarizasyon, okuma hatası)
  lib/qec.ts              ← tekrarlama kodu, d=3 yüzey kodu, en düşük ağırlıklı kod-çözücü, eşik eğrisi
  lib/laser.ts            ← genelleştirilmiş Rabi ve Ramsey formülleri
  lib/qkd.ts              ← BB84 simülasyonu (tohumlu rastgele sayı üreteci)
  data/quizzes.ts         ← kavram kontrolü soruları (tr + en)
  components/labs/        ← derslerdeki etkileşimli laboratuvarlar
  scripts/hardware-sim.js ← 3D simülasyon (Three.js)
  pages/                  ← Türkçe sayfalar; pages/en/ İngilizce sayfalar; sitemap.xml ve robots.txt
labs/triptofan-super-isima/ ← Keşif modülünün kaynağı (fizik, 3D yolculuk, testler); public/kesif/ altına tek HTML olarak derlenir
public/kesif/             ← derlenmiş Keşif modülü (siteye olduğu gibi kopyalanır)
notebooks/                ← Qiskit defterleri (en/ İngilizce); scripts/make_notebooks.py üretir
tests/                    ← vitest testleri ve Qiskit referans üreticileri (fixtures/)
docs/img/                 ← README görselleri
```

## Yayınlama

**GitHub Pages:** Depoyu GitHub'a gönder, Settings → Pages → Source: **GitHub Actions** seç. `.github/workflows/deploy.yml` her `main` gönderiminde testleri ve defterleri çalıştırır, siteyi derler ve yayınlar. Depo ve site adresi `src/site.config.ts` içinde.

**Sürümler:** `git tag v0.3.1 && git push origin v0.3.1`. `.github/workflows/release.yml` testleri çalıştırır, çevrimdışı paketi ve defterleri ZIP olarak GitHub Releases'a ekler. Etiket, `package.json` ve `CITATION.cff` içindeki sürümle aynı olmalı (testler bunu denetler).

**Çevrimdışı sürüm:** `npm run build:offline` komutu `offline/` klasörünü üretir. Her sayfa CSS, JavaScript ve fontları içine gömülü, tek başına çalışan bir `.html` dosyasıdır. `BASLAT.html` dosyasına çift tıklamak yeterli.


**Arama motorları:** `sitemap.xml` her sayfayı iki dildeki karşılığıyla listeler. GitHub Pages proje sitelerinde `robots.txt` yalnızca kendi alan adı bağlanınca etkili olur; o zamana kadar site haritası Google Search Console'dan gönderilebilir.

## Katkı

Hata bildirimi, bilimsel inceleme, çeviri, erişilebilirlik ve kod katkıları için [CONTRIBUTING.md](CONTRIBUTING.md) dosyasına bak. `good first issue` etiketli görevler yeni başlayanlar için uygun. Herkesin uyması beklenen kurallar [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) dosyasında.

## Atıf

Projeyi bir yayında ya da ders materyalinde kaynak göstereceksen GitHub'daki **Cite this repository** düğmesini ya da [CITATION.cff](CITATION.cff) dosyasını kullan.

## Lisans

Kod (defterlerin kod hücreleri dahil): [MIT](LICENSE). Ders metinleri, defterlerin açıklamaları ve görseller: [CC BY 4.0](LICENSE-CONTENT.md).
