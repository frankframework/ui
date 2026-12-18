import { defineConfig, devices } from '@playwright/test';

/**
 * Parity tests: render the same playground page in Angular and React and compare
 * the screenshots pixel by pixel. Both playgrounds are started automatically.
 */
export default defineConfig({
  testDir: '.',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { ...devices['Desktop Chrome'], viewport: { width: 1000, height: 900 } },
  webServer: [
    { command: 'pnpm --filter playground-react dev', url: 'http://localhost:5174', reuseExistingServer: true, timeout: 120_000 },
    { command: 'pnpm --filter playground-angular start', url: 'http://localhost:4300', reuseExistingServer: true, timeout: 180_000 },
  ],
});
