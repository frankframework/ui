// Runs the parity tests in Playwright's Docker image, with its fonts and browsers: screenshots are the same on
// every computer, and Firefox and WebKit need no installation. Arguments go to `playwright test`.
// Run `pnpm build && pnpm build:apps` first.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const parity = resolve(root, 'tests/parity');
const { version } = createRequire(resolve(parity, 'package.json'))('@playwright/test/package.json');

const { status, error } = spawnSync(
  'docker',
  [
    ...['run', '--rm', '--init', '--ipc=host'],
    // The files it writes belong to you, not to root.
    ...(process.getuid ? ['--user', `${process.getuid()}:${process.getgid()}`] : []),
    ...['--env', 'HOME=/tmp', '--env', 'CI'],
    ...['--volume', `${root}:${root}`, '--workdir', parity],
    `mcr.microsoft.com/playwright:v${version}-noble`,
    ...['node', 'node_modules/@playwright/test/cli.js', 'test', ...process.argv.slice(2)],
  ],
  { stdio: 'inherit' },
);
if (error) throw error;
process.exit(status ?? 1);
