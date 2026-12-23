import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: layout`, () => {
    test('page sections are titled parts of the page; a vertical divider says so', async ({ page }) => {
      await open(page, url);
      const layout = page.locator('#layout');
      await expect(layout.getByRole('heading', { level: 2, name: 'Environments' })).toBeVisible();
      await expect(layout.getByRole('button', { name: 'Add environment' })).toBeVisible();
      await expect(layout.getByRole('separator')).toHaveCount(2);
      await expect(layout.locator('hr[aria-orientation=vertical]')).toHaveCount(1);
      // Stretched to the row's height (Tailwind's reset gives an <hr> no height).
      expect((await layout.locator('hr[aria-orientation=vertical]').boundingBox())!.height).toBeGreaterThan(20);
    });

    test('a title is not also the browser tooltip of the whole element', async ({ page }) => {
      await open(page, url);
      for (const id of ['cards', 'page-headers', 'layout', 'banners', 'toasts', 'empty']) {
        await expect(page.locator(`#${id} [title]`)).toHaveCount(0);
      }
    });
  });
}
