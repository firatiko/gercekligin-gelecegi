/**
 * Arama motorları için site haritası: her sayfa, iki dildeki karşılığıyla (hreflang) birlikte.
 * Adresler site.config.ts içindeki SITE.url'den gelir.
 */
import { ROUTES } from '../lib/i18n';
import { SITE } from '../site.config';

/** ROUTES dışındaki tek dosyalık sayfalar (public/ altından olduğu gibi kopyalanır) */
export const EXTRA = ['kesif/triptofan-super-isima.html'];

export function GET() {
  const abs = (p: string) => SITE.url + p;
  const urls = ROUTES.flatMap(([tr, en]) =>
    [tr, en].map(
      (p) => `  <url>
    <loc>${abs(p)}</loc>
    <xhtml:link rel="alternate" hreflang="tr" href="${abs(tr)}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${abs(en)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(tr)}"/>
  </url>`
    )
  );
  urls.push(...EXTRA.map((p) => `  <url>\n    <loc>${abs(p)}</loc>\n  </url>`));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
