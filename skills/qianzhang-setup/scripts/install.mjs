import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
if (args.includes('--help')) {
  console.log('node scripts/install.mjs --client codex|claude|generic [--base-url URL] [--resume]');
  process.exit(0);
}
if (Number(process.versions.node.split('.')[0]) < 20) {
  console.error('需要 Node.js 20 或更新版本。');
  process.exit(1);
}
const { parseOptions } = await import('./options.mjs');
try {
  parseOptions(args);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
function run(command, parameters, shell = false) {
  const result = spawnSync(command, parameters, { cwd: root, stdio: 'inherit', shell });
  if (result.error || result.status !== 0) {
    console.error('安装中断，请检查网络、npm 和浏览器系统依赖。');
    process.exit(1);
  }
}
run('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], process.platform === 'win32');
run(process.execPath, [path.join(root, 'node_modules/playwright/cli.js'), 'install', 'chromium']);
run(process.execPath, [path.join(root, 'scripts/setup.mjs'), ...args]);
