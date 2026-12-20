import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

/** src/pages altındaki tüm .mdx dosyaları */
function mdxFiles(dir = 'src/pages'): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? mdxFiles(p) : p.endsWith('.mdx') ? [p] : [];
  });
}

type Link = { href: string; title: string };
type FM = { title: string; step?: string; prev?: Link; next?: Link; notebook?: string };

const frontmatter = (f: string): FM => parse(readFileSync(f, 'utf8').split(/^---$/m)[1]);

/** Bir yolun .mdx kaynağı (varsa) */
function mdxOf(route: string): string | undefined {
  const stem = `src/pages/${route.replace(/\/$/, '')}`;
  return [`${stem}.mdx`, `${stem}/index.mdx`].find((p) => existsSync(p));
}

const FILES = mdxFiles();

/** Bağlantı etiketi hedef başlığın kendisi ya da kısaltılmış başı olmalı ("Algoritmalar: " gibi modül öneki serbest). */
const matches = (label: string, title: string) => title.startsWith(label.replace(/^(Algoritmalar|Algorithms): /, ''));

describe('Ders üst bilgileri (frontmatter)', () => {
  it('her .mdx dosyasının üst bilgisi geçerli YAML (derlemeyi kıran tırnaksız ":" yakalanır)', () => {
    for (const f of FILES) {
      let fm: FM | undefined;
      expect(() => (fm = frontmatter(f)), f).not.toThrow();
      expect(typeof fm!.title, f).toBe('string');
      for (const k of ['prev', 'next'] as const) {
        const l = fm![k];
        if (l) {
          expect(typeof l.href, `${f} ${k}.href`).toBe('string');
          expect(typeof l.title, `${f} ${k}.title`).toBe('string');
        }
      }
    }
  });

  it('önceki/sonraki bağlantıları hedef dersin gerçek başlığını taşıyor ve zincir iki yönlü tutarlı', () => {
    let pairs = 0;
    for (const f of FILES) {
      const fm = frontmatter(f);
      if (!fm.next) continue;
      const target = mdxOf(fm.next.href);
      if (!target) continue;           // .astro sayfalar (laboratuvar, hakkında) üst bilgi taşımaz
      const tfm = frontmatter(target);
      expect(matches(fm.next.title, tfm.title), `${f} → ${target}: "${fm.next.title}"`).toBe(true);
      // Hedefin "önceki" bağlantısı bu derse dönmeli
      const self = f.replace(/^src\/pages\//, '').replace(/(\/index)?\.mdx$/, '/');
      expect(tfm.prev?.href, `${target}.prev`).toBe(self);
      expect(matches(tfm.prev!.title, fm.title), `${target}.prev: "${tfm.prev!.title}"`).toBe(true);
      pairs++;
    }
    expect(pairs).toBe(26);   // 13 ileri bağlantı × 2 dil (laboratuvar ve hakkında .astro olduğundan sayılmaz)
  });

  it('ders numaraları modül içinde tutarlı (Ders k / n)', () => {
    const groups = new Map<string, number[]>();
    for (const f of FILES) {
      const m = frontmatter(f).step?.match(/^(?:Ders|Lesson) (\d+) \/ (\d+)$/);
      if (!m) continue;
      const key = f.split('/').slice(0, -1).join('/') + ':' + m[2];
      groups.set(key, [...(groups.get(key) ?? []), +m[1]]);
    }
    const dirs = new Map<string, number>();
    for (const [key, nums] of groups) {
      const [dir, n] = key.split(':');
      dirs.set(dir, (dirs.get(dir) ?? 0) + 1);
      expect(nums.sort((a, b) => a - b), key).toEqual(Array.from({ length: +n }, (_, i) => i + 1));
    }
    for (const [dir, cnt] of dirs) expect(cnt, `${dir}: tek bir toplam olmalı`).toBe(1);
  });

  it('defter bağlantıları var olan defterlere gidiyor (iki dilde)', () => {
    for (const f of FILES) {
      const nb = frontmatter(f).notebook;
      if (!nb) continue;
      const lang = f.startsWith('src/pages/en/') ? 'en' : 'tr';
      expect(existsSync(`public/notebooks/${lang}/${nb}`) || existsSync(`notebooks/${lang}/${nb}`) || existsSync(`notebooks/${nb}`), `${f}: ${nb}`).toBe(true);
    }
  });
});

describe('Site haritası ve robots.txt', () => {
  it('site haritası her sayfayı iki dildeki karşılığıyla listeliyor', async () => {
    const { GET, EXTRA } = await import('../src/pages/sitemap.xml');
    const { ROUTES } = await import('../src/lib/i18n');
    const { SITE } = await import('../src/site.config');
    const xml = await GET().text();
    expect(xml.match(/<url>/g)!.length).toBe(ROUTES.length * 2 + EXTRA.length);
    for (const p of EXTRA) {
      expect(xml).toContain(`<loc>${SITE.url}${p}</loc>`);
      expect(existsSync(`public/${p}`), p).toBe(true);
    }
    for (const [tr, en] of ROUTES) {
      expect(xml).toContain(`<loc>${SITE.url}${tr}</loc>`);
      expect(xml).toContain(`<loc>${SITE.url}${en}</loc>`);
    }
    expect(SITE.url.endsWith('/')).toBe(true);
  });
  it('robots.txt site haritasını gösteriyor', async () => {
    const { GET } = await import('../src/pages/robots.txt');
    expect(await GET().text()).toContain('Sitemap: https://');
  });
});

describe('Sürüm bilgisi', () => {
  it('package.json ve CITATION.cff aynı sürümü taşıyor', async () => {
    const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
    const cff = parse(readFileSync('CITATION.cff', 'utf8'));
    expect(cff.version).toBe(version);
    expect(cff['repository-code']).toContain('github.com/firatiko/gercekligin-gelecegi');
  });
});

describe('Keşif modülü (Beyinden triptofana)', () => {
  const html = () => readFileSync('public/kesif/triptofan-super-isima.html', 'utf8');
  it('public/kesif altındaki derlenmiş dosya labs/ kaynağıyla eşleşiyor (npm run kesif)', async () => {
    // @ts-ignore: .mjs yardımcı modül
    const { sourceDigest, readDigestTag } = await import('../labs/triptofan-super-isima/digest.mjs');
    expect(readDigestTag(html())).toBe(sourceDigest('labs/triptofan-super-isima'));
  });
  it('modül tek dosya: dış betik, stil ya da ağ isteği yok', () => {
    const h = html();
    expect(h).not.toMatch(/<script[^>]+src=/i);
    expect(h).not.toMatch(/<link[^>]+rel="stylesheet"/i);
    expect(h).not.toMatch(/\bfetch\(|XMLHttpRequest/);
  });
  it('paylaşım önizlemesi: og etiketleri ve 1200×630 görsel', () => {
    const h = html();
    expect(h).toContain('<meta property="og:image" content="https://firatiko.github.io/gercekligin-gelecegi/kesif/triptofan-og.png">');
    const png = readFileSync('public/kesif/triptofan-og.png');
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });
  it('og adresleri site.config.ts içindeki site adresiyle aynı', async () => {
    const { SITE } = await import('../src/site.config');
    expect(html()).toContain(`<meta property="og:url" content="${SITE.url}kesif/triptofan-super-isima.html">`);
  });
  it('ana sayfa iki dilde de modüle dönüş parametresiyle bağlanıyor', () => {
    const home = readFileSync('src/views/Home.astro', 'utf8');
    expect(home).toContain('kesif/triptofan-super-isima.html?back=${lang}');
  });
  it('dönüş adresi yalnızca tr/en kabul ediyor (dış yönlendirme yok)', () => {
    const main = readFileSync('labs/triptofan-super-isima/src/main.js', 'utf8');
    expect(main).toMatch(/back === 'tr'/);
    expect(main).toMatch(/back === 'en'/);
    expect(main).not.toMatch(/href = back/);
  });
});

/** src altındaki .astro dosyaları ve Keşif modülünün şablonu */
function markupFiles(dir = 'src'): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? markupFiles(p) : p.endsWith('.astro') ? [p] : [];
  });
}

describe('Erişilebilirlik ve yayın dosyaları', () => {
  it('her kaydırıcının ve seçim kutusunun erişilebilir adı var (aria-label, label for ya da saran label)', () => {
    const files = [...markupFiles(), 'labs/triptofan-super-isima/src/template.html'];
    let checked = 0;
    for (const f of files) {
      const src = readFileSync(f, 'utf8');
      for (const m of src.matchAll(/<(input[^>]*type="range"[^>]*|select\b[^>]*)>/g)) {
        checked++;
        const tag = m[1];
        const before = src.slice(0, m.index);
        const id = tag.match(/\bid="([^"]+)"/)?.[1];
        const named = /aria-label(ledby)?=/.test(tag);
        const forLabel = id !== undefined && src.includes(`for="${id}"`);
        const wrapped = before.lastIndexOf('<label') > before.lastIndexOf('</label>');
        expect(named || forLabel || wrapped, `${f}: <${tag.slice(0, 60)}…>`).toBe(true);
      }
    }
    expect(checked).toBeGreaterThan(30);
  });
  it('404 sayfası iki dilli ve arama motorlarına kapalı', () => {
    const page = readFileSync('src/pages/404.astro', 'utf8');
    expect(page).toContain('noindex');
    expect(page).toContain('Sayfa bulunamadı');
    expect(page).toContain('Page not found');
    expect(readFileSync('src/layouts/Base.astro', 'utf8')).toContain('<meta name="robots" content="noindex" />');
  });
  it('güvenlik politikası ve Dependabot ayarı yerinde', () => {
    const sec = readFileSync('SECURITY.md', 'utf8');
    expect(sec).toContain('Report a vulnerability');
    expect(sec).toContain('firatiko.dev@gmail.com');
    const dep = parse(readFileSync('.github/dependabot.yml', 'utf8'));
    expect(dep.version).toBe(2);
    expect(dep.updates.map((u: { 'package-ecosystem': string }) => u['package-ecosystem']).sort()).toEqual(['github-actions', 'npm']);
  });
});
