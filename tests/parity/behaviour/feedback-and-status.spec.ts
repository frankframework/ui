import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: feedback and status`, () => {
    test('a status badge reads as its label; the glyph is decoration', async ({ page }) => {
      await open(page, url);
      await expect(page.locator('#status').getByText('Needs attention').first()).toBeVisible();
      await expect(page.locator('#status [aria-hidden="true"]', { hasText: '▲' }).first()).toBeAttached();
    });

    test('error and warning banners are alerts, info and success are status', async ({ page }) => {
      await open(page, url);
      const banners = page.locator('#banners');
      await expect(banners.getByRole('alert')).toHaveCount(3);
      await expect(banners.getByRole('status')).toHaveCount(2);
      await expect(banners.getByRole('alert').last()).toContainText('Error: Certificate expired');
    });

    test('toasts appear in the notifications region and close', async ({ page }) => {
      await open(page, url);
      const region = page.getByRole('region', { name: 'Notifications' });
      await page.getByRole('button', { name: 'Show a success toast' }).click();
      await page.getByRole('button', { name: 'Show an error toast' }).click();
      await expect(region.getByText('Configuration applied')).toBeVisible();
      await expect(region.getByRole('alert')).toContainText('Deployment failed');
      await region.getByRole('alert').getByRole('button', { name: 'Close' }).click();
      await expect(region.getByRole('alert')).toHaveCount(0);
    });

    test('the action of a toast runs once and closes it', async ({ page }) => {
      await open(page, url);
      const region = page.getByRole('region', { name: 'Notifications' });
      await page.getByRole('button', { name: 'Delete a secret, with undo' }).click();
      await region.getByRole('button', { name: 'Undo' }).click();
      await expect(region.getByText('Secret deleted')).toHaveCount(0);
      await expect(region.getByText('Secret restored')).toHaveCount(1);
    });

    test('a progress meter tells its value and level', async ({ page }) => {
      await open(page, url);
      const meter = page.getByRole('meter', { name: 'Processor (CPU)' });
      await expect(meter).toHaveAttribute('aria-valuenow', '45');
      await expect(meter).toHaveAttribute('aria-valuetext', '45% of 500m, Comfortable');
      await expect(page.getByRole('meter', { name: 'Storage' })).toHaveAttribute(
        'aria-valuetext',
        '10 of 10 GiB, At limit',
      );
    });

    test('a loading button is busy and stays focusable', async ({ page }) => {
      await open(page, url);
      const saving = page.locator('#button-extras').getByRole('button', { name: 'Saving' });
      await expect(saving).toHaveAttribute('aria-busy', 'true');
      await expect(saving).toHaveAttribute('aria-disabled', 'true');
      await saving.focus();
      await expect(saving).toBeFocused();
    });

    test('a spinner is announced as loading', async ({ page }) => {
      await open(page, url);
      await expect(page.locator('#button-extras').getByRole('status').first()).toHaveText('Loading');
    });
  });
}
