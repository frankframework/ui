import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: input group and password`, () => {
    test('a click on the unit focuses the input; a click on a button inside does not', async ({ page }) => {
      await open(page, url);
      const section = page.locator('#input-groups');
      await section.getByText('/api', { exact: true }).click();
      await expect(section.getByRole('textbox', { name: 'Address' })).toBeFocused();
      await section.getByRole('button', { name: 'Clear branch' }).click();
      await expect(section.getByRole('textbox', { name: 'Branch' })).not.toBeFocused();
    });

    test('the form field labels the input and describes its error', async ({ page }) => {
      await open(page, url);
      const input = page.getByRole('textbox', { name: 'Timeout in ms' });
      await expect(input).toHaveAttribute('aria-invalid', 'true');
      await expect(input).toHaveAccessibleDescription('Use a number.');
      const box = input.locator('..');
      const border = () => box.evaluate((element) => getComputedStyle(element).borderTopColor);
      const error = await border();
      await input.focus();
      // Focus beats error, as in the text input.
      expect(await border()).not.toBe(error);
    });

    test('the password shows while the button is pressed in, and keeps its text', async ({ page }) => {
      await open(page, url);
      const password = page.locator('#input-groups').getByLabel('Password', { exact: true });
      await expect(password).toHaveAttribute('type', 'password');
      await password.focus();
      await page.keyboard.press('End');
      await page.keyboard.type('!');
      await page.keyboard.press('Tab');
      const toggle = password.locator('..').getByRole('button', { name: 'Show password' });
      await expect(toggle).toBeFocused();
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
      await page.keyboard.press('Space');
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      await expect(password).toHaveAttribute('type', 'text');
      await expect(password).toHaveValue('correct horse!');
      await page.keyboard.press('Space');
      await expect(password).toHaveAttribute('type', 'password');
    });

    test('a disabled password cannot be shown', async ({ page }) => {
      await open(page, url);
      const old = page.locator('#input-groups').getByLabel('Old password');
      await expect(old).toBeDisabled();
      await expect(old.locator('..').getByRole('button')).toBeDisabled();
    });
  });
}
