import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: split view`, () => {
    test('the separator resizes with arrows, Home, End and Enter, and by dragging', async ({ page }) => {
      await open(page, url);
      const view = page.locator('#split-views');
      const separator = view.getByRole('separator', { name: 'Adapters' });
      await expect(separator).toHaveAttribute('aria-orientation', 'vertical');
      const start = view.locator('[id$=start]');
      await expect(separator).toHaveAttribute('aria-controls', (await start.getAttribute('id'))!);
      await separator.focus();
      for (const [key, value] of [
        ['ArrowRight', '35'],
        ['ArrowLeft', '30'],
        ['ArrowUp', '30'],
        ['Home', '10'],
        ['End', '90'],
        ['Enter', '10'],
        ['Enter', '90'],
      ]) {
        await page.keyboard.press(key);
        await expect(separator).toHaveAttribute('aria-valuenow', value);
      }
      const box = (await separator.boundingBox())!;
      const root = (await view.locator('> *').boundingBox())!;
      await page.mouse.move(box.x + 0.5, box.y + 40);
      await page.mouse.down();
      await page.mouse.move(root.x + root.width / 2, box.y + 40, { steps: 4 });
      await expect(separator).toHaveAttribute('data-dragging', 'true');
      await page.mouse.up();
      await expect(separator).toHaveAttribute('aria-valuenow', '50');
      await expect(separator).not.toHaveAttribute('data-dragging', 'true');
      expect(Math.round((await start.boundingBox())!.width)).toBe(Math.round(root.width / 2));
    });
  });
}
