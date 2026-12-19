// Nöron biçim üreticisi (µm cinsinden). Korteks ve nöron seviyeleri aynı tohumdan aynı nöronu üretir.
import * as THREE from 'three';
import { mulberry32, randomUnit, walk } from './util.js';

const V3 = THREE.Vector3;

function arc(pts, idx) {
  let s = 0;
  for (let i = 1; i <= idx; i++) s += pts[i].distanceTo(pts[i - 1]);
  return s;
}
function horiz(rng, up = 0) {
  const a = rng() * Math.PI * 2;
  return new V3(Math.cos(a), up, Math.sin(a)).normalize();
}

// Özyinelemeli dal büyütme: çatallanmada ana dal kesilir, iki kız dal devam eder.
function grow(rng, out, start, dir, len, o, s0, r0, depth) {
  const pts = walk(rng, start, dir, len, o.step, o.wig, o.bias || null);
  let end = pts.length;
  if (depth < o.maxDepth && rng() < o.pSplit && pts.length > 6) {
    const idx = Math.floor(pts.length * (0.3 + 0.4 * rng()));
    end = idx + 1;
    const sAt = s0 + arc(pts, idx);
    const base = new V3().subVectors(pts[idx], pts[Math.max(0, idx - 1)]).normalize();
    const rMid = r0 + (o.r1 - r0) * (idx / pts.length);
    for (let c = 0; c < 2; c++) {
      const u = randomUnit(rng);
      const d = base.clone().add(new V3(u[0], u[1], u[2]).multiplyScalar(0.75)).normalize();
      grow(rng, out, pts[idx], d, (len - arc(pts, idx)) * (0.7 + 0.5 * rng()), o, sAt, rMid * 0.85, depth + 1);
    }
  }
  const p = pts.slice(0, end);
  out.push({ pts: p, kind: o.kind, r0, r1: end < pts.length ? r0 + (o.r1 - r0) * (end / pts.length) : o.r1, s0 });
}

/** Piramidal nöron. o: { soma: V3 (µm), piaY (µm), axonLen (µm), apicalMax?, axonWig? } */
export function pyramidal(seed, o) {
  const rng = mulberry32(seed);
  const soma = o.soma.clone();
  const dend = [];
  // Apikal gövde: pial yüzeye doğru
  const trunkLen = Math.min(o.apicalMax ?? 1e9, Math.max(80, o.piaY - soma.y - 55));
  const t0 = soma.clone().add(new V3(0, 12, 0));
  const trunk = walk(rng, t0, new V3(0, 1, 0), trunkLen, 6, 0.05, new V3(0, 0.02, 0));
  dend.push({ pts: trunk, kind: 'apical', r0: 2.6, r1: 0.9, s0: 12 });
  // Eğik dallar
  const nOb = 4 + Math.floor(rng() * 4);
  for (let k = 0; k < nOb; k++) {
    const idx = Math.floor((0.08 + 0.78 * rng()) * (trunk.length - 1));
    grow(rng, dend, trunk[idx], horiz(rng, 0.35), 45 + 70 * rng(), { kind: 'oblique', step: 4, wig: 0.24, r1: 0.35, maxDepth: 1, pSplit: 0.5 }, 12 + arc(trunk, idx), 0.95, 0);
  }
  // Uç püskülü (yalnızca gövde pial yüzeye ulaştıysa)
  if (!o.apicalMax || trunkLen < o.apicalMax) {
    const tip = trunk[trunk.length - 1];
    const nT = 3 + Math.floor(rng() * 3);
    for (let k = 0; k < nT; k++) grow(rng, dend, tip, horiz(rng, 0.3), 60 + 90 * rng(), { kind: 'tuft', step: 5, wig: 0.22, r1: 0.3, maxDepth: 1, pSplit: 0.7 }, 12 + arc(trunk, trunk.length - 1), 0.9, 0);
  }
  // Bazal dendritler
  const nB = 5 + Math.floor(rng() * 3);
  for (let k = 0; k < nB; k++) {
    const d = horiz(rng, -0.5);
    grow(rng, dend, soma.clone().addScaledVector(d, 8), d, 75 + 80 * rng(), { kind: 'basal', step: 4, wig: 0.2, r1: 0.35, maxDepth: 2, pSplit: 0.65, bias: new V3(0, -0.01, 0) }, 8, 1.4, 0);
  }
  // Akson + yan dallar
  const a0 = soma.clone().add(new V3(0, -12, 0));
  const main = walk(rng, a0, new V3(0, -1, 0), o.axonLen, 6, o.axonWig ?? 0.035, new V3(0, -0.03, 0));
  const coll = [];
  const nC = 2 + Math.floor(rng() * 3);
  for (let k = 0; k < nC; k++) {
    const idx = Math.floor((0.12 + 0.5 * rng()) * (main.length - 1));
    const out = [];
    grow(rng, out, main[idx], horiz(rng, -0.15), 120 + 180 * rng(), { kind: 'coll', step: 6, wig: 0.2, r1: 0.3, maxDepth: 1, pSplit: 0.6 }, 12 + arc(main, idx), 0.5, 0);
    coll.push(...out);
  }
  return { soma, dend, axon: { main, coll } };
}

/** Ara nöron (sepet/yıldız): kısa dendritler, yoğun yerel akson ağı */
export function interneuron(seed, o) {
  const rng = mulberry32(seed);
  const soma = o.soma.clone();
  const dend = [];
  const nD = 5 + Math.floor(rng() * 4);
  for (let k = 0; k < nD; k++) {
    const u = randomUnit(rng), d = new V3(u[0], u[1] * 0.8, u[2]).normalize();
    grow(rng, dend, soma.clone().addScaledVector(d, 5), d, 45 + 70 * rng(), { kind: 'idend', step: 4, wig: 0.3, r1: 0.3, maxDepth: 1, pSplit: 0.6 }, 5, 1.0, 0);
  }
  const coll = [];
  const nA = 7 + Math.floor(rng() * 6);
  for (let k = 0; k < nA; k++) {
    const u = randomUnit(rng), d = new V3(u[0], u[1] * 0.6 - 0.2, u[2]).normalize();
    grow(rng, coll, soma.clone().addScaledVector(d, 5), d, 90 + 140 * rng(), { kind: 'coll', step: 5, wig: 0.36, r1: 0.25, maxDepth: 1, pSplit: 0.55 }, 5, 0.4, 0);
  }
  return { soma, dend, axon: { main: [], coll } };
}

/** Astrosit: kısa, kıvrımlı uzantılar */
export function astrocyte(seed, o) {
  const rng = mulberry32(seed);
  const soma = o.soma.clone();
  const dend = [];
  const n = 12 + Math.floor(rng() * 6);
  for (let k = 0; k < n; k++) {
    const u = randomUnit(rng), d = new V3(u[0], u[1], u[2]);
    grow(rng, dend, soma.clone().addScaledVector(d, 3), d, 18 + 26 * rng(), { kind: 'astro', step: 2.5, wig: 0.45, r1: 0.2, maxDepth: 1, pSplit: 0.5 }, 3, 0.6, 0);
  }
  return { soma, dend, axon: { main: [], coll: [] } };
}
