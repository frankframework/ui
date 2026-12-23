import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: select in a form field`, () => {
    test('is named by its label and described by the message', async ({ page }) => {
      await open(page, url);
      const trigger = page.locator('#fields [aria-haspopup]').nth(1);
      await expect(trigger).toHaveAccessibleName('Choose an environment Environment');
      await expect(trigger).toHaveAccessibleDescription('Choose an environment.');
    });

    test('clicking the label focuses the select without opening it', async ({ page }) => {
      await open(page, url);
      await page.locator('#fields label', { hasText: 'Environment' }).first().click();
      await expect(page.locator('#fields [aria-haspopup]').first()).toBeFocused();
      await expect(page.getByRole('listbox')).toHaveCount(0);
    });
  });
}
