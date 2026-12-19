/* Ağır hesaplar (özdeğer çözümü, zaman serileri, taramalar) bu işçide yapılır; arayüz donmaz. */
import * as P from './physics.js';

let cur = null; // { s, sol, key }

const SPREAD_T = Array.from({ length: 151 }, (_, i) => (i / 150) * 3); // 0–3 ps

function spreadSeries(s, sol, site, farSites) {
  const c = P.project(sol, P.initialState(s, 'local', { site }));
  const out = { re: new Float64Array(s.n), im: new Float64Array(s.n) };
  const pr = [], rms = [], far = [];
  const farSet = farSites ? new Set(farSites) : null;
  for (const t of SPREAD_T) {
    P.evolve(sol, c, t, out);
    const st = P.spreadStats(s, out, site);
    pr.push(st.pr); rms.push(st.rms);
    if (farSet) {
      let f = 0;
      for (const i of farSet) f += out.re[i] ** 2 + out.im[i] ** 2;
      far.push(f);
    }
  }
  return { t: SPREAD_T, pr, rms, far };
}

function structureOf(p) {
  return P.buildStructure({ size: p.size, orient: p.orient, templates: P.TEMPLATE_SETS[p.tpl], seed: 1000 + (p.real ?? 0) });
}

function handle(msg) {
  const { cmd, id, p } = msg;
  if (cmd === 'solve') {
    const t0 = performance.now();
    const s = structureOf(p);
    const sol = P.solve(s, p.W, 77 + (p.real ?? 0));
    const sm = P.summary(sol, p.T);
    const center = P.centralSite(s);
    const ends = P.endSites(s);
    const spreadCenter = spreadSeries(s, sol, center, null);
    const spreadEnd = p.size === 'dimer' ? null : spreadSeries(s, sol, ends.start, ends.far);
    cur = { s, sol };
    const ms = performance.now() - t0;
    const meta = new Int16Array(s.n * 4);
    s.meta.forEach((m, i) => meta.set([m.pf, m.dimer, m.mono, m.site], 4 * i));
    const Vt = sol.Vt.slice(); // kopya aktarılır; işçideki çözüm sonraki 'spread' istekleri için kalır
    return {
      reply: {
        cmd, id, ms,
        n: s.n, length: s.length, pos: s.pos, dip: s.dip, meta,
        E: sol.E, gam: sol.gam, eps: sol.eps, Vt,
        summary: sm, center, ends, spreadCenter, spreadEnd,
      },
      transfer: [Vt.buffer],
    };
  }
  if (cmd === 'spread') {
    if (!cur) return { reply: { cmd, id, error: 'no solution' } };
    return { reply: { cmd, id, site: p.site, spread: spreadSeries(cur.s, cur.sol, p.site, null) } };
  }
  if (cmd === 'sweepW') {
    const Ws = [0, 50, 100, 150, 200, 300, 500, 750, 1000];
    const R = p.R ?? 3;
    const rows = [];
    Ws.forEach((W, k) => {
      let eta = 0, qy = 0;
      for (let r = 0; r < (W === 0 ? 1 : R); r++) {
        const s = structureOf({ ...p, real: r });
        const sm = P.summary(P.solve(s, W, 500 + r), p.T);
        eta += sm.eta; qy += sm.qy;
      }
      const nr = W === 0 ? 1 : R;
      rows.push({ W, eta: eta / nr, qy: qy / nr });
      post({ cmd: 'progress', id, frac: (k + 1) / Ws.length });
    });
    return { reply: { cmd, id, rows } };
  }
  if (cmd === 'sweepN') {
    const sizes = ['dimer', 1, 2, 3, 4, 6].filter((x) => x === 'dimer' || x <= (p.maxSize ?? 6));
    const R = p.W > 0 ? (p.R ?? 2) : 1;
    const rows = [{ size: 'trp', n: 1, eta: 1, qy: P.QY1 }];
    sizes.forEach((size, k) => {
      let eta = 0, qy = 0, n = 0;
      for (let r = 0; r < R; r++) {
        const s = structureOf({ ...p, size, real: r });
        const sm = P.summary(P.solve(s, p.W, 900 + r), p.T);
        eta += sm.eta; qy += sm.qy; n = s.n;
      }
      rows.push({ size, n, eta: eta / R, qy: qy / R });
      post({ cmd: 'progress', id, frac: (k + 1) / sizes.length });
    });
    return { reply: { cmd, id, rows } };
  }
  return { reply: { cmd, id, error: 'unknown command' } };
}

let post = () => {};
if (typeof self !== 'undefined' && typeof self.postMessage === 'function' && typeof window === 'undefined') {
  post = (m, tr) => self.postMessage(m, tr || []);
  self.onmessage = (e) => {
    try {
      const { reply, transfer } = handle(e.data);
      post(reply, transfer);
    } catch (err) {
      post({ cmd: e.data.cmd, id: e.data.id, error: String(err && err.message || err) });
    }
  };
}

/** İşçi açılamazsa (ör. tarayıcı kısıtı) aynı hesap ana iş parçacığında çalışır */
export function runInline(msg, onProgress) {
  post = (m) => { if (m.cmd === 'progress' && onProgress) onProgress(m); };
  return handle(msg).reply;
}
