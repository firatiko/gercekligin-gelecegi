import { makeTemplates, buildStructure, solve, summary } from '../src/physics.js';
const seed = +process.argv[2] || 15;
const T = makeTemplates(seed);
for (const orient of ['native','axial','random']) {
  const row = [];
  for (const size of ['dimer',1,2,4,6]) {
    const s = buildStructure({ size, orient, templates: T, seed: 3 });
    const t0 = performance.now();
    const sol0 = solve(s, 0, 1), sol2 = solve(s, 200, 1);
    const a = summary(sol0, 298), b = summary(sol2, 298);
    row.push(`${size}:N=${s.n} η0=${a.eta.toFixed(1)} η200=${b.eta.toFixed(1)} QY0=${(a.qy*100).toFixed(1)} QY200=${(b.qy*100).toFixed(1)} Eb-Emin=${(a.Ebright-a.Emin).toFixed(0)} (${((performance.now()-t0)/2).toFixed(0)}ms)`);
  }
  console.log(orient); row.forEach(r=>console.log('  ',r));
}
