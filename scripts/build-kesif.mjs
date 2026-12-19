// Keşif modülünü (labs/triptofan-super-isima) derler ve public/kesif/ altına kopyalar.
// Kullanım: npm run kesif   (modülün bağımlılıkları ilk çalıştırmada kurulur)
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mod = join(root, 'labs', 'triptofan-super-isima');
const run = (cmd) => execSync(cmd, { cwd: mod, stdio: 'inherit' });

if (!existsSync(join(mod, 'node_modules'))) run('npm ci');
run('npm run build');
mkdirSync(join(root, 'public', 'kesif'), { recursive: true });
copyFileSync(join(mod, 'dist', 'triptofan-super-isima.html'), join(root, 'public', 'kesif', 'triptofan-super-isima.html'));
console.log('public/kesif/triptofan-super-isima.html güncellendi');
