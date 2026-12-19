# Katkı rehberi · Contributing

*English below.*

Gerçekliğin Geleceği Quantum'a katkı vermek istediğin için teşekkürler. Bu proje bir eğitim platformu; o yüzden en değerli katkılar **doğruluk** ve **anlaşılırlık** ile ilgili olanlar. Fizikçi, öğretmen, öğrenci ya da yazılımcı olman fark etmez.

## Nasıl katkı verebilirsin?

- **İçerik ya da bilimsel hata bildir:** Sitenin altındaki **Hata bildir** düğmesi, sayfa adresi önceden yazılmış bir form açar. Mümkünse bir kaynak ekle.
- **Bilimsel inceleme:** [REVIEW.md](REVIEW.md), sitedeki iddiaları kaynaklarıyla listeler. ⚠ işaretli satırlara bakıp ✅ / ✏️ / ❓ ile yorum yazman çok değerli.
- **Kod:** `good first issue` etiketli görevlerle başlayabilirsin. Büyük bir değişiklik düşünüyorsan önce bir issue aç, birlikte konuşalım.
- **Çeviri ve dil:** Türkçe ve İngilizce metinlerdeki anlatım bozuklukları, terim tutarsızlıkları.
- **Erişilebilirlik:** Klavye ile kullanım, ekran okuyucu etiketleri, renk körlüğü.

## İçerik kuralları

1. **Her teknik iddianın bir kaynağı olmalı.** Kaynaklar sayfanın sonundaki `<Sources>` listesine eklenir: hakemli makale, standart, ders kitabı ya da resmi belge. Basın bültenleri tek başına yeterli değil.
2. **Basitleştirmeleri açıkça yaz.** Her sayfadaki `<Box kind="basit">` kutusu, simülasyonun ya da anlatımın neyi sadeleştirdiğini söyler.
3. **İki dil birlikte güncellenir.** Türkçe sayfa `src/pages/...`, İngilizcesi `src/pages/en/...` altında. Bir iddiayı değiştiriyorsan iki sayfayı da değiştir ve gerekirse REVIEW.md'deki satırı güncelle.
4. **Abartı yok.** "Kuantum" kelimesini ancak yayımlanmış sonuçların desteklediği ölçüde kullan; belirsiz olanı belirsiz diye yaz.
5. **Yapay zekâ ile hazırlanan katkılar** kabul edilir, ama PR açıklamasında belirtilmeli ve içerik bir insan tarafından kaynaklarıyla kontrol edilmiş olmalı. (Projenin kendisi de bunu Hakkında sayfasında açıkça yazıyor.)

## Geliştirme ortamı

Gereken: Node.js 22+. Qiskit referanslarını ve defterleri üretmek için ayrıca Python 3.10+.

```bash
npm ci
npm run dev          # http://localhost:4321
npm test             # tüm testler; PR açmadan önce geçmeli
npm run build        # statik site (dist/)
```

- **Simülasyon motorunu** (`src/lib/quantum.ts`, `noise.ts`, `qec.ts`, `laser.ts`) değiştirdiysen referansları yeniden üret: `pip install "qiskit>=2.0" qiskit-aer numpy scipy` ve `npm run fixtures`.
- **Defterleri** `scripts/make_notebooks.py` üretir; `notebooks/` altındaki `.ipynb` dosyalarını elle düzenleme. `npm run notebooks` defterleri baştan sona çalıştırır.
- Yeni bir sayfa eklediysen `src/lib/i18n.ts` içindeki `ROUTES` tablosuna iki dildeki yolunu ekle; testler eksik çifti yakalar.

## Pull request kontrol listesi

- [ ] `npm test` geçiyor, `npm run build` hata vermiyor.
- [ ] İçerik değiştiyse iki dil de güncellendi ve kaynak eklendi.
- [ ] Görsel bir değişiklikse ekran görüntüsü PR'da.
- [ ] Yapay zekâ kullanıldıysa PR açıklamasında belirtildi.

## Lisans

Katkı verdiğinde, kod katkının [MIT](LICENSE), içerik katkının [CC BY 4.0](LICENSE-CONTENT.md) lisansıyla paylaşılmasını kabul etmiş olursun. Herkesin uyması beklenen davranış kuralları [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) dosyasında.

---

# Contributing (English)

Thank you for wanting to contribute. This is an educational platform, so the most valuable contributions are about **accuracy** and **clarity**, whether you are a physicist, a teacher, a student or a developer.

## Ways to contribute

- **Report a content or science error:** the **Report an error** button at the bottom of every page opens a form with the page address already filled in. Please add a source if you can.
- **Scientific review:** [REVIEW.md](REVIEW.md) lists the claims on the site with their sources. Comments on the ⚠ rows (✅ / ✏️ / ❓) are especially welcome.
- **Code:** start with issues labelled `good first issue`. For larger changes, open an issue first so we can discuss it.
- **Language:** wording and terminology in the Turkish and English texts.
- **Accessibility:** keyboard use, screen-reader labels, colour blindness.

## Content rules

1. **Every technical claim needs a source** in the page's `<Sources>` list: a peer-reviewed paper, a standard, a textbook or an official document. A press release alone is not enough.
2. **State simplifications openly** in the page's `<Box kind="basit">` box.
3. **Both languages are updated together.** Turkish pages live in `src/pages/...`, English ones in `src/pages/en/...`. If you change a claim, change both pages and, where relevant, the row in REVIEW.md.
4. **No hype.** Describe only what published results support and mark uncertainty as uncertainty.
5. **AI-assisted contributions** are welcome, but say so in the PR description, and a human must have checked the content against its sources.

## Development

Requirements: Node.js 22+; Python 3.10+ to regenerate the Qiskit references and the notebooks.

```bash
npm ci
npm run dev          # http://localhost:4321
npm test             # all tests; must pass before a PR
npm run build        # static site in dist/
```

- If you change a **simulation engine** (`src/lib/quantum.ts`, `noise.ts`, `qec.ts`, `laser.ts`), regenerate the references: `pip install "qiskit>=2.0" qiskit-aer numpy scipy`, then `npm run fixtures`.
- **Notebooks** are generated by `scripts/make_notebooks.py`; do not edit the `.ipynb` files by hand. `npm run notebooks` runs them end to end.
- When you add a page, add its Turkish and English paths to `ROUTES` in `src/lib/i18n.ts`; the tests catch a missing pair.

## Pull request checklist

- [ ] `npm test` passes and `npm run build` succeeds.
- [ ] Content changes are made in both languages, with sources.
- [ ] Visual changes include a screenshot.
- [ ] AI assistance, if any, is mentioned in the PR description.

## Licence

By contributing you agree that your code is shared under [MIT](LICENSE) and your content under [CC BY 4.0](LICENSE-CONTENT.md). Everyone is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
