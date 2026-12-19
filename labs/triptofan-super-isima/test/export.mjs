import * as P from '../src/physics.js';
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const cases = [];
for (const [size, orient, W, tpl] of [[1,'native',0,'A'],[1,'native',200,'A'],[2,'axial',100,'B'],['dimer','native',0,'C'],[3,'random',50,'A']]) {
  const s = P.buildStructure({ size, orient, templates: P.TEMPLATE_SETS[tpl], seed: 5 });
  const sol = P.solve(s, W, 9);
  const sm = P.summary(sol, 298);
  // dinamik: yerel uyarım ve UV
  const c = P.project(sol, P.initialState(s, 'local', { site: P.centralSite(s) }));
  const out = { re: new Float64Array(s.n), im: new Float64Array(s.n) };
  P.evolve(sol, c, 0.35, out);
  const cu = P.project(sol, P.initialState(s, 'uv-par'));
  cases.push({ size, orient, W, tpl, n: s.n, pos: [...s.pos], dip: [...s.dip], eps: [...sol.eps], E: [...sol.E], gam: [...sol.gam],
    eta: sm.eta, qy: sm.qy, gammaT: sm.gammaT, site: P.centralSite(s), psi035: [[...out.re], [...out.im]],
    surv: [0, 1, 10, 100, 1000].map(t => P.survival(sol, cu, t).P) });
}
writeFileSync(join(tmpdir(), 'sr_export.json'), JSON.stringify({ gamma_cm: P.GAMMA_CM, gamma_s: P.GAMMA_S, k0: P.K0, cases }));
// analitik limitler
const two = { n: 2, pos: Float64Array.from([0,0,0, 1,0,0]), dip: Float64Array.from([0,0,1, 0,0,1]) };
const s2 = P.solve(two, 0, 1);
const R = 2, N = 12;
const ring = { n: N, pos: new Float64Array(3*N), dip: new Float64Array(3*N) };
for (let i = 0; i < N; i++) { const a = 2*Math.PI*i/N; ring.pos.set([R*Math.cos(a), R*Math.sin(a), 0], 3*i); ring.dip.set([-Math.sin(a), Math.cos(a), 0], 3*i); }
const sr = P.solve(ring, 0, 1);
console.log('iki paralel dipol (yan yana, 1 nm): E =', [...s2.E].map(x=>x.toFixed(2)), ' Γ/γ =', [...s2.gam].map(x=>x.toFixed(4)));
console.log('beklenen yakın alan J ≈ 5.034·μ²/r³ =', (5.034*36).toFixed(1), 'cm⁻¹');
console.log('12 teğetsel dipollü halka (R=2 nm): en büyük iki Γ/γ =', [...sr.gam].sort((a,b)=>b-a).slice(0,3).map(x=>x.toFixed(3)), ' toplam =', [...sr.gam].reduce((a,b)=>a+b,0).toFixed(6));
for (const c of cases) console.log(`${c.size}/${c.orient}/W${c.W}: ΣΓ/γ = ${c.gam.reduce((a,b)=>a+b,0).toFixed(6)} (N=${c.n})`);
