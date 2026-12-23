import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: tag group`, () => {
    test('selectable: one Tab stop, arrows wrap and skip disabled tags, Space, Enter and a click select', async ({
      page,
    }) => {
      await open(page, url);
      const grid = page.getByRole('grid', { name: 'Status' });
      const tag = (name: string) => grid.getByRole('row', { name });
      await expect(grid).toHaveAttribute('aria-multiselectable', 'true');
      await expect(tag('Healthy')).toHaveAttribute('aria-selected', 'true');
      await expect(tag('Nothing deployed')).toHaveAttribute('aria-disabled', 'true');
      await tag('Healthy').focus();
      await page.keyboard.press('ArrowRight');
      await expect(tag('Needs attention')).toBeFocused();
      await page.keyboard.press('End');
      await expect(tag('Failed')).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(tag('Healthy')).toBeFocused();
      await page.keyboard.press('ArrowUp');
      await expect(tag('Failed')).toBeFocused();
      await page.keyboard.press('Space');
      await expect(tag('Failed')).toHaveAttribute('aria-selected', 'true');
      await page.keyboard.press('Enter');
      await expect(tag('Failed')).toHaveAttribute('aria-selected', 'false');
      await tag('Needs attention').click();
      await expect(tag('Needs attention')).toHaveAttribute('aria-selected', 'true');
      // One Tab stop: Tab goes on to the next group, Shift+Tab comes back to the tag used last.
      await page.keyboard.press('Tab');
      await expect(page.getByRole('grid', { name: 'Labels' }).getByRole('row').first()).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(tag('Needs attention')).toBeFocused();
    });

    test('removable: Delete and Backspace remove, focus moves on; the cross is not a Tab stop', async ({ page }) => {
      await open(page, url);
      const grid = page.getByRole('grid', { name: 'Labels' });
      const tag = (name: string) => grid.getByRole('row', { name });
      await expect(tag('api').getByRole('button', { name: 'Remove api' })).toHaveAttribute('tabindex', '-1');
      await tag('orders').focus();
      await page.keyboard.press('Delete');
      await expect(tag('orders')).toHaveCount(0);
      await expect(tag('deprecated')).toBeFocused();
      await page.keyboard.press('End');
      await page.keyboard.press('Backspace');
      await expect(tag('internal')).toHaveCount(0);
      await expect(tag('deprecated')).toBeFocused();
      await tag('api').getByRole('button', { name: 'Remove api' }).click();
      await expect(tag('api')).toHaveCount(0);
      await expect(tag('deprecated')).toBeFocused();
      await page.keyboard.press('Delete');
      const empty = page.getByRole('group', { name: 'Labels' });
      await expect(empty).toHaveText('No labels');
      await expect(empty).toBeFocused();
    });
  });
}
