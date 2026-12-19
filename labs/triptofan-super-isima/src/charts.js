/* Küçük, bağımlılıksız grafik çizici (Canvas 2D). */

export const COL = {
  bg: '#0b1222', grid: 'rgba(140,160,210,0.12)', axis: 'rgba(170,190,235,0.55)', text: '#b9c6e6', muted: '#7b8aae',
  cyan: '#35e8ff', violet: '#a78bff', uv: '#c9a2ff', amber: '#ffb347', green: '#5ef2a0', red: '#ff6b81', white: '#e9f0ff',
};

export function setupCanvas(cv) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = cv.getBoundingClientRect();
  const w = Math.max(10, r.width), h = Math.max(10, r.height);
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  }
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

const fmtTick = (v) => {
  const a = Math.abs(v);
  if (a === 0) return '0';
  if (a >= 1e4 || a < 1e-2) return v.toExponential(0).replace('e+', 'e');
  if (a >= 100) return v.toFixed(0);
  if (a >= 10) return v.toFixed(0);
  if (a >= 1) return v.toFixed(1).replace(/\.0$/, '');
  return v.toFixed(2).replace(/0$/, '');
};

function niceTicks(lo, hi, n = 5) {
  const span = hi - lo || 1;
  const step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n) || 10 * mag;
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9 * span; v += step) out.push(+v.toPrecision(12));
  return out;
}

/**
 * plot(cv, cfg): cfg = { x:{min,max,log,label,ticks?,fmt?}, y:{...}, series:[{x,y,color,width,dash,points,alpha,label}],
 *   vlines:[{x,color,label,dash}], hlines:[...], marker:{x}, legend:true, title }
 */
export function plot(cv, cfg) {
  const { ctx, w, h } = setupCanvas(cv);
  const items = cfg.legend ? cfg.series.filter((s) => s.label) : [];
  const topLegend = cfg.legend === 'top';
  const m = { l: 52, r: 12, t: (cfg.title ? 22 : 10) + (topLegend ? 15 * items.length + 6 : 0), b: 34 };
  const pw = w - m.l - m.r, ph = h - m.t - m.b;
  const X = cfg.x, Y = cfg.y;
  const tx = (v) => m.l + (X.log ? (Math.log10(v) - Math.log10(X.min)) / (Math.log10(X.max) - Math.log10(X.min)) : (v - X.min) / (X.max - X.min)) * pw;
  const ty = (v) => m.t + ph - (Y.log ? (Math.log10(v) - Math.log10(Y.min)) / (Math.log10(Y.max) - Math.log10(Y.min)) : (v - Y.min) / (Y.max - Y.min)) * ph;
  ctx.font = '11px Inter, system-ui, sans-serif';
  ctx.fillStyle = COL.text;
  ctx.textAlign = 'left';
  if (cfg.title) { ctx.fillText(cfg.title, 8, 14); }
  // ızgara ve eksenler
  const xt = X.ticks || (X.log ? decades(X.min, X.max) : niceTicks(X.min, X.max, Math.max(3, Math.floor(pw / 70))));
  const yt = Y.ticks || (Y.log ? decades(Y.min, Y.max) : niceTicks(Y.min, Y.max, Math.max(3, Math.floor(ph / 40))));
  ctx.strokeStyle = COL.grid; ctx.lineWidth = 1;
  ctx.fillStyle = COL.muted;
  ctx.textAlign = 'center';
  xt.forEach((v) => { const x = tx(v); ctx.beginPath(); ctx.moveTo(x, m.t); ctx.lineTo(x, m.t + ph); ctx.stroke(); ctx.fillText((X.fmt || fmtTick)(v), x, m.t + ph + 14); });
  ctx.textAlign = 'right';
  yt.forEach((v) => { const y = ty(v); ctx.beginPath(); ctx.moveTo(m.l, y); ctx.lineTo(m.l + pw, y); ctx.stroke(); ctx.fillText((Y.fmt || fmtTick)(v), m.l - 6, y + 4); });
  ctx.strokeStyle = COL.axis; ctx.strokeRect(m.l, m.t, pw, ph);
  ctx.fillStyle = COL.text; ctx.textAlign = 'center';
  if (X.label) ctx.fillText(X.label, m.l + pw / 2, h - 4);
  if (Y.label) { ctx.save(); ctx.translate(11, m.t + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(Y.label, 0, 0); ctx.restore(); }
  ctx.save();
  ctx.beginPath(); ctx.rect(m.l, m.t, pw, ph); ctx.clip();
  const inY = (v) => (Y.log ? v > 0 : true);
  (cfg.vlines || []).forEach((L) => {
    const x = tx(L.x); ctx.strokeStyle = L.color || COL.amber; ctx.setLineDash(L.dash || [4, 4]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, m.t); ctx.lineTo(x, m.t + ph); ctx.stroke(); ctx.setLineDash([]);
    if (L.label) { ctx.fillStyle = L.color || COL.amber; ctx.textAlign = L.align === 'right' ? 'right' : 'left'; ctx.fillText(L.label, L.align === 'right' ? x - 4 : x + 4, m.t + 12); }
  });
  (cfg.hlines || []).forEach((L) => {
    const y = ty(L.y); ctx.strokeStyle = L.color || COL.amber; ctx.setLineDash(L.dash || [4, 4]);
    ctx.beginPath(); ctx.moveTo(m.l, y); ctx.lineTo(m.l + pw, y); ctx.stroke(); ctx.setLineDash([]);
    if (L.label) { ctx.fillStyle = L.color || COL.amber; ctx.textAlign = 'right'; ctx.fillText(L.label, m.l + pw - 4, y - 4); }
  });
  for (const s of cfg.series) {
    ctx.globalAlpha = s.alpha ?? 1;
    if (s.points) {
      for (let i = 0; i < s.x.length; i++) {
        if (!inY(s.y[i])) continue;
        const a = s.alphas ? s.alphas[i] : 1;
        ctx.globalAlpha = (s.alpha ?? 1) * a;
        ctx.fillStyle = s.colors ? s.colors[i] : s.color;
        ctx.beginPath(); ctx.arc(tx(s.x[i]), ty(Math.max(s.y[i], Y.min)), s.r || 2.4, 0, 7); ctx.fill();
        if (s.stroke) { ctx.strokeStyle = s.stroke; ctx.lineWidth = 1.2; ctx.stroke(); }
      }
    } else {
      ctx.strokeStyle = s.color; ctx.lineWidth = s.width || 2; ctx.setLineDash(s.dash || []);
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < s.x.length; i++) {
        if (!inY(s.y[i]) || (X.log && s.x[i] <= 0)) { started = false; continue; }
        const x = tx(s.x[i]), y = ty(Math.min(Math.max(s.y[i], Y.log ? Y.min : -Infinity), Y.max * (Y.log ? 10 : 1)));
        if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.setLineDash([]);
    }
  }
  ctx.globalAlpha = 1;
  if (cfg.marker && cfg.marker.x != null && (!X.log || cfg.marker.x > 0)) {
    const x = tx(Math.min(Math.max(cfg.marker.x, X.min), X.max));
    ctx.strokeStyle = COL.white; ctx.globalAlpha = 0.7; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, m.t); ctx.lineTo(x, m.t + ph); ctx.stroke(); ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (cfg.legend) {
    let x = topLegend ? 8 : m.l + 8, y = topLegend ? (cfg.title ? 22 : 10) + 11 : m.t + 14;
    ctx.textAlign = 'left';
    for (const s of items) {
      ctx.fillStyle = s.color || (s.colors && s.colors[0]) || COL.white;
      if (s.points) { ctx.beginPath(); ctx.arc(x + 6, y - 4, 3.5, 0, 7); ctx.fill(); }
      else { ctx.fillRect(x, y - 5, 14, 2.5); }
      ctx.fillStyle = COL.text;
      ctx.fillText(s.label, x + 20, y);
      y += 15;
    }
  }
  return { tx, ty, m, pw, ph };
}

function decades(lo, hi) {
  const out = [];
  for (let e = Math.ceil(Math.log10(lo) - 1e-9); e <= Math.floor(Math.log10(hi) + 1e-9); e++) out.push(10 ** e);
  return out;
}

export const supTen = (e) => {
  const sup = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  return '10' + String(e).split('').map((c) => sup[c]).join('');
};
