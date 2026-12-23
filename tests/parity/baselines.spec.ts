// The approved look of every section. The visual tests prove that React and Angular are equal; these prove that
// neither changed by accident. One framework is enough: the other is pixel for pixel the same.
// After a wanted change: `pnpm test:baselines --update-snapshots`, and look at the new images in the pull request.
import { expect, test } from '@playwright/test';
import { apps, open, sections } from './helpers';

for (const [theme, density] of [
  ['light', 'compact'],
  ['dark', 'comfortable'],
]) {
  test(`${theme} theme, ${density}`, async ({ page }) => {
    test.setTimeout(120_000);
    // Calendars mark today.
    await page.clock.setFixedTime(new Date('2026-12-21T12:00:00'));
    await open(page, `${apps.react}?theme=${theme}&density=${density}`);
    for (const section of ['buttons', 'selects', 'fields', ...sections]) {
      await expect
        .soft(page.locator(`#${section}`))
        .toHaveScreenshot(`${section}-${theme}-${density}.png`, { animations: 'disabled', maxDiffPixels: 5 });
    }
  });
}
