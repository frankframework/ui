// Publishes the packages, in steps that each need fewer rights than the whole. Run by .github/workflows/release.yml
// after the "Version packages" pull request is merged:
//
//   node scripts/publish.mjs pack <folder>      packs every package whose version is not on npm yet (after `pnpm build`)
//   node scripts/publish.mjs publish <folder>   publishes what is in the folder; only needs Node.js and npm
//   node scripts/publish.mjs release <folder>   makes the git tags and GitHub releases, with the GitHub CLI
//
// pnpm packs (it replaces workspace:* with the real version and packs Angular from its dist folder); npm publishes,
// as it supports trusted publishing from GitHub Actions and adds provenance.
// A pre-release (0.1.0-next.0) goes out under the `next` tag, so `npm install` keeps giving the last stable one.
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const packages = ['styles', 'angular', 'react']; // dependencies first
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: 'utf8', ...opts });
const isPrerelease = (version) => version.includes('-');

function published({ name, version }) {
  try {
    return run('npm', ['view', `${name}@${version}`, 'version'], { stdio: 'pipe' }).trim() !== '';
  } catch (error) {
    if (String(error.stderr).includes('E404')) return false; // not on npm yet
    throw error; // npm is down or refuses us: stop, instead of publishing half of the packages
  }
}

/** The part of the changelog about one version. */
function changes(changelog, version) {
  const [, section = ''] = changelog.split(`\n## ${version}\n`);
  return section.split('\n## ')[0].trim();
}

function pack(folder) {
  mkdirSync(folder, { recursive: true });
  const list = [];
  for (const dir of packages) {
    const cwd = join('packages', dir);
    const { name, version } = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8'));
    if (published({ name, version })) {
      console.log(`${name}@${version} is already on npm`);
      continue;
    }
    const file = `${dir}.tgz`;
    run('pnpm', ['pack', '--out', join(folder, file)], { cwd, stdio: 'ignore' });
    list.push({ name, version, file, notes: changes(readFileSync(join(cwd, 'CHANGELOG.md'), 'utf8'), version) });
    console.log(`Packed ${name}@${version}`);
  }
  writeFileSync(join(folder, 'packages.json'), JSON.stringify(list, null, 2));
  // For the workflow: whether there is something to publish.
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `any=${list.length > 0}\n`);
}

function publish(folder, list) {
  for (const { name, version, file } of list) {
    // After a run that failed halfway.
    if (published({ name, version })) continue;
    const tag = isPrerelease(version) ? version.split('-')[1].split('.')[0] : 'latest';
    const args = ['publish', join(folder, file), '--access', 'public', '--tag', tag];
    if (process.env.GITHUB_ACTIONS) args.push('--provenance');
    run('npm', args, { stdio: 'inherit' });
  }
}

function release(folder, list) {
  const existing = JSON.parse(run('gh', ['release', 'list', '--limit', '100', '--json', 'tagName']));
  for (const { name, version, notes } of list) {
    const tag = `${name}@${version}`;
    if (existing.some(({ tagName }) => tagName === tag)) continue;
    const args = ['release', 'create', tag, '--title', tag, '--notes-file', '-', '--target', process.env.GITHUB_SHA];
    if (isPrerelease(version)) args.push('--prerelease');
    run('gh', args, { input: notes, stdio: ['pipe', 'inherit', 'inherit'] });
  }
}

const [command, target] = process.argv.slice(2);
const steps = { pack, publish, release };
if (!steps[command] || !target) throw new Error('Usage: node scripts/publish.mjs pack|publish|release <folder>');
const folder = resolve(target);
const list = command === 'pack' ? [] : JSON.parse(readFileSync(join(folder, 'packages.json'), 'utf8'));
steps[command](folder, list);
