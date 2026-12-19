import { makeTemplates, buildStructure, solve, summary } from '../src/physics.js';
const rows = [];
for (let seed = 1; seed <= 400; seed++) {
  const T = makeTemplates(seed);
  const s3 = buildStructure({ size: 3, orient: 'native', templates: T });
  let dmin = Infinity;
  for (let i = 0; i < s3.n; i++) for (let j = i + 1; j < s3.n; j++) {
    const d = Math.hypot(s3.pos[3*i]-s3.pos[3*j], s3.pos[3*i+1]-s3.pos[3*j+1], s3.pos[3*i+2]-s3.pos[3*j+2]);
    if (d < dmin) dmin = d;
  }
  if (dmin < 1.0) continue;
  const sd = buildStructure({ size: 'dimer', orient: 'native', templates: T });
  const s2 = buildStructure({ size: 2, orient: 'native', templates: T });
  const qd = summary(solve(sd, 0, 1), 298);
  const q2 = summary(solve(s2, 200, 1), 298);
  rows.push({ seed, dmin: +dmin.toFixed(2), qyD: +(qd.qy*100).toFixed(1), qy2: +(q2.qy*100).toFixed(1), eta2: +q2.eta.toFixed(1), bw: +(q2.Emax-q2.Emin).toFixed(0) });
  if (rows.length >= 25) break;
}
console.table(rows);
