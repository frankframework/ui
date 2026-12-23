import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: dates`, () => {
    test('calendar keys, limits and choosing; the date picker popover and typed dates; the time field', async ({
      page,
    }) => {
      await open(page, url);
      const section = page.locator('#date-pickers');
      const calendar = section.getByRole('group', { name: 'Release date' });
      const focusedDate = () => page.evaluate(() => (document.activeElement as HTMLElement).dataset['date']);
      await expect(calendar.locator('[aria-selected=true]')).toHaveAttribute('data-date', '2026-12-21');
      await calendar.locator('[tabindex="0"]').focus();
      for (const [key, date] of [
        ['ArrowRight', '2026-12-22'],
        ['ArrowDown', '2026-12-29'],
        ['Home', '2026-12-28'],
        ['End', '2027-01-03'],
        ['PageDown', '2027-02-03'],
        ['Shift+PageUp', '2026-12-03'],
        ['ArrowUp', '2026-12-03'],
      ]) {
        await page.keyboard.press(key);
        expect(await focusedDate()).toBe(date);
      }
      await expect(calendar.locator('[data-date="2026-12-02"]')).toHaveAttribute('aria-disabled', 'true');
      await page.keyboard.press('Enter');
      await expect(calendar.locator('[aria-selected=true]')).toHaveAttribute('data-date', '2026-12-03');
      await calendar.getByRole('button', { name: 'Next month' }).click();
      await expect(calendar.getByRole('button', { name: 'Next month' })).toBeFocused();
      await expect(calendar.locator('[data-date="2027-01-03"]')).toHaveAttribute('tabindex', '0');

      const input = section.getByRole('textbox', { name: 'Start date' });
      const button = section.getByRole('button', { name: 'Choose date' });
      await expect(input).toHaveValue('2026-12-21');
      await button.click();
      const popover = page.getByRole('dialog', { name: 'Choose date' });
      await expect(popover).toBeVisible();
      expect(await focusedDate()).toBe('2026-12-21');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
      await expect(popover).toHaveCount(0);
      await expect(input).toHaveValue('2026-12-22');
      await expect(button).toBeFocused();
      await button.click();
      await expect(popover).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(popover).toHaveCount(0);
      await expect(button).toBeFocused();

      await input.fill('2026-13-01');
      await page.keyboard.press('Enter');
      await expect(input).toHaveAttribute('aria-invalid', 'true');
      await input.fill('2026-12-01');
      await page.keyboard.press('Enter');
      await expect(input).toHaveAttribute('aria-invalid', 'true');
      await input.fill('2027-01-05');
      await page.keyboard.press('Enter');
      await expect(input).not.toHaveAttribute('aria-invalid', 'true');
      await expect(input).toHaveValue('2027-01-05');

      const time = section.getByLabel('Maintenance at');
      await expect(time).toHaveAttribute('type', 'time');
      await expect(time).toHaveValue('02:30');
    });
  });
}
