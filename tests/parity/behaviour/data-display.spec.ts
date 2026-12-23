import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: data display`, () => {
    test('a card has a heading; a key-value list is a description list', async ({ page }) => {
      await open(page, url);
      await expect(page.getByRole('heading', { name: 'Versions', level: 3 })).toBeVisible();
      const list = page.locator('#cards dl');
      await expect(list.getByRole('term').first()).toHaveText('Framework');
      await expect(list.getByRole('definition').first()).toContainText('10.3');
      await expect(list.getByRole('definition').first()).toContainText('Latest');
    });

    test('table: check marks read as words, the details button opens a row below', async ({ page }) => {
      await open(page, url);
      const table = page.locator('#table table').first();
      await expect(table.getByRole('columnheader', { name: 'Acceptance' })).toBeVisible();
      const row = table.getByRole('row', { name: /legacy-token/ });
      await expect(row).toContainText('Yes');
      await expect(row).toContainText('No');
      await expect(row).toContainText('Not used');

      const button = page.getByRole('button', { name: 'Values of db-password' });
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await button.press('Enter');
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      const details = page.locator(`#${await button.getAttribute('aria-controls')}`);
      await expect(details).toContainText('No value set');
      await expect(details.getByRole('button', { name: 'Add' })).toHaveCount(2);
      await button.press('Space');
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await expect(page.getByText('No value set')).toHaveCount(0);
      await expect(button).toBeFocused();
    });

    test('table: a sortable header is a button and tells the order', async ({ page }) => {
      await open(page, url);
      const header = page.locator('#table th').filter({ hasText: 'Name' });
      const names = page.locator('#table tbody td:nth-child(2) >> visible=true');
      await expect(header).toHaveAttribute('aria-sort', 'ascending');
      await expect(names.first()).toHaveText('api-key');
      await header.getByRole('button', { name: 'Name' }).press('Enter');
      await expect(header).toHaveAttribute('aria-sort', 'descending');
      await expect(names.first()).toHaveText('smtp-user');
    });

    test('filters: the search and the selects narrow the table', async ({ page }) => {
      await open(page, url);
      await expect(page.getByRole('group', { name: 'Filters' })).toBeVisible();
      await page.getByRole('searchbox', { name: 'Search secrets' }).fill('db');
      await expect(
        page
          .locator('#table tbody')
          .first()
          .getByRole('button', { name: /^Values of/ }),
      ).toHaveCount(1);
      await page.getByRole('searchbox', { name: 'Search secrets' }).fill('');
      // React Aria's trigger is a button, Angular Aria's a combobox: both have aria-haspopup.
      await page.getByRole('group', { name: 'Filters' }).locator('[aria-haspopup]').first().click();
      await page.getByRole('option', { name: 'Production' }).click();
      await expect(page.getByRole('button', { name: /^Values of/ })).toHaveCount(1);
      await expect(page.getByRole('button', { name: 'Values of smtp-user' })).toBeVisible();
    });

    test('pagination: tells the rows shown; the buttons stay focusable at the ends', async ({ page }) => {
      await open(page, url);
      const nav = page.getByRole('navigation', { name: 'Pagination' });
      await expect(nav).toContainText('1–25 of 312');
      const previous = nav.getByRole('button', { name: 'Previous page' });
      await expect(previous).toHaveAttribute('aria-disabled', 'true');
      await nav.getByRole('button', { name: 'Next page' }).click();
      await expect(nav).toContainText('26–50 of 312');
      await expect(nav).toContainText('Page 2 of 13');
      await expect(previous).not.toHaveAttribute('aria-disabled');
      await previous.click();
      await expect(previous).toBeFocused();
      await expect(previous).toHaveAttribute('aria-disabled', 'true');
    });

    test('tabs: arrows select and skip disabled tabs, Home and End, Tab goes to the panel', async ({ page }) => {
      await open(page, url);
      const list = page.getByRole('tablist', { name: 'Application' });
      await expect(list.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
      await expect(list.getByRole('tab', { name: 'Logs' })).toHaveAttribute('aria-disabled', 'true');
      await list.getByRole('tab', { name: 'Overview' }).focus();
      await page.keyboard.press('ArrowRight');
      await expect(list.getByRole('tab', { name: 'Secrets' })).toBeFocused();
      await expect(list.getByRole('tab', { name: 'Secrets' })).toHaveAttribute('aria-selected', 'true');
      await expect(page.locator('#tabs').getByRole('tabpanel')).toHaveText('Secrets and their values per environment.');
      await page.keyboard.press('End');
      await expect(list.getByRole('tab', { name: 'Certificates' })).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(list.getByRole('tab', { name: 'Overview' })).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await expect(list.getByRole('tab', { name: 'Certificates' })).toBeFocused();
      await page.keyboard.press('Home');
      await expect(list.getByRole('tab', { name: 'Overview' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.locator('#tabs').getByRole('tabpanel', { name: 'Overview' })).toBeFocused();
      await list.getByRole('tab', { name: 'Logs' }).click({ force: true });
      await expect(page.locator('#tabs').getByRole('tabpanel')).toHaveText('Health and versions of the application.');
    });
  });
}
