# Keşif · Beyinden triptofana

Gerçekliğin Geleceği Quantum platformunun ilk vaka çalışması. Tek bir HTML dosyası olarak derlenir; internetsiz çalışır.

- **Ölçek yolculuğu:** beyin (15 cm) → korteks → nöron → akson içi → mikrotübül → tubulin dimeri (8 nm). Mikrotübül kafesi ve dimerdeki 8 triptofanın hesabı laboratuvarla aynı fizik modülünden gelir; diğer sahneler ölçülerle tutarlı ama temsilîdir.
- **Süper ışıma laboratuvarı:** tek uyarım alt uzayında Lehmberg–Dicke etkin Hamiltoniyeni (312–624 triptofan), ısıl kuantum verimi, düzensizlik ve boyut taramaları, popüler iddiaları sınayan "iddia laboratuvarı".

## Derleme

```bash
npm ci
npm run build        # dist/triptofan-super-isima.html
```

Platform kökünden `npm run kesif` aynı işi yapar ve sonucu `public/kesif/` altına kopyalar. Derlenmiş dosyanın başındaki `kaynak-ozeti` yorumu, `src/`, `build.mjs` ve `package-lock.json` dosyalarının özetidir; platform testleri `public/kesif/` altındaki dosyanın kaynakla eşleştiğini bununla denetler. Kaynağı değiştirip yeniden derlemeyi unutursan testler bunu yakalar.

## Testler

```bash
npm test             # fizik: JS sonuçları bağımsız numpy/scipy hesabıyla karşılaştırılır (numpy, scipy gerekir)
npm run test:ui      # tarayıcı duman testi (pip install playwright && python -m playwright install chromium)
```

## Adres parametreleri

- `?back=tr` / `?back=en`: platforma dönüş düğmesini gösterir ve dili seçer. Başka değerler yok sayılır.
- `#lab`: doğrudan laboratuvar; `#j0`…`#j5`: yolculukta doğrudan o seviye.
- `?debug`: testler için `window.__journey` kancasını açar.

## Kaynaklar

Model ve kaynakça uygulamadaki "Model ve kaynaklar" penceresinde. Başlıcaları: Babcock ve ark. 2024 (J. Phys. Chem. B 128:4035), Kalra ve ark. 2023 (ACS Cent. Sci. 9:352), Celardo ve ark. 2019, Azevedo ve ark. 2009, Xu, Zhong ve Zhuang 2013. Bilimsel inceleme durumu: platform kökündeki `REVIEW.md`, bölüm 18.
