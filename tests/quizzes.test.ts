import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { QUIZZES } from '../src/data/quizzes';

const mdx = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? mdx(p) : p.endsWith('.mdx') ? [p] : [];
  });
const pages = mdx('src/pages');
const used = new Map<string, string[]>();
for (const p of pages) for (const m of readFileSync(p, 'utf8').matchAll(/<Quiz id="([\w-]+)"/g)) used.set(m[1], [...(used.get(m[1]) ?? []), p]);

describe('Kavram kontrolü soruları', () => {
  it('her test iki dilde de aynı yapıda', () => {
    for (const [id, q] of Object.entries(QUIZZES)) {
      expect(q.tr.length, id).toBe(3);
      expect(q.en.length, id).toBe(q.tr.length);
      q.tr.forEach((t, i) => {
        const e = q.en[i];
        expect(t.options.length, `${id}/${i}`).toBeGreaterThanOrEqual(3);
        expect(e.options.length, `${id}/${i}`).toBe(t.options.length);
        for (const s of [t.q, t.explain, e.q, e.explain, ...t.options, ...e.options]) expect(s.trim().length, `${id}/${i}`).toBeGreaterThan(0);
        expect(new Set(t.options).size, `${id}/${i} tekrar eden şık`).toBe(t.options.length);
        expect(new Set(e.options).size, `${id}/${i} repeated option`).toBe(e.options.length);
      });
    }
  });
  it('her test bir Türkçe ve bir İngilizce derste kullanılıyor', () => {
    for (const id of Object.keys(QUIZZES)) {
      const files = used.get(id) ?? [];
      expect(files.filter((f) => !f.includes('/en/')).length, id).toBe(1);
      expect(files.filter((f) => f.includes('/en/')).length, id).toBe(1);
    }
    for (const id of used.keys()) expect(QUIZZES[id], id).toBeDefined();
  });
  it('hakkında sayfaları dışındaki her dersin sonunda bir test var', () => {
    const lessons = pages.filter((p) => readFileSync(p, 'utf8').includes('layouts/Lesson.astro') && !/hakkinda|about/.test(p));
    expect(lessons.length).toBe(30);
    for (const p of lessons) expect(readFileSync(p, 'utf8'), p).toMatch(/<Quiz id="/);
  });
  it('dersler arası terimler tutarlı', () => {
    const all = JSON.stringify(QUIZZES);
    expect(all).not.toMatch(/sinyal-yok|no-signaling/i);   // derslerde: iletişimsizlik teoremi / no-communication theorem
  });
});

describe('Ana sayfadaki çapa bağlantıları', () => {
  it('kurumsal PQC ve donanım karşılaştırması başlıkları iki dilde de var', () => {
    const f = (p: string) => readFileSync(`src/pages/${p}`, 'utf8');
    expect(f('kripto/index.mdx')).toContain('id="kurumsal-pqc"');
    expect(f('en/crypto/index.mdx')).toContain('id="enterprise-pqc"');
    expect(f('donanim/index.mdx')).toContain('id="donanim-karsilastirma"');
    expect(f('en/hardware/index.mdx')).toContain('id="hardware-comparison"');
  });
});
