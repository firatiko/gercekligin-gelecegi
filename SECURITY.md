# Güvenlik politikası · Security policy

## Türkçe

### Desteklenen sürümler

Güvenlik düzeltmeleri yalnızca en son sürüme yapılır: `main` dalı ve GitHub Releases'taki en yeni sürüm.

### Güvenlik açığı bildirme

Lütfen güvenlik açıklarını herkese açık bir issue olarak **açma**. Bunun yerine şu yollardan birini kullan:

1. **Tercih edilen:** Deponun **Security** sekmesinde **Report a vulnerability** düğmesiyle özel bildirim gönder. Bildirimi yalnızca proje yürütücüsü görür.
2. **E-posta:** **firatiko.dev@gmail.com** adresine, konu satırında `[güvenlik]` yazarak gönder.

Bildirimde şunlar yardımcı olur: etkilenen sayfa ya da dosya, sorunu yeniden üretme adımları ve olası etkisi.

### Yanıt

Bu proje gönüllü olarak yürütülüyor. Bildirimleri en geç 7 gün içinde yanıtlamayı ve doğrulanan açıkları bir sonraki sürümde kapatmayı hedefliyorum. Düzeltme yayımlanana kadar ayrıntıları herkese açık paylaşmamanı rica ederim.

### Kapsam

Platform statik bir web sitesidir: sunucu tarafı kod, kullanıcı hesabı ya da kişisel veri toplama yoktur. Tarayıcıda yalnızca ders ilerlemesi (localStorage) saklanır.

- **Kapsamda:** sitenin kodu, Keşif modülü (`labs/`), GitHub Actions iş akışları ve sürüm paketleri.
- **Kapsam dışında:** derslerdeki bilimsel ya da metin hataları (bunlar için [içerik hatası formunu](https://github.com/firatiko/gercekligin-gelecegi/issues/new/choose) kullan) ve üçüncü taraf hizmetler (GitHub Pages, Google Colab).

## English

### Supported versions

Security fixes are made only to the latest version: the `main` branch and the newest release on GitHub Releases.

### Reporting a vulnerability

Please **do not** open a public issue for a security vulnerability. Use one of these channels instead:

1. **Preferred:** send a private report with the **Report a vulnerability** button on the repository's **Security** tab. Only the project maintainer can see it.
2. **E-mail:** **firatiko.dev@gmail.com**, with `[security]` in the subject line.

It helps to include the affected page or file, steps to reproduce the problem and its possible impact.

### Response

This project is run on a volunteer basis. I aim to reply within 7 days and to fix confirmed vulnerabilities in the next release. Please do not share details publicly until a fix has been released.

### Scope

The platform is a static website: there is no server-side code, no user accounts and no collection of personal data. Only lesson progress is stored in the browser (localStorage).

- **In scope:** the site's code, the Explore module (`labs/`), the GitHub Actions workflows and the release packages.
- **Out of scope:** scientific or text errors in the lessons (please use the [content error form](https://github.com/firatiko/gercekligin-gelecegi/issues/new/choose) for these) and third-party services (GitHub Pages, Google Colab).
