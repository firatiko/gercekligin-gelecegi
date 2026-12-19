/**
 * robots.txt. Not: GitHub Pages proje sitelerinde (kullanici.github.io/depo/) arama motorları
 * yalnızca alan adının kökündeki robots.txt dosyasını okur; bu dosya kendi alan adı bağlanınca etkili olur.
 * Site haritası o zamana kadar Google Search Console'dan elle gönderilebilir.
 */
import { SITE } from '../site.config';

export function GET() {
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}sitemap.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
