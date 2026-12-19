// Önizleme için: dist/ içindeki kök-göreli bağlantıları (/temeller/) göreli yollara
// (../temeller/index.html) çevirir. Böylece site herhangi bir alt dizinden ya da
// dizin dizini (index.html) çözmeyen basit bir sunucudan açılabilir.
// Kullanım: npm run build:preview
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, dirname, posix } from 'node:path';

const DIST = 'dist';
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(DIST);

const fixLink = (fromDir, url) => {
  if (!url.startsWith('/') || url.startsWith('//')) return url;
  const [pathQ, hash = ''] = url.split('#');
  const [path, query = ''] = pathQ.split('?');
  let target = path.endsWith('/') ? path + 'index.html' : path;
  let rel = posix.relative(fromDir, target.slice(1)) || 'index.html';
  if (!rel.startsWith('.')) rel = './' + rel;
  return rel + (query ? '?' + query : '') + (hash ? '#' + hash : '');
};
const fixRelDir = (url) => (/^\.{0,2}\/?[^:?#]*\/$/.test(url) && !url.startsWith('/') && !url.includes('://') ? url + 'index.html' : url);

for (const f of files) {
  if (f.replace(/\\/g, '/').endsWith('kesif/triptofan-super-isima.html')) continue;
  const fromDir = relative(DIST, dirname(f)).split('\\').join('/');
  if (f.endsWith('.html')) {
    let s = readFileSync(f, 'utf8');
    s = s.replace(/(href|src)="([^"]*)"/g, (m, a, url) => `${a}="${fixRelDir(fixLink(fromDir, url))}"`);
    s = s.replace(/url\((\/[^)]+)\)/g, (m, url) => `url(${fixLink(fromDir, url)})`);
    writeFileSync(f, s);
  } else if (f.endsWith('.css')) {
    let s = readFileSync(f, 'utf8');
    s = s.replace(/url\((\/[^)]+)\)/g, (m, url) => `url(${fixLink(fromDir, url)})`);
    writeFileSync(f, s);
  } else if (f.endsWith('.js')) {
    let s = readFileSync(f, 'utf8');
    s = s.replace(/(["'])\/assets\//g, (m, q) => `${q}./`);
    writeFileSync(f, s);
  }
}
console.log('göreli yollar uygulandı:', files.length, 'dosya');
