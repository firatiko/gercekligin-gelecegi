// Derlenmiş HTML'in hangi kaynaktan üretildiğini gösteren özet (satır sonları normalize edilir:
// Windows'ta CRLF ile alınan kopya da aynı özeti verir). Platform testleri, public/kesif/ altındaki
// dosyanın bu kaynakla eşleştiğini bu özetle denetler.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

function walk(dir) {
  return readdirSync(dir).sort().flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

export function sourceDigest(root) {
  const h = createHash('sha256');
  const files = [...walk(join(root, 'src')), join(root, 'build.mjs'), join(root, 'package-lock.json')];
  for (const f of files) {
    h.update(relative(root, f).split(sep).join('/') + '\0');
    h.update(readFileSync(f, 'utf8').replace(/\r\n/g, '\n') + '\0');
  }
  return h.digest('hex').slice(0, 16);
}
export const digestTag = (d) => `<!-- kaynak-ozeti: ${d} -->`;
export const readDigestTag = (html) => (/<!-- kaynak-ozeti: ([0-9a-f]{16}) -->/.exec(html) || [])[1] || null;
