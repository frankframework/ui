import { expect, test, type Page } from '@playwright/test';
import { apps, open, comboboxReady, fitWindowToPage } from '../helpers';

/** No scrolling: a scroll closes an open list (React Aria), and WebKit reports the scroll of a focus late. */
async function openCombobox(page: Page, url: string): Promise<void> {
  await open(page, url);
  await fitWindowToPage(page);
}

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: combobox`, () => {
    test('typing filters and highlights the first match; Enter picks it', async ({ page }) => {
      await openCombobox(page, url);
      const input = page.locator('#comboboxes').getByRole('combobox', { name: 'Application' }).first();
      await comboboxReady(page, input);
      await page.keyboard.type('fr');
      await expect(page.getByRole('option')).toHaveText(['Frank!Console', 'Frank!Flow']);
      await expect(input).toHaveAttribute('aria-expanded', 'true');
      const option = (name: string) => page.getByRole('option', { name });
      await expect(input).toHaveAttribute('aria-activedescendant', (await option('Frank!Console').getAttribute('id'))!);
      await page.keyboard.press('ArrowDown');
      await expect(input).toHaveAttribute('aria-activedescendant', (await option('Frank!Flow').getAttribute('id'))!);
      await page.keyboard.press('Enter');
      await expect(input).toHaveValue('Frank!Flow');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      await expect(input).toBeFocused();
    });

    test('the arrow keys and the chevron open the whole list on the chosen option', async ({ page }) => {
      await openCombobox(page, url);
      // CSS, not role: React Aria hides the other comboboxes from screen readers while a list is open.
      const input = page.locator('#comboboxes input').nth(1);
      await expect(input).toHaveValue('Ladybug');
      await comboboxReady(page, input);
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('option')).toHaveCount(8);
      await expect(input).toHaveAttribute(
        'aria-activedescendant',
        (await page.getByRole('option', { name: 'Ladybug' }).getAttribute('id'))!,
      );
      await page.keyboard.press('Escape');
      await expect(page.getByRole('option')).toHaveCount(0);
      await input.locator('..').locator('button').click();
      await expect(page.getByRole('option')).toHaveCount(8);
      await expect(input).toBeFocused();
    });

    test('Escape and leaving put back the chosen label; emptying clears the choice', async ({ page }) => {
      await openCombobox(page, url);
      // CSS, not role: React Aria hides the other comboboxes from screen readers while a list is open.
      const input = page.locator('#comboboxes input').nth(1);
      await input.click();
      await page.keyboard.press('End');
      await page.keyboard.type('xyz');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      await page.keyboard.press('Escape');
      await expect(input).toHaveValue('Ladybug');
      await page.keyboard.type('zz');
      await page.keyboard.press('Tab');
      await expect(input).toHaveValue('Ladybug');
      await input.fill('');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      await page.keyboard.press('Tab');
      await expect(input).toHaveValue('');
      await input.focus();
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('option', { selected: true })).toHaveCount(0);
    });

    test('Tab picks the highlighted option', async ({ page }) => {
      await openCombobox(page, url);
      const input = page.locator('#comboboxes input').first();
      await comboboxReady(page, input);
      await page.keyboard.type('brug');
      await expect(page.getByRole('option')).toHaveText(['Bewaarbrug', 'ZaakBrug']);
      await page.keyboard.press('Tab');
      await expect(input).toHaveValue('Bewaarbrug');
      await expect(input).not.toBeFocused();
    });

    test('a disabled option cannot be picked', async ({ page }) => {
      await openCombobox(page, url);
      const input = page.locator('#comboboxes').getByRole('combobox').first();
      await comboboxReady(page, input);
      await page.keyboard.type('legacy');
      await expect(page.getByRole('option', { name: 'Legacy app' })).toHaveAttribute('aria-disabled', 'true');
      await page.keyboard.press('Enter');
      await expect(input).toHaveValue('');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
    });

    test('a disabled combobox cannot be changed', async ({ page }) => {
      await openCombobox(page, url);
      await expect(page.locator('#comboboxes').getByRole('combobox').nth(2)).toBeDisabled();
    });
  });
}
