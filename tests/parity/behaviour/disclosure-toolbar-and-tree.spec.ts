import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: disclosure, toolbar and tree`, () => {
    test('accordion: a button in a heading opens one at a time; closed content is hidden but findable', async ({
      page,
    }) => {
      await open(page, url);
      const general = page.getByRole('heading', { name: 'General', level: 3 }).getByRole('button');
      const network = page.getByRole('button', { name: 'Network' });
      await expect(network).toHaveAttribute('aria-expanded', 'true');
      await expect(page.getByRole('group', { name: 'Network' })).toHaveText('Ports, ingress and the allowed origins.');
      await expect(page.locator(`#${await general.getAttribute('aria-controls')}`)).toHaveAttribute(
        'hidden',
        'until-found',
      );
      await general.press('Enter');
      await expect(general).toHaveAttribute('aria-expanded', 'true');
      await expect(network).toHaveAttribute('aria-expanded', 'false');
      await expect(page.getByRole('group', { name: 'Network' })).toHaveCount(0);
      await general.press('Space');
      await expect(general).toHaveAttribute('aria-expanded', 'false');
      await expect(page.getByRole('button', { name: 'Advanced' })).toBeDisabled();
    });

    test('toolbar: arrows move and stop at the ends, Tab leaves, coming back returns to the last button', async ({
      page,
    }) => {
      await open(page, url);
      const toolbar = page.getByRole('toolbar', { name: 'Canvas' });
      await expect(toolbar).toHaveAttribute('aria-orientation', 'horizontal');
      await toolbar.getByRole('button', { name: 'Zoom in' }).focus();
      await page.keyboard.press('ArrowLeft');
      await expect(toolbar.getByRole('button', { name: 'Zoom in' })).toBeFocused();
      for (const next of ['Zoom out', 'Fit to screen', 'Undo', 'Run']) {
        await page.keyboard.press('ArrowRight');
        await expect(toolbar.getByRole('button', { name: next })).toBeFocused();
      }
      await page.keyboard.press('ArrowRight');
      await expect(toolbar.getByRole('button', { name: 'Run' })).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await expect(toolbar.getByRole('button', { name: 'Undo' })).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(toolbar.locator(':focus')).toHaveCount(0);
      await page.keyboard.press('Tab');
      await expect(toolbar.getByRole('button', { name: 'Undo' })).toBeFocused();
    });

    test('tree: one Tab stop; arrows move, open and close; Enter selects; typing finds an item', async ({ page }) => {
      await open(page, url);
      const tree = page.getByRole('tree', { name: 'Adapters' });
      const item = (name: string) => tree.getByRole('treeitem', { name, exact: true });
      // The path to the selected item is open; only the selected item is in the Tab order.
      await expect(item('Validate order')).toHaveAttribute('aria-selected', 'true');
      await expect(item('Orders')).toHaveAttribute('aria-expanded', 'true');
      await expect(tree.locator('[tabindex="0"]')).toHaveCount(1);
      await expect(item('Validate order')).toHaveAttribute('tabindex', '0');
      await expect(item('Validate order')).toHaveAttribute('aria-level', '2');
      await expect(item('Validate order')).toHaveAttribute('aria-posinset', '2');
      await expect(item('Validate order')).toHaveAttribute('aria-setsize', '3');

      await item('Validate order').focus();
      await page.keyboard.press('ArrowDown'); // skips the disabled "Store order"
      await expect(item('Invoices')).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(item('Invoices')).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('ArrowRight');
      await expect(item('Create PDF')).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await expect(item('Invoices')).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await expect(item('Invoices')).toHaveAttribute('aria-expanded', 'false');
      await expect(item('Create PDF')).toHaveCount(0);
      await page.keyboard.press('Home');
      await expect(item('Orders')).toBeFocused();
      await page.keyboard.press('End');
      await expect(item('Archive')).toBeFocused();
      await page.keyboard.press('r');
      await expect(item('Receive order')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(item('Receive order')).toHaveAttribute('aria-selected', 'true');
      await expect(item('Validate order')).toHaveAttribute('aria-selected', 'false');
      // Leaving and coming back lands on the item focused last.
      await page.keyboard.press('Tab');
      await page.keyboard.press('Shift+Tab');
      await expect(item('Receive order')).toBeFocused();
      // A click on the chevron opens without selecting; a click on the row selects.
      await item('Invoices').locator('[aria-hidden="true"]').first().click();
      await expect(item('Invoices')).toHaveAttribute('aria-expanded', 'true');
      await expect(item('Invoices')).toHaveAttribute('aria-selected', 'false');
      await item('Send invoice').click();
      await expect(item('Send invoice')).toHaveAttribute('aria-selected', 'true');
      await item('Store order').click({ force: true });
      await expect(item('Store order')).toHaveAttribute('aria-selected', 'false');
    });
  });
}
