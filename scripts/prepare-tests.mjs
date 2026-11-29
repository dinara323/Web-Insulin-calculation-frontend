import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync } from 'node:fs';
for (const mode of ['pages', 'local']) {
  execFileSync(process.execPath, [process.env.npm_execpath, 'run', `build:${mode}`], { stdio: 'inherit' });
  mkdirSync('.test-build', { recursive: true });
  cpSync('dist', `.test-build/${mode}`, { recursive: true });
}
