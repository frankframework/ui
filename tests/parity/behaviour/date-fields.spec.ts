import { expect, test, type Page } from '@playwright/test';
import { apps, open } from '../helpers';

const field = (page: Page, name: string) => page.locator('#date-fields').getByLabel(name, { exact: true });
const group = (page: Page, name: string) => page.locator('#date-fields').getByRole('group', { name, exact: true });

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: date and time, and date range`, () => {
    test('date and time: one value, null while half filled; it says so when both fields are left', async ({ page }) => {
      await open(page, url);
      const box = group(page, 'Maintenance');
      const date = field(page, 'Maintenance, date');
      const time = field(page, 'Maintenance, time');
      await expect(date).toHaveValue('2026-12-21');
      await expect(time).toHaveValue('02:30');

      await date.fill('');
      // To the time field, still in the group: not a mistake yet.
      await time.focus();
      await expect(page.getByText('Now: none').first()).toBeVisible();
      await expect(page.getByText('Fill in both the date and the time.')).toHaveCount(0);
      await field(page, 'Period, end').focus();
      await expect(box.getByText('Fill in both the date and the time.')).toBeVisible();
      await expect(time).toHaveAttribute('aria-invalid', 'true');
      await expect(time).toHaveValue('02:30');
      await expect(date).toHaveAccessibleDescription(/Fill in both the date and the time\.$/);

      // Too early on the first day: the two together are checked.
      await date.fill('2026-12-03');
      await date.press('Enter');
      await field(page, 'Period, end').focus();
      await expect(box.getByText('Choose 2026-12-03 09:00 or later.')).toBeVisible();
      await time.fill('09:00');
      await expect(page.getByText('Now: 2026-12-03T09:00')).toBeVisible();
      await expect(box.getByText('or later')).toHaveCount(0);
    });

    test('date and time: a date that is none is explained by the date field, once', async ({ page }) => {
      await open(page, url);
      await field(page, 'Maintenance, date').fill('someday');
      await field(page, 'Period, end').focus();
      const box = group(page, 'Maintenance');
      await expect(box.getByText('Not a date.')).toBeVisible();
      await expect(box.getByText('Fill in both')).toHaveCount(0);
    });

    test('date and time: opening the calendar does not count as leaving', async ({ page }) => {
      await open(page, url);
      const box = group(page, 'Maintenance');
      await field(page, 'Maintenance, time').fill('');
      await box.getByRole('button', { name: 'Choose date' }).click();
      await expect(page.getByRole('dialog', { name: 'Choose date' })).toBeVisible();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(field(page, 'Maintenance, date')).toHaveValue('2026-12-22');
      await expect(box.getByText('Fill in both')).toHaveCount(0);
    });

    test('range: the end cannot be before the start, and a start after the end empties it', async ({ page }) => {
      await open(page, url);
      const start = field(page, 'Period, start');
      const end = field(page, 'Period, end');
      await end.fill('2026-12-05');
      await end.press('Enter');
      await expect(page.getByText('Choose 2026-12-07 or later.', { exact: true })).toBeVisible();
      await expect(page.getByText('Now: 2026-12-07 to none')).toBeVisible();
      await end.fill('2026-12-18');
      await end.press('Enter');
      await expect(page.getByText('Now: 2026-12-07 to 2026-12-18')).toBeVisible();
      await start.fill('2026-12-20');
      await start.press('Enter');
      await expect(page.getByText('Now: 2026-12-20 to none')).toBeVisible();
      await expect(end).toHaveValue('');
      await expect(page.getByText('The end was before the new start.')).toBeAttached();
    });

    test('range: the calendar shows the days in between, and the days before the start are off', async ({ page }) => {
      await open(page, url);
      await group(page, 'Period').getByRole('button', { name: 'Choose date' }).last().click();
      const dialog = page.getByRole('dialog', { name: 'Choose date' });
      await expect(dialog.locator('[data-in-range]')).toHaveCount(10);
      await expect(dialog.locator('[data-date="2026-12-18"]')).toBeFocused();
      await expect(dialog.locator('[data-date="2026-12-06"]')).toHaveAttribute('aria-disabled', 'true');
      await dialog.locator('[data-date="2026-12-10"]').click();
      await expect(page.getByText('Now: 2026-12-07 to 2026-12-10')).toBeVisible();
    });

    test('the label focuses the first field; the error and required reach both', async ({ page }) => {
      await open(page, url);
      await page.locator('#date-fields').getByText('Deployed at', { exact: true }).first().click();
      const date = field(page, 'Deployed at, date');
      await expect(date).toBeFocused();
      for (const part of [date, field(page, 'Deployed at, time')]) {
        await expect(part).toHaveAttribute('aria-required', 'true');
        await expect(part).toHaveAccessibleDescription('Choose when it was deployed.');
      }
      await expect(field(page, 'Archived period, start')).toBeDisabled();
    });
  });
}
