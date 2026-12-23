import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: announcer`, () => {
    test('announces in a polite live region, also the same message twice', async ({ page }) => {
      await open(page, url);
      const live = page.locator('[data-ff-announcer="polite"]');
      await page.getByRole('button', { name: 'Announce, without a toast' }).click();
      await expect(live).toHaveAttribute('aria-live', 'polite');
      await expect(live).toHaveText('Draft saved');
      await page.getByRole('button', { name: 'Announce, without a toast' }).click();
      await expect(live.locator('div')).toHaveCount(2);
      expect((await live.boundingBox())!.width).toBeLessThanOrEqual(1);
    });
  });
}
