import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: pane layout`, () => {
    test('a pane resizes and collapses from its separator, and opens again from its strip', async ({ page }) => {
      // Catches a render loop (React logs "Maximum update depth exceeded") that leaves the page looking fine.
      const errors: string[] = [];
      page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
      await open(page, url);
      const view = page.locator('#pane-layouts');
      const separator = view.getByRole('separator', { name: 'Adapters' });
      await expect(separator).toHaveAttribute('aria-valuenow', '200');
      await separator.focus();
      for (const [key, value] of [
        ['ArrowRight', '216'],
        ['ArrowLeft', '200'],
        ['ArrowUp', '200'],
        ['Home', '160'],
        ['End', '320'],
      ]) {
        await page.keyboard.press(key);
        await expect(separator).toHaveAttribute('aria-valuenow', value);
      }
      const panel = view.getByRole('region', { name: 'Adapters' });
      await expect(panel).toBeVisible();
      // Enter collapses: focus goes to the strip, in the spot the collapse button was.
      await page.keyboard.press('Enter');
      await expect(panel).toBeHidden();
      await expect(separator).toHaveCount(0);
      const strip = view.getByRole('button', { name: 'Show Adapters' });
      await expect(strip).toBeFocused();
      await expect(strip).toHaveAttribute('aria-expanded', 'false');
      // Enter on the strip opens it at the width it had; focus goes to the collapse button.
      await page.keyboard.press('Enter');
      await expect(panel).toBeVisible();
      await expect(view.getByRole('button', { name: 'Hide Adapters' })).toBeFocused();
      await expect(separator).toHaveAttribute('aria-valuenow', '320');
      expect(Math.round((await panel.boundingBox())!.width)).toBe(320);
      expect(errors.filter((text) => text.includes('Maximum update depth'))).toEqual([]);
    });

    test('dragging snaps a pane closed past half its minimum, and dragging the strip opens it', async ({ page }) => {
      await open(page, url);
      const view = page.locator('#pane-layouts');
      await view.scrollIntoViewIfNeeded();
      const layout = (await view.locator('> *').boundingBox())!;
      const separator = view.getByRole('separator', { name: 'Adapters' });
      const box = (await separator.boundingBox())!;
      const y = box.y + 100;
      await page.mouse.move(box.x + 0.5, y);
      await page.mouse.down();
      await page.mouse.move(layout.x + 120, y, { steps: 4 });
      await expect(separator).toHaveAttribute('aria-valuenow', '160');
      await expect(separator).toHaveAttribute('data-dragging', 'true');
      await page.mouse.move(layout.x + 40, y, { steps: 4 });
      await page.mouse.up();
      const strip = view.getByRole('button', { name: 'Show Adapters' });
      await expect(strip).toBeVisible();
      await expect(view.getByRole('region', { name: 'Adapters' })).toBeHidden();

      const stripBox = (await strip.boundingBox())!;
      await page.mouse.move(stripBox.x + stripBox.width / 2, y);
      await page.mouse.down();
      await page.mouse.move(layout.x + 250, y, { steps: 6 });
      // Open mid-drag: the separator that replaced the strip lights up as the drag goes on.
      await expect(view.getByRole('separator', { name: 'Adapters' })).toHaveAttribute('data-dragging', 'true');
      await page.mouse.up();
      await expect(view.getByRole('separator', { name: 'Adapters' })).not.toHaveAttribute('data-dragging', 'true');
      await expect(view.getByRole('separator', { name: 'Adapters' })).toHaveAttribute('aria-valuenow', '250');
      await expect(strip).toHaveCount(0);
    });

    test('a closed pane opens from its strip or a pane toggle, and closes from its header', async ({ page }) => {
      await open(page, url);
      const view = page.locator('#pane-layouts');
      const panel = view.getByRole('region', { name: 'Properties' });
      // In page order: the toggle in the main area's toolbar, then the strip at the right edge.
      const toggle = view.getByRole('button', { name: /^(Show|Hide) Properties$/ }).first();
      const strip = view.locator('[data-side="end"]').getByRole('button', { name: 'Show Properties' });
      await expect(panel).toBeHidden();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await strip.click();
      await expect(panel).toBeVisible();
      await expect(view.getByRole('separator', { name: 'Properties' })).toHaveAttribute('aria-valuenow', '200');
      await expect(toggle).toHaveAccessibleName('Hide Properties');
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await view.locator('[data-side="end"]').getByRole('button', { name: 'Hide Properties' }).click();
      await expect(panel).toBeHidden();
      await toggle.click();
      await expect(panel).toBeVisible();
      await expect(strip).toHaveCount(0);
    });
  });
}
