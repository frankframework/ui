// Runs the Playwright tests of the current folder (tests/parity or tests/a11y) in Playwright's Docker image, with its
// fonts and browsers: screenshots are the same on every computer, and no browser needs installation. Arguments go to
// `playwright test`. Build what they test first: see the scripts in the root package.json.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const tests = process.cwd();
const { version } = createRequire(resolve(tests, 'package.json'))('@playwright/test/package.json');

const { status, error } = spawnSync(
  'docker',
  [
    ...['run', '--rm', '--init', '--ipc=host'],
    // The files it writes belong to you, not to root.
    ...(process.getuid ? ['--user', `${process.getuid()}:${process.getgid()}`] : []),
    ...['--env', 'HOME=/tmp', '--env', 'CI'],
    ...['--volume', `${root}:${root}`, '--workdir', tests],
    `mcr.microsoft.com/playwright:v${version}-noble`,
    ...['node', 'node_modules/@playwright/test/cli.js', 'test', ...process.argv.slice(2)],
  ],
  { stdio: 'inherit' },
);
if (error) throw error;
process.exit(status ?? 1);
