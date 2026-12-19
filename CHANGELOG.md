# Sürüm notları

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
