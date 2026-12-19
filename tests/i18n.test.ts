import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { ROUTES, UI } from '../src/lib/i18n';
import * as LT from '../src/lib/labtext';
import { site, NAV, TEMELLER, ALGORITMALAR } from '../src/site.config';

/** Bir site yolunun kaynak dosyası (index.astro, .astro ya da .mdx) var mı? */
function pageExists(route: string): boolean {
  const base = 'src/pages/' + route.replace(/\/$/, '');
  if (route === '' || route === 'en/') return existsSync(`src/pages/${route}index.astro`);
  return [`${base}/index.astro`, `${base}/index.mdx`, `${base}.astro`, `${base}.mdx`].some((p) => existsSync(p));
}

const keysDeep = (o: any, pre = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keysDeep(v, pre + k + '.') : [pre + k])).sort();

describe('İki dilli site', () => {
  it('her yol çiftinin iki dilde de sayfası var', () => {
    for (const [tr, en] of ROUTES) {
      expect(pageExists(tr), tr).toBe(true);
      expect(pageExists(en), en).toBe(true);
    }
  });
  it('menüdeki ve ders listelerindeki her sayfa yol tablosunda', () => {
    const trPaths = ROUTES.map(([tr]) => tr);
    for (const n of NAV) expect(trPaths).toContain(n.href);
    for (const l of [...TEMELLER, ...ALGORITMALAR]) expect(trPaths.some((p) => p.endsWith(l.slug + '/')), l.slug).toBe(true);
  });
  it('arayüz ve laboratuvar metinlerinin iki dilde de aynı anahtarları var', () => {
    expect(keysDeep(UI.en)).toEqual(keysDeep(UI.tr));
    expect(keysDeep(site('en'))).toEqual(keysDeep(site('tr')));
    for (const [name, obj] of Object.entries(LT) as [string, any][]) {
      if (obj && obj.tr && obj.en) expect(keysDeep(obj.en), name).toEqual(keysDeep(obj.tr));
    }
  });
  it('İngilizce dersler İngilizce bağlantılar kullanıyor', () => {
    let checked = 0;
    for (const [, en] of ROUTES) {
      const stem = `src/pages/${en.replace(/\/$/, '')}`;
      const f = [`${stem}.mdx`, `${stem}/index.mdx`].find((p) => existsSync(p));
      if (!f) continue;
      checked++;
      const fm = readFileSync(f, 'utf8').split('---')[1];
      for (const m of fm.matchAll(/href: ([^,}]+)/g)) expect(m[1].trim().startsWith('en/'), `${f}: ${m[1]}`).toBe(true);
    }
    expect(checked).toBe(16);   // 4 temel + 6 algoritma + gürültü + donanım + lazer + kripto + QKD + hakkında
  });
});
