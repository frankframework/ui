// Installs the packages as an app gets them: packs the three tarballs, installs them with npm in the small apps of
// tests/consumer (copied outside this repository), and builds those with type checks. Finds what the workspace
// hides: a wrong `exports`, a file that is not packed, a missing dependency. Run `pnpm build` first.
import { execFile } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const root = resolve(import.meta.dirname, '..');
const work = mkdtempSync(join(tmpdir(), 'ff-consumer-'));

async function pack(name) {
  const out = join(work, 'packed', name);
  await run('pnpm', ['pack', '--pack-destination', out], { cwd: join(root, 'packages', name) });
  return join(out, readdirSync(out)[0]);
}

async function build(app, tarballs) {
  const cwd = join(work, app);
  cpSync(join(root, 'tests/consumer', app), cwd, { recursive: true });
  try {
    await run('npm', ['install', '--no-audit', '--no-fund', ...tarballs], { cwd });
    await run('npm', ['run', 'build'], { cwd, env: { ...process.env, NG_CLI_ANALYTICS: 'false' } });
  } catch (error) {
    throw new Error(`${app}: ${error.stdout}\n${error.stderr}`, { cause: error });
  }
  console.log(`✔ ${app}: installed and built`);
}

try {
  const [styles, angular, react] = await Promise.all(['styles', 'angular', 'react'].map(pack));
  await Promise.all([build('angular', [styles, angular]), build('react', [styles, react])]);
} finally {
  rmSync(work, { recursive: true, force: true });
}
