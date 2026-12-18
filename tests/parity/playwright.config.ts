import { defineConfig, devices } from '@playwright/test';

const ci = !!process.env['CI'];

/**
 * Parity tests: render the same playground page in Angular and React and compare
 * the screenshots pixel by pixel. Both playgrounds are started automatically;
 * locally, playgrounds you already run (pnpm dev:react / dev:angular) are reused.
 */
export default defineConfig({
  testDir: '.',
  fullyParallel: true,
  forbidOnly: ci,
  reporter: ci ? [['list'], ['html', { open: 'never' }], ['github']] : [['list'], ['html', { open: 'never' }]],
  use: { ...devices['Desktop Chrome'], viewport: { width: 1000, height: 1200 } },
  webServer: [
    {
      command: 'pnpm --filter playground-react dev',
      url: 'http://localhost:5174',
      reuseExistingServer: !ci,
      timeout: 120_000,
    },
    {
      command: 'pnpm --filter playground-angular dev',
      url: 'http://localhost:4300',
      reuseExistingServer: !ci,
      timeout: 180_000,
    },
  ],
});
