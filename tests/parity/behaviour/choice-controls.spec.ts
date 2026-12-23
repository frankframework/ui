import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: choice controls`, () => {
    test('clicking a label toggles its checkbox, Space toggles it back', async ({ page }) => {
      await open(page, url);
      const checkbox = page.getByRole('checkbox', { name: 'Unchecked' });
      await page.getByText('Unchecked', { exact: true }).click();
      await expect(checkbox).toBeChecked();
      await page.keyboard.press('Space');
      await expect(checkbox).not.toBeChecked();
    });

    test('indeterminate and disabled checkboxes', async ({ page }) => {
      await open(page, url);
      await expect(page.getByRole('checkbox', { name: 'Indeterminate' })).toHaveJSProperty('indeterminate', true);
      await expect(page.getByRole('checkbox', { name: 'Disabled checked' })).toBeDisabled();
      await expect(page.getByRole('checkbox', { name: 'Disabled checked' })).toBeChecked();
    });

    test('a toggle is a switch', async ({ page }) => {
      await open(page, url);
      const toggle = page.getByRole('switch', { name: 'Notifications' });
      await expect(toggle).not.toBeChecked();
      await page.getByText('Notifications', { exact: true }).click();
      await expect(toggle).toBeChecked();
    });

    test('arrow keys move the selection in a radio group, skipping disabled radios', async ({ page }) => {
      await open(page, url);
      const group = page.getByRole('radiogroup', { name: 'Environment' }).first();
      await group.getByRole('radio', { name: 'Test' }).focus();
      await page.keyboard.press('ArrowDown');
      await expect(group.getByRole('radio', { name: 'Acceptance' })).toBeChecked();
      await expect(group.getByRole('radio', { name: 'Acceptance' })).toBeFocused();
      await expect(group.getByRole('radio', { name: 'Test' })).not.toBeChecked();

      const disabled = page.getByRole('radiogroup', { name: 'Environment' }).nth(1);
      await expect(disabled.getByRole('radio', { name: 'Test' })).toBeDisabled();
    });

    test('a segmented control is a radio group', async ({ page }) => {
      await open(page, url);
      const period = page.getByRole('radiogroup', { name: 'Period' });
      await expect(period.getByRole('radio', { name: 'Day' })).toBeChecked();
      await period.getByText('Week').click();
      await expect(period.getByRole('radio', { name: 'Week' })).toBeChecked();
      await page.keyboard.press('ArrowRight');
      await expect(period.getByRole('radio', { name: 'Month' })).toBeChecked();
    });
  });
}
