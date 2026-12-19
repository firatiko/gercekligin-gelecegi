/** Bloch küresini 2B tuvale çizen küçük yardımcı (dış kütüphane yok). */
export type Vec3 = { x: number; y: number; z: number };

const AZ = (-35 * Math.PI) / 180, EL = (18 * Math.PI) / 180;

function proj(v: Vec3) {
  const x1 = v.x * Math.cos(AZ) - v.y * Math.sin(AZ);
  const y1 = v.x * Math.sin(AZ) + v.y * Math.cos(AZ);
  const z1 = v.z;
  return { sx: x1, sy: z1 * Math.cos(EL) - y1 * Math.sin(EL), depth: y1 * Math.cos(EL) + z1 * Math.sin(EL) };
}

export function setupCanvas(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = canvas.clientWidth || 300;
  canvas.width = size * dpr; canvas.height = size * dpr;
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, size };
}

export function drawBloch(canvas: HTMLCanvasElement, vectors: { v: Vec3; color?: string; label?: string }[], opts: { title?: string } = {}) {
  const { ctx, size } = setupCanvas(canvas);
  const cx = size / 2, cy = size / 2 + 6, R = size * 0.34;
  const P = (v: Vec3) => { const p = proj(v); return { x: cx + p.sx * R, y: cy - p.sy * R, depth: p.depth }; };
  ctx.clearRect(0, 0, size, size);

  // küre gövdesi
  const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
  g.addColorStop(0, 'rgba(120,140,255,0.16)'); g.addColorStop(1, 'rgba(40,50,110,0.08)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(150,170,255,0.45)'; ctx.lineWidth = 1.2; ctx.stroke();

  // büyük daireler
  const circle = (f: (t: number) => Vec3, alpha: number) => {
    for (let pass = 0; pass < 2; pass++) {
      ctx.beginPath(); let started = false;
      for (let i = 0; i <= 120; i++) {
        const p = P(f((i / 120) * Math.PI * 2));
        const back = p.depth > 0;
        if ((pass === 0) !== back) { started = false; continue; }
        if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y);
      }
      ctx.setLineDash(pass === 0 ? [3, 4] : []);
      ctx.strokeStyle = `rgba(150,170,255,${pass === 0 ? alpha * 0.5 : alpha})`; ctx.stroke();
    }
    ctx.setLineDash([]);
  };
  circle((t) => ({ x: Math.cos(t), y: Math.sin(t), z: 0 }), 0.55);
  circle((t) => ({ x: Math.cos(t), y: 0, z: Math.sin(t) }), 0.25);
  circle((t) => ({ x: 0, y: Math.cos(t), z: Math.sin(t) }), 0.25);

  // eksenler ve etiketler
  ctx.font = '600 13px ui-monospace, Menlo, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const axes: [Vec3, string, string][] = [
    [{ x: 0, y: 0, z: 1 }, '|0⟩', '#8fc4ff'], [{ x: 0, y: 0, z: -1 }, '|1⟩', '#ffb07a'],
    [{ x: 1, y: 0, z: 0 }, '|+⟩', '#aab4d6'], [{ x: 0, y: 1, z: 0 }, '|+i⟩', '#aab4d6'],
  ];
  const o = P({ x: 0, y: 0, z: 0 });
  for (const [v, lab, col] of axes) {
    const e = P(v);
    ctx.strokeStyle = 'rgba(150,170,255,0.35)'; ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(e.x, e.y); ctx.stroke();
    const l = P({ x: v.x * 1.22, y: v.y * 1.22, z: v.z * 1.22 });
    ctx.fillStyle = col; ctx.fillText(lab, l.x, l.y);
  }

  // durum okları
  for (const { v, color = '#ffffff', label } of vectors) {
    const len = Math.min(1, Math.hypot(v.x, v.y, v.z));
    const tip = P(v);
    if (len < 0.04) {
      ctx.fillStyle = 'rgba(255,79,216,0.9)'; ctx.beginPath(); ctx.arc(o.x, o.y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff9be8'; ctx.font = '600 12px Inter, system-ui, sans-serif';
      ctx.fillText(label ?? (document.documentElement.lang === 'en' ? 'no direction (entangled)' : 'yön yok (dolanık)'), o.x, o.y + 18);
      continue;
    }
    // gölge izdüşüm (ekvator düzlemine)
    const sh = P({ x: v.x, y: v.y, z: 0 });
    ctx.setLineDash([2, 3]); ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(sh.x, sh.y); ctx.lineTo(tip.x, tip.y); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();
    const glow = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 12);
    glow.addColorStop(0, color); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(tip.x, tip.y, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(tip.x, tip.y, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 1.2;
  }
  if (opts.title) { ctx.fillStyle = '#c5cfee'; ctx.font = '600 13px Inter, system-ui, sans-serif'; ctx.fillText(opts.title, cx, 14); }
}

/** Durum rengi: |0⟩ mavi → |1⟩ turuncu, P(1)'e göre */
export function stateColor(z: number) {
  const p1 = Math.max(0, Math.min(1, (1 - z) / 2));
  const a = [77, 163, 255], b = [255, 138, 61];
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * p1));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

/** Faz → renk (mavi 0°, mor +90°, turuncu 180°, yeşil −90°) */
export const phaseHue = (re: number, im: number) => ((200 + (Math.atan2(im, re) * 180) / Math.PI) % 360 + 360) % 360;
