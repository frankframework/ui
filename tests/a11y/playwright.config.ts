import { defineConfig, devices } from '@playwright/test';

const ci = !!process.env['CI'];

/**
 * Accessibility tests: every story of the built showcase (pnpm build:storybook), in both frameworks and
 * both themes, checked with axe against WCAG 2.1 AA.
 */
export default defineConfig({
  testDir: '.',
  fullyParallel: true,
  forbidOnly: ci,
  reporter: ci ? [['list'], ['github']] : [['list']],
  use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:6200' },
  webServer: { command: 'node serve.mjs', url: 'http://localhost:6200/index.json', reuseExistingServer: !ci },
});
