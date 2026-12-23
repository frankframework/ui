// Publishes every package whose version is not on npm yet. Run by .github/workflows/release.yml after the
// "Version packages" pull request is merged; `--dry-run` shows what would happen.
//
// pnpm packs (it replaces workspace:* with the real version and packs Angular from its dist folder); npm
// publishes, as it supports trusted publishing from GitHub Actions and adds provenance.
// A pre-release (0.1.0-next.0) goes out under the `next` tag, so `npm install` keeps giving the last stable one.
// The "New tag:" lines are read by changesets/action, which makes the git tags and GitHub releases.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dryRun = process.argv.includes('--dry-run');
const packages = ['styles', 'angular', 'react']; // dependencies first
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: 'utf8', ...opts });

function published(name, version) {
  try {
    return run('npm', ['view', `${name}@${version}`, 'version'], { stdio: 'pipe' }).trim() !== '';
  } catch (error) {
    if (String(error.stderr).includes('E404')) return false; // not on npm yet
    throw error; // npm is down or refuses us: stop, instead of publishing half of the packages
  }
}

for (const dir of packages) {
  const cwd = join('packages', dir);
  const { name, version } = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8'));
  if (published(name, version)) {
    console.log(`${name}@${version} is already on npm`);
    continue;
  }
  const out = mkdtempSync(join(tmpdir(), 'ff-pack-'));
  run('pnpm', ['pack', '--pack-destination', out], { cwd, stdio: 'ignore' });
  const tarball = join(out, readdirSync(out)[0]);
  const tag = version.includes('-') ? version.split('-')[1].split('.')[0] : 'latest';
  const args = ['publish', tarball, '--access', 'public', '--tag', tag];
  if (process.env.GITHUB_ACTIONS) args.push('--provenance');
  if (dryRun) args.push('--dry-run');
  run('npm', args, { stdio: 'inherit' });
  console.log(`New tag: ${name}@${version}`);
}
