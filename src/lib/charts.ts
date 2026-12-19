/** Laboratuvarlar için küçük tuval grafikleri (dış kütüphane yok). */
import { phaseHue } from './bloch-canvas';

export function prepCanvas(c: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth || 300, h = c.clientHeight || 160;
  c.width = w * dpr; c.height = h * dpr;
  const ctx = c.getContext('2d')!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

export type BarOpts = {
  signed?: boolean;          // gerçel genlikleri işaretli çiz (yukarı +, aşağı −)
  probs?: boolean;           // genlik yerine olasılık |a|² çiz
  labels?: string[];         // çubuk etiketleri (az sayıdaysa)
  mean?: number | null;      // signed modda ortalama çizgisi
  highlight?: Set<number>;   // vurgulanacak çubuklar
  max?: number;              // ölçek
  colors?: (i: number) => string;
  valueText?: (i: number) => string; // çubuğun üstüne yazılacak metin
};

/** Genlik/olasılık çubukları. amps: [re, im][] */
export function drawBars(c: HTMLCanvasElement, amps: [number, number][], o: BarOpts = {}) {
  const { ctx, w, h } = prepCanvas(c);
  const N = amps.length, padL = 8, padR = 8, padT = o.valueText ? 16 : 8;
  const labelH = o.labels && N <= 32 ? 18 : 6, padB = labelH + 4;
  const ih = h - padT - padB, bw = (w - padL - padR) / N, gap = bw > 10 ? Math.min(6, bw * 0.18) : bw > 3 ? 1 : 0;
  const vals = amps.map(([r, i]) => (o.probs ? r * r + i * i : o.signed ? r : Math.hypot(r, i)));
  const mx = o.max ?? Math.max(1e-9, ...vals.map(Math.abs));
  const zeroY = o.signed ? padT + ih / 2 : padT + ih;
  const scale = o.signed ? ih / 2 / mx : ih / mx;
  ctx.strokeStyle = 'rgba(150,170,255,.35)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(padL, zeroY + 0.5); ctx.lineTo(w - padR, zeroY + 0.5); ctx.stroke();
  for (let i = 0; i < N; i++) {
    const v = vals[i], x = padL + i * bw + gap / 2, bh = v * scale;
    const [re, im] = amps[i];
    ctx.fillStyle = o.colors ? o.colors(i) : Math.hypot(re, im) < 1e-9 ? 'rgba(255,255,255,.08)' : `hsl(${o.signed ? (re >= 0 ? 200 : 20) : phaseHue(re, im)},90%,60%)`;
    if (o.highlight?.has(i)) ctx.fillStyle = '#35e8ff';
    const y = bh >= 0 ? zeroY - bh : zeroY;
    ctx.fillRect(x, y, Math.max(1, bw - gap), Math.max(Math.abs(bh), Math.abs(v) > 1e-9 ? 1 : 0));
    if (o.valueText && bw > 22) {
      const t = o.valueText(i); if (t) { ctx.fillStyle = '#9aa5c7'; ctx.font = '10px ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.fillText(t, x + (bw - gap) / 2, Math.min(y, zeroY) - 4); }
    }
  }
  if (o.signed && o.mean != null) {
    const y = zeroY - o.mean * scale;
    ctx.setLineDash([5, 4]); ctx.strokeStyle = '#ffd27a'; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke(); ctx.setLineDash([]);
  }
  if (o.labels && N <= 32) {
    ctx.fillStyle = '#c5cfee'; ctx.font = `${bw < 24 ? 9 : 11}px ui-monospace, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let i = 0; i < N; i++) {
      if (bw < 14 && i % 2) continue;
      ctx.fillText(o.labels[i], padL + i * bw + bw / 2, h - labelH + 2);
    }
  }
  return { padL, bw, N };
}

/** Isı haritası: f(i, j) değerleri [0,1]'e ölçeklenip renklenir. */
export function drawHeatmap(c: HTMLCanvasElement, grid: Float64Array, nx: number, ny: number, lo: number, hi: number, invert = false) {
  const { ctx, w, h } = prepCanvas(c);
  const cw = w / nx, ch = h / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let t = (grid[j * nx + i] - lo) / (hi - lo || 1); t = Math.max(0, Math.min(1, t)); if (invert) t = 1 - t;
    ctx.fillStyle = viridis(t);
    ctx.fillRect(i * cw, h - (j + 1) * ch, cw + 0.6, ch + 0.6);
  }
  return { ctx, w, h };
}
/** Okunabilir, renk körlüğüne uygun sıralı renk ölçeği (viridis yaklaşık) */
export function viridis(t: number) {
  const s = [[68, 1, 84], [59, 82, 139], [33, 145, 140], [94, 201, 98], [253, 231, 37]];
  const x = t * (s.length - 1), i = Math.min(s.length - 2, Math.floor(x)), f = x - i;
  const c = s[i].map((v, k) => Math.round(v + (s[i + 1][k] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
