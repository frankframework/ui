import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: command palette`, () => {
    test('Ctrl+K opens it; typing filters, arrows wrap past disabled commands, Enter runs, Escape closes', async ({
      page,
    }) => {
      await open(page, url);
      const button = page.locator('#overlays').getByRole('button', { name: 'Command palette' });
      await button.focus();
      await page.keyboard.press('Control+k');
      const palette = page.getByRole('dialog', { name: 'Command palette' });
      const input = palette.getByRole('combobox', { name: 'Command' });
      await expect(input).toBeFocused();
      const active = () =>
        input.evaluate((element) => {
          const id = element.getAttribute('aria-activedescendant');
          return (id && document.getElementById(id)?.firstChild?.textContent?.trim()) ?? null;
        });
      await expect.poll(active).toBe('Go to adapters');
      await expect(palette.getByRole('group', { name: 'Actions' }).getByRole('option')).toHaveCount(3);
      for (const [key, label] of [
        ['ArrowUp', 'Preferences'],
        ['ArrowDown', 'Go to adapters'],
        ['ArrowDown', 'Go to configurations'],
      ]) {
        await page.keyboard.press(key);
        await expect.poll(active).toBe(label);
      }
      await page.keyboard.type('settings');
      await expect(palette.getByRole('option')).toHaveText(['Preferences']);
      await expect.poll(active).toBe('Preferences');
      await input.fill('zzz');
      await expect(palette.getByRole('status')).toHaveText('No commands found');
      await input.fill('log');
      await expect(palette.getByRole('option', { name: 'Export logs' })).toHaveAttribute('aria-disabled', 'true');
      await page.keyboard.press('Enter');
      await expect(palette).toHaveCount(0);
      await expect(page.getByText('Go to logs').first()).toBeVisible();
      await expect(button).toBeFocused();

      await page.keyboard.press('Control+k');
      await expect(input).toHaveValue('');
      await page.keyboard.press('Escape');
      await expect(palette).toHaveCount(0);
      await expect(button).toBeFocused();
      await button.click();
      await palette.getByRole('option', { name: 'Preferences' }).click();
      await expect(palette).toHaveCount(0);
    });
  });
}
