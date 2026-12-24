import { expect, test } from '@playwright/test';
import { apps, drawn, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: drawer`, () => {
    test('stands at the end of the window, full height; the backdrop closes it and focus returns', async ({ page }) => {
      await open(page, url);
      const opener = page.getByRole('button', { name: 'Message details' });
      await opener.click();
      const drawer = page.getByRole('dialog', { name: 'Message 4f2a' });
      await expect(drawer).toBeFocused();
      const window = page.viewportSize()!;
      const box = (await drawer.boundingBox())!;
      expect([box.y, box.height, box.x + box.width]).toEqual([0, window.height, window.width]);
      // No buttons, so no empty footer.
      expect(await drawer.evaluate((element) => getComputedStyle(element.lastElementChild!).paddingBottom)).not.toBe(
        '16px',
      );
      await page.mouse.click(5, 5);
      await expect(drawer).toHaveCount(0);
      await expect(opener).toBeFocused();
    });

    test('at the start side; a backdrop click does not close one that is not dismissable, Escape does', async ({
      page,
    }) => {
      await open(page, url);
      await page.getByRole('button', { name: 'Adapter settings' }).click();
      const drawer = page.getByRole('dialog', { name: 'Adapter settings' });
      await expect(drawer).toHaveAccessibleDescription('They apply after a restart.');
      const box = (await drawer.boundingBox())!;
      expect([box.x, box.y, box.height]).toEqual([0, 0, page.viewportSize()!.height]);
      await page.mouse.click(page.viewportSize()!.width - 5, 5);
      await drawn(page);
      await expect(drawer).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(drawer).toHaveCount(0);
    });

    test('a window narrower than the drawer does not cut it off', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 600 });
      await open(page, url);
      await page.getByRole('button', { name: 'Adapter settings' }).click();
      const box = (await page.getByRole('dialog').boundingBox())!;
      expect([box.x, box.width]).toEqual([0, 320]);
    });
  });
}
