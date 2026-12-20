# Sürüm notları

## 0.3.2 · 20 Aralık 2026

- **Erişilebilirlik:** axe-core taramasında (WCAG 2.2 AA ve iyi uygulamalar) masaüstü ve telefon boyutunda 45 sayfanın hiçbirinde bulgu kalmadı. Önceki taramada 2 kritik kural (12 kaydırıcı ve 2 seçim kutusu adsızdı) ve 50 düşük kontrastlı kod yorumu vardı.
  - Bütün kaydırıcılar ve 3D simülasyondaki algoritma seçimi görünen etiketleriyle aynı erişilebilir adı taşıyor.
  - Kod bloklarında `github-dark-default` teması: yorum rengi dahil bütün renkler en az 4,5 kontrast oranında.
  - Ekrana sığmayıp yana kayan formül, tablo ve devre kutuları klavyeyle odaklanıp kaydırılabiliyor; BB84 sonuç tablosu adlandırılmış bir bölge.
  - 3D simülasyon sayfasında ana bölge ve sayfa başlığı (h1); telefonda araç çubuğu yazıları ekran okuyucu için korunuyor.
  - Kriptografi karşılaştırma tablosunun boş başlık hücresi dolduruldu.
- **Keşif modülü (1.1.1):** platforma dönüş ve dil düğmelerinin erişilebilir adı görünen yazıyla başlıyor; yan paneller, zaman çizelgesi ve yolculuk katmanı adlandırılmış bölgeler; ölçek merdiveni başlığı doğru düzeyde; kaydırılabilir bilgi kartı klavyeyle odaklanabiliyor; görünüm onay kutuları büyütüldü.
- **404 sayfası:** bulunamayan adresler için iki dilli sayfa; arama motorlarına kapalı (`noindex`).
- **Güvenlik ve bakım:** `SECURITY.md` (özel güvenlik açığı bildirimi ve e-posta), `.github/dependabot.yml` (haftalık npm, aylık GitHub Actions güncellemeleri).
- **Yayın iş akışı:** çekme isteklerinin testleri artık ana daldaki site yayınını iptal etmiyor; yayınlar sırayla ve yarıda kesilmeden çalışıyor.
- **Testler:** form denetimlerinin etiketlerini, 404 sayfasını ve güvenlik/bakım dosyalarını denetleyen yeni testler.

## 0.3.1 · 10 Aralık 2026

- **Keşif · Beyinden triptofana:** 15 cm'den 1 nm'ye 3D ölçek yolculuğu (beyin, korteks, nöron, akson, mikrotübül, tubulin dimeri) ve mikrotübüllerdeki triptofan ağlarında süper ışıma laboratuvarı. Ana sayfada yeni "Keşif · Vaka Çalışmaları" bölümü; site haritasında yeni sayfa.
- Modül tek HTML dosyası olarak `public/kesif/` altında; kaynağı `labs/triptofan-super-isima/`, yeniden derleme `npm run kesif`. Derlenmiş dosyanın kaynakla eşleştiği testle denetleniyor.
- Modülde düzeltmeler: uyarım tamamen söndüğünde göstergede NaN yerine "—"; arka plan hesabı hata verirse bekleyen hesaplar ana iş parçacığında yeniden çalışıyor; düzensizlik taramasında hız için kullanılan küçük yapı açıkça yazılıyor; tarama sırasında düğmeler kilitleniyor; WebGL bağlamı kesilirse toparlanıyor; "hareketi azalt" ayarına uyuluyor; sekme ve ekran okuyucu etiketleri.
- Platforma dönüş düğmesi: yalnızca `?back=tr` / `?back=en` kabul ediliyor, koyu zeminde okunur renk, telefonda sığan kısa biçim.
- Paylaşım önizlemesi: Keşif sayfası için og etiketleri, 1200×630 görsel ve sekme simgesi.
- Çevrimdışı paket: Keşif modülü internetsiz açılıyor, "← Platform" ile ana sayfaya dönülüyor.

## 0.3.0 · 7 Aralık 2026

- Aşama 3: yoğunluk matrisi gürültü laboratuvarı, d=3 yüzey kodu (QEC), Rabi/Ramsey lazer kontrolü, BB84 QKD ve bunların Qiskit defterleri (11–14).
- Qiskit ve Qiskit Aer'e karşı karşılaştırma testleri; lansman dosyaları (CITATION.cff, katkı rehberi, davranış kuralları, hata bildirim formları, sürüm iş akışı, site haritası).
