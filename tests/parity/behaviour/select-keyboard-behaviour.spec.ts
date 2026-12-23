import { expect, test } from '@playwright/test';
import { apps, open, selectTrigger } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: select keyboard behaviour`, () => {
    test('opens with Enter, moves with arrows, selects with Enter, closes with Escape', async ({ page }) => {
      await open(page, url);
      const trigger = selectTrigger(page, 'select-placeholder');
      await trigger.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('listbox')).toBeVisible();

      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('listbox')).toBeHidden();
      await expect(trigger).toContainText('Last hour');
      await expect(trigger).toBeFocused();

      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('listbox')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('listbox')).toBeHidden();
      await expect(trigger).toBeFocused();
    });

    test('skips disabled options', async ({ page }) => {
      await open(page, url);
      const trigger = selectTrigger(page, 'select-placeholder');
      await trigger.focus();
      await page.keyboard.press('Enter');
      await page.keyboard.press('End');
      await page.keyboard.press('Enter');
      await expect(trigger).not.toContainText('Last 7 days');
    });

    test('disabled select cannot be opened', async ({ page }) => {
      await open(page, url);
      await selectTrigger(page, 'select-disabled').click({ force: true });
      await expect(page.getByRole('listbox')).toBeHidden();
    });
  });
}
