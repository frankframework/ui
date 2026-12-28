// Installs the packages as an app gets them: packs the three tarballs, installs them with npm and with pnpm in the small apps
// of tests/consumer (copied outside this repository), and builds those with type checks. Finds what the workspace
// hides: a wrong `exports`, a file that is not packed, a missing dependency. pnpm is stricter: a package only finds what
// it lists itself. Run `pnpm build` first.
import { execFile } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

async function build(manager, app, tarballs) {
  const cwd = join(work, `${app}-${manager}`);
  cpSync(join(root, 'tests/consumer', app), cwd, { recursive: true });
  try {
    if (manager === 'npm') await run('npm', ['install', '--no-audit', '--no-fund', ...tarballs], { cwd });
    else {
      // The version in the tarballs is not in the registry yet: point the styles package at its tarball everywhere.
      const file = join(cwd, 'package.json');
      const manifest = JSON.parse(readFileSync(file, 'utf8'));
      manifest.pnpm = { overrides: { '@frankframework/ui-styles': `file:${tarballs[0]}` } };
      writeFileSync(file, JSON.stringify(manifest));
      await run('pnpm', ['add', '--ignore-workspace', ...tarballs], { cwd });
    }
    await run(manager, ['run', 'build'], { cwd, env: { ...process.env, NG_CLI_ANALYTICS: 'false' } });
  } catch (error) {
    throw new Error(`${app} with ${manager}: ${error.stdout}\n${error.stderr}`, { cause: error });
  }
  console.log(`✔ ${app} with ${manager}: installed and built`);
}

try {
  const [styles, angular, react] = await Promise.all(['styles', 'angular', 'react'].map(pack));
  await Promise.all(
    ['npm', 'pnpm'].flatMap((manager) => [
      build(manager, 'angular', [styles, angular]),
      build(manager, 'react', [styles, react]),
    ]),
  );
} finally {
  rmSync(work, { recursive: true, force: true });
}
