import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: form field`, () => {
    test('clicking the label focuses the control', async ({ page }) => {
      await open(page, url);
      await page.locator('#fields label').first().click();
      await expect(page.locator('#fields input').first()).toBeFocused();
    });

    test('screen readers get the label, help text, error and required state', async ({ page }) => {
      await open(page, url);
      const name = page.locator('#fields input').first();
      await expect(name).toHaveAccessibleName('Name');
      await expect(name).toHaveAccessibleDescription('Lowercase letters, numbers and dashes.');
      await expect(name).toHaveAttribute('aria-required', 'true');
      await expect(name).not.toHaveAttribute('aria-invalid');

      const invalid = page.locator('#fields input').nth(1);
      await expect(invalid).toHaveAttribute('aria-invalid', 'true');
      await expect(invalid).toHaveAccessibleDescription('Use only lowercase letters, numbers and dashes.');
    });

    test('textareas keep their initial text', async ({ page }) => {
      await open(page, url);
      await expect(page.locator('#fields textarea').nth(1)).toHaveValue('abc');
      await expect(page.locator('#fields textarea').nth(2)).toHaveValue('Read-only note');
    });

    test('a disabled control mutes its label', async ({ page }) => {
      await open(page, url);
      const labels = page.locator('#fields label');
      const enabled = await labels.first().evaluate((label) => getComputedStyle(label).color);
      const disabled = await labels.nth(2).evaluate((label) => getComputedStyle(label).color);
      await expect(page.locator('#fields input').nth(2)).toBeDisabled();
      expect(disabled).not.toBe(enabled);
    });
  });
}
