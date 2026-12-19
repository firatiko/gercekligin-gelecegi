// İnternet ve sunucu gerektirmeyen çevrimdışı sürüm üretir: offline/ klasörü.
// Her sayfa kendi içinde eksiksiz bir .html dosyası olur (CSS, JavaScript ve
// fontlar sayfanın içine gömülür). Çift tıklayarak (file://) açılabilir.
// Kullanım: npm run build:offline   (önce build:preview çalışır)
import { readdirSync, readFileSync, writeFileSync, statSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { rolldown } from 'rolldown';

const DIST = 'dist', OUT = 'offline';
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

// Sadece Türkçe için gereken Latin alt kümeleri gömülür; diğer alfabe dosyaları atlanır.
const KEEP_FONT = /(latin-wght|latin-ext-wght)/;

function inlineCss(cssPath) {
  let css = readFileSync(cssPath, 'utf8');
  css = css.replace(/@font-face\s*{[^}]*}/g, (block) => {
    const m = block.match(/url\(([^)]+)\)/);
    if (!m) return block;
    const file = m[1].replace(/["']/g, '');
    if (!KEEP_FONT.test(file)) return '';
    const data = readFileSync(resolve(dirname(cssPath), file)).toString('base64');
    return block.replace(m[0], `url(data:font/woff2;base64,${data})`);
  });
  return css;
}

async function bundle(entry) {
  const b = await rolldown({ input: entry, logLevel: 'silent' });
  const { output } = await b.generate({ format: 'es', codeSplitting: false });
  await b.close();
  return output[0].code;
}

rmSync(OUT, { recursive: true, force: true });
const htmls = walk(DIST).filter((f) => f.endsWith('.html'));
for (const f of htmls) {
  // Keşif modülleri zaten tek parça HTML: olduğu gibi kopyalanır
  if (relative(DIST, f).split(/[\\/]/)[0] === 'kesif') {
    const out = join(OUT, relative(DIST, f));
    mkdirSync(dirname(out), { recursive: true });
    copyFileSync(f, out);
    continue;
  }
  let html = readFileSync(f, 'utf8');
  const dir = dirname(f);
  // CSS
  html = html.replace(/<link rel="stylesheet" href="([^"]+)"[^>]*>/g, (m, href) => `<style>${inlineCss(resolve(dir, href))}</style>`);
  // JavaScript: her sayfanın betiği tek parça hâlinde gömülür (satır içi modül betikleri file:// ile çalışır)
  const scripts = [...html.matchAll(/<script type="module" src="([^"]+)"><\/script>/g)];
  for (const [tag, src] of scripts) {
    const code = (await bundle(resolve(dir, src))).replace(/<\/script/gi, '<\\/script');
    html = html.replace(tag, () => `<script type="module">${code}</script>`);
  }
  // Simge
  html = html.replace(/<link rel="icon" href="[^"]+"[^>]*>/, () =>
    `<link rel="icon" href="data:image/svg+xml;base64,${readFileSync(join(DIST, 'favicon.svg')).toString('base64')}" type="image/svg+xml">`);
  const out = join(OUT, relative(DIST, f));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
}
// Qiskit defterleri (indirme bağlantıları için)
const copyDir = (from, to) => {
  for (const name of readdirSync(from)) {
    const src = join(from, name), dst = join(to, name);
    if (statSync(src).isDirectory()) { mkdirSync(dst, { recursive: true }); copyDir(src, dst); }
    else copyFileSync(src, dst);
  }
};
try { mkdirSync(join(OUT, 'notebooks'), { recursive: true }); copyDir(join(DIST, 'notebooks'), join(OUT, 'notebooks')); } catch {}
// Kökte kolay bulunsun diye bir başlatıcı
writeFileSync(join(OUT, 'BASLAT.html'), `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=index.html"><title>Başlat</title><a href="index.html">Platformu aç</a>`);
console.log('çevrimdışı sürüm hazır:', htmls.length, 'sayfa →', OUT + '/');
