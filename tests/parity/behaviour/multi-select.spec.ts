import { expect, test, type Page } from '@playwright/test';
import { apps, drawn, open } from '../helpers';

const trigger = (page: Page, field: string) =>
  page.locator('#multi-selects').locator('[aria-haspopup=listbox]').and(page.getByLabel(field));

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: multi-select`, () => {
    test('a click chooses and takes back, the list stays open, the field shows the labels in order', async ({
      page,
    }) => {
      await open(page, url);
      const events = trigger(page, 'Events');
      await expect(events).toHaveText('Error, Timeout');
      await events.click();
      const list = page.getByRole('listbox');
      await expect(list).toHaveAttribute('aria-multiselectable', 'true');
      await expect(page.getByRole('option', { name: 'Error' })).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByRole('option', { name: 'Exception' })).toHaveAttribute('aria-selected', 'false');
      await page.getByRole('option', { name: 'Adapter started' }).click();
      await page.getByRole('option', { name: 'Exception' }).click();
      await page.getByRole('option', { name: 'Error' }).click();
      await page.getByRole('option', { name: 'Legacy event' }).click({ force: true });
      await expect(list).toBeVisible();
      await expect(events).toHaveText('Exception, Timeout, Adapter started');
      await expect(page.getByText('3 chosen')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(list).toHaveCount(0);
    });

    test('keyboard: opens, Space and Enter choose and stay open, disabled is skipped, Escape returns focus', async ({
      page,
    }) => {
      await open(page, url);
      const alarms = trigger(page, 'Alarms');
      await alarms.focus();
      await drawn(page);
      await page.keyboard.press('Enter');
      await expect(page.getByRole('listbox')).toBeVisible();
      await page.keyboard.press('Space');
      await expect(page.getByRole('option', { name: 'Error' })).toHaveAttribute('aria-selected', 'true');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('listbox')).toBeVisible();
      await expect(page.getByRole('option', { name: 'Adapter started' })).toHaveAttribute('aria-selected', 'true');
      await page.keyboard.press('End');
      // The list scrolls along with the keyboard.
      await expect(page.getByRole('option', { name: 'Message rejected' })).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Escape');
      await expect(page.getByRole('listbox')).toHaveCount(0);
      await expect(alarms).toBeFocused();
      await expect(alarms).toHaveText('Error, Adapter started');
    });

    test('taking back the last one shows the placeholder again', async ({ page }) => {
      await open(page, url);
      const alarms = trigger(page, 'Alarms');
      await expect(alarms).toHaveText('Select options');
      await alarms.click();
      await page.getByRole('option', { name: 'Timeout' }).click();
      await expect(alarms).toHaveText('Timeout');
      await page.getByRole('option', { name: 'Timeout' }).click();
      await expect(alarms).toHaveText('Select options');
    });

    test('the field names and describes it, and a disabled one does not open', async ({ page }) => {
      await open(page, url);
      await expect(trigger(page, 'Alarms')).toHaveAccessibleDescription('Choose at least one.');
      const archived = trigger(page, 'Archived');
      await archived.click({ force: true });
      await expect(page.getByRole('listbox')).toHaveCount(0);
    });
  });
}
