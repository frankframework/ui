import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: progress and display`, () => {
    test('a progress bar has its value; without one it runs, and stands still with reduced motion', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await open(page, url);
      const bar = (name: string) => page.getByRole('progressbar', { name });
      await expect(bar('Uploading configuration')).toHaveAttribute('aria-valuenow', '45');
      await expect(bar('Uploading configuration')).toHaveAttribute('aria-valuetext', '45%');
      await expect(bar('Checking files')).toHaveAttribute('aria-valuetext', 'Done, 8 files');
      const unknown = bar('Deploying to Test');
      await expect(unknown).not.toHaveAttribute('aria-valuenow');
      const animation = () => unknown.locator('div').evaluate((element) => getComputedStyle(element).animationName);
      expect(await animation()).toBe('indeterminate');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      expect(await animation()).toBe('none');
    });

    test('an avatar is an image with the name; a picture that does not load becomes initials', async ({ page }) => {
      await open(page, url);
      await expect(page.getByRole('img', { name: 'Frank de Vries' }).first()).toHaveText('FV');
      await expect(page.getByRole('img', { name: 'With a picture' }).locator('img')).toBeVisible();
      await expect(page.getByRole('img', { name: 'Broken picture' })).toHaveText('BP');
    });

    test('a count badge shows at most its maximum, and says what it counts', async ({ page }) => {
      await open(page, url);
      const badge = page.locator('#display').getByText('128 errors').locator('..');
      await expect(badge.locator('[aria-hidden]')).toHaveText('99+');
    });

    test('a class on a skeleton replaces the size of its shape', async ({ page }) => {
      await open(page, url);
      const width = await page
        .locator('#display [aria-busy] .w-40')
        .first()
        .evaluate((element) => element.clientWidth);
      expect(width).toBe(160);
      await expect(page.locator('#display [aria-busy] .w-40').first()).not.toHaveClass(/w-full/);
    });
  });
}
