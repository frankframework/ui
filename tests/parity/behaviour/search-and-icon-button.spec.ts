import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: search and icon button`, () => {
    test('typing shows the clear button; it clears and keeps focus', async ({ page }) => {
      await open(page, url);
      const search = page.locator('#search input').first();
      await expect(page.locator('#search').getByRole('button', { name: 'Clear search' })).toHaveCount(1);
      await search.fill('frank');
      await expect(page.locator('#search').getByRole('button', { name: 'Clear search' })).toHaveCount(2);
      await page.locator('#search').getByRole('button', { name: 'Clear search' }).first().click();
      await expect(search).toHaveValue('');
      await expect(search).toBeFocused();
    });

    test('Escape clears the search', async ({ page }) => {
      await open(page, url);
      const search = page.locator('#search input').nth(1);
      await expect(search).toHaveValue('frank');
      await search.focus();
      await page.keyboard.press('Escape');
      await expect(search).toHaveValue('');
      await expect(search).toHaveAccessibleName('Search');
    });

    test('icon buttons have a name', async ({ page }) => {
      await open(page, url);
      await expect(page.locator('#icon-buttons').getByRole('button', { name: 'Settings' })).toHaveCount(12);
    });
  });
}
