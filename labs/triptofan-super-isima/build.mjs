import * as esbuild from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { sourceDigest, digestTag } from './digest.mjs';
const common = { bundle: true, format: 'iife', minify: true, write: false, target: 'es2020', legalComments: 'eof' };
const w = await esbuild.build({ ...common, entryPoints: ['src/worker.js'] });
const workerCode = w.outputFiles[0].text;
const m = await esbuild.build({ ...common, entryPoints: ['src/main.js'], define: { WORKER_SRC: JSON.stringify(workerCode) } });
const app = m.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = readFileSync('src/template.html', 'utf8').replace('<script>/*APP*/</script>', () => `<script>\n${app}\n</script>`)
  .replace('<!DOCTYPE html>', () => `<!DOCTYPE html>\n${digestTag(sourceDigest('.'))}`);
mkdirSync('dist', { recursive: true });
const out = 'dist/triptofan-super-isima.html';
writeFileSync(out, html);
console.log(out, (html.length / 1024).toFixed(0) + ' KB', '(worker ' + (workerCode.length / 1024).toFixed(0) + ' KB)');
