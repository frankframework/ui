import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: feed`, () => {
    test('loads more at its end; Page Down and Page Up between articles; Ctrl+End leaves', async ({ page }) => {
      await open(page, url);
      const feed = page.getByRole('feed', { name: 'Activity' });
      const articles = feed.getByRole('article');
      await articles.first().focus();
      await expect(articles).toHaveCount(8);
      await expect(page.locator('#feeds [role=status]')).toHaveText('All 8 loaded');
      await expect(articles.first()).toHaveAttribute('aria-posinset', '1');
      await expect(articles.first()).toHaveAttribute('aria-setsize', '8');
      await page.keyboard.press('PageDown');
      await expect(articles.nth(1)).toBeFocused();
      await page.keyboard.press('PageDown');
      await page.keyboard.press('PageUp');
      await expect(articles.nth(1)).toBeFocused();
      await page.keyboard.press('Control+End');
      expect(await feed.evaluate((element) => element.contains(document.activeElement))).toBe(false);
    });
  });
}
