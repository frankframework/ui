import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: reorder list`, () => {
    test('the keyboard picks up, moves, drops and cancels; a pointer drags by the handle; all announced', async ({
      page,
    }) => {
      await open(page, url);
      const list = page.getByRole('list', { name: 'Pipeline' });
      const order = async () => (await list.locator('li').allTextContents()).map((text) => text.trim());
      const handle = (name: string) => list.getByRole('button', { name: `Reorder ${name}` });
      const spoken = page.locator('[data-ff-announcer=assertive]');

      await handle('Transform to XML').focus();
      await page.keyboard.press(' ');
      await expect(handle('Transform to XML')).toHaveAttribute('aria-pressed', 'true');
      await expect(spoken).toContainText('Picked up Transform to XML. Position 2 of 4.');
      await page.keyboard.press('ArrowDown');
      await expect(handle('Transform to XML')).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(handle('Transform to XML')).toHaveAttribute('aria-pressed', 'false');
      await expect(handle('Transform to XML')).toBeFocused();
      await expect(spoken).toContainText('Dropped Transform to XML at position 4 of 4.');
      expect(await order()).toEqual(['Validate input', 'Enrich customer', 'Send to queue', 'Transform to XML']);

      await page.keyboard.press(' ');
      await page.keyboard.press('Home');
      await expect.poll(order).toEqual(['Transform to XML', 'Validate input', 'Enrich customer', 'Send to queue']);
      await page.keyboard.press('Escape');
      await expect(spoken).toContainText('Cancelled. Transform to XML is back at position 4 of 4.');
      expect(await order()).toEqual(['Validate input', 'Enrich customer', 'Send to queue', 'Transform to XML']);
      await expect(handle('Transform to XML')).toBeFocused();

      await list.scrollIntoViewIfNeeded();
      const from = (await handle('Send to queue').boundingBox())!;
      const top = (await list.locator('li').first().boundingBox())!;
      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
      await page.mouse.down();
      await page.mouse.move(from.x + from.width / 2, top.y + 5, { steps: 8 });
      await expect(list.locator('li[data-grabbed]')).toHaveCount(1);
      await page.mouse.up();
      await expect(list.locator('li[data-grabbed]')).toHaveCount(0);
      await expect.poll(order).toEqual(['Send to queue', 'Validate input', 'Enrich customer', 'Transform to XML']);
    });
  });
}
