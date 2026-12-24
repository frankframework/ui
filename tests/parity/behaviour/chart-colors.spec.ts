import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test(`${name}: the chart colours follow the theme`, async ({ page }) => {
    await open(page, url);
    const first = page.locator('#chart-colors span').first();
    const line = page.locator('#chart-colors path').first();
    await expect(first).toHaveCSS('background-color', 'rgb(79, 70, 229)');
    await expect(line).toHaveCSS('stroke', 'rgb(79, 70, 229)');
    await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
    await expect(first).toHaveCSS('background-color', 'rgb(99, 102, 241)');
    // As plain values, what readChartColors gives a canvas.
    const value = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--ff-color-chart-1').trim(),
    );
    expect(value).toBe('#6366f1');
  });
}
