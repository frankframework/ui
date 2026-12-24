import { defineConfig, devices } from '@playwright/test';
import { apps } from './helpers';

const ci = !!process.env['CI'];
const viewport = { width: 1000, height: 1200 };
const behaviour = ['behaviour/*.spec.ts', 'composition.spec.ts'];

/** Serves a built playground: the same files on every run, also next to a dev server you have open. */
const serve = (dist: string, url: string) => ({
  command: `node serve.mjs ${dist} ${new URL(url).port}`,
  url,
  reuseExistingServer: !ci,
});

/**
 * Parity tests: render the same playground page in Angular and React and compare the screenshots pixel by pixel
 * (visual.spec.ts), and test the behaviour of every component in both (behaviour/, composition.spec.ts).
 *
 * Projects: `chromium` is the normal run; `firefox` and `webkit` repeat the behaviour tests (nightly in CI);
 * `baselines` compares with the approved screenshots, only in Playwright's Docker image (scripts/playwright-docker.mjs).
 */
export default defineConfig({
  testDir: '.',
  fullyParallel: true,
  forbidOnly: ci,
  // Only in CI, where a shared machine can be slow; a test that needs it is reported as flaky.
  retries: ci ? 1 : 0,
  reporter: ci ? [['list'], ['html', { open: 'never' }], ['github']] : [['list'], ['html', { open: 'never' }]],
  snapshotPathTemplate: '{testDir}/baselines/{arg}{ext}',
  use: { viewport },
  projects: [
    { name: 'chromium', testIgnore: 'baselines.spec.ts', use: { ...devices['Desktop Chrome'], viewport } },
    { name: 'firefox', testMatch: behaviour, use: { ...devices['Desktop Firefox'], viewport } },
    {
      name: 'webkit',
      testMatch: behaviour,
      // Without a graphics card WebKit draws almost no frames while the skeletons and spinners move, and what waits for a
      // frame (focus, scrolling) comes too late for the tests.
      use: { ...devices['Desktop Safari'], viewport, contextOptions: { reducedMotion: 'reduce' } },
    },
    { name: 'baselines', testMatch: 'baselines.spec.ts', use: { ...devices['Desktop Chrome'], viewport } },
  ],
  webServer: [
    serve('../../apps/playground-react/dist', apps.react),
    serve('../../apps/playground-angular/dist/browser', apps.angular),
  ],
});
