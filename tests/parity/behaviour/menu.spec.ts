import { expect, test, type Page } from '@playwright/test';
import { apps, open } from '../helpers';

const summary = (page: Page) => page.locator('#menus p');
const openMenu = (page: Page, name: string) => page.locator('#menus').getByRole('button', { name }).click();

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: menus with groups, checks and submenus`, () => {
    test('a submenu opens and closes with the arrow keys, and choosing in it closes both menus', async ({ page }) => {
      await open(page, url);
      await openMenu(page, 'File');
      await page.keyboard.press('ArrowDown');
      const item = page.getByRole('menuitem', { name: 'Export as' });
      await expect(item).toBeFocused();
      await expect(item).toHaveAttribute('aria-haspopup', 'menu');
      await expect(item).toHaveAttribute('aria-expanded', 'false');
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('menuitem', { name: 'CSV' })).toBeFocused();
      await expect(page.getByRole('menu')).toHaveCount(2);
      await page.keyboard.press('ArrowLeft');
      await expect(page.getByRole('menu')).toHaveCount(1);
      await expect(item).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('menuitem', { name: 'CSV' })).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('menu')).toHaveCount(0);
      await expect(summary(page)).toHaveText(/^json;/);
      await expect(page.locator('#menus').getByRole('button', { name: 'File' })).toBeFocused();
    });

    test('the pointer opens a submenu beside its item; a disabled one stays shut', async ({ page }) => {
      await open(page, url);
      await openMenu(page, 'File');
      await page.getByRole('menuitem', { name: 'Import' }).hover();
      const item = page.getByRole('menuitem', { name: 'Export as' });
      await item.hover();
      const submenu = page
        .getByRole('menu')
        .filter({ has: page.getByRole('menuitem', { name: 'CSV' }) })
        .last();
      await expect(submenu).toBeVisible();
      await expect(page.getByRole('menu')).toHaveCount(2);
      const from = (await item.boundingBox())!;
      const csv = (await page.getByRole('menuitem', { name: 'CSV' }).boundingBox())!;
      expect(csv.y).toBeCloseTo(from.y, 0);
      expect(csv.x).toBeGreaterThanOrEqual(from.x + from.width);
      await page.getByRole('menuitem', { name: 'CSV' }).click();
      await expect(summary(page)).toHaveText(/^csv;/);
    });

    test('several on or off: the menu stays open for a click and Space, Enter closes it', async ({ page }) => {
      await open(page, url);
      await openMenu(page, 'View');
      await expect(page.getByRole('group', { name: 'Columns' })).toBeVisible();
      const version = page.getByRole('menuitemcheckbox', { name: 'Version' });
      const state = page.getByRole('menuitemcheckbox', { name: 'State' });
      await expect(state).toBeFocused();
      await expect(state).toHaveAttribute('aria-checked', 'true');
      await version.click();
      await expect(version).toHaveAttribute('aria-checked', 'true');
      await expect(summary(page)).toHaveText(/; name, state, version;/);
      await version.focus();
      await page.keyboard.press('Space');
      await expect(version).toHaveAttribute('aria-checked', 'false');
      await page.getByRole('menuitemcheckbox', { name: 'Name' }).click({ force: true });
      await expect(summary(page)).toHaveText(/; name, state;/);
      await version.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('menu')).toHaveCount(0);
      await expect(summary(page)).toHaveText(/; name, state, version;/);
    });

    test('one of several: choosing closes the menu, and the chosen one cannot be turned off', async ({ page }) => {
      await open(page, url);
      await openMenu(page, 'View');
      await page.getByRole('menuitemradio', { name: 'Comfortable' }).click();
      await expect(page.getByRole('menu')).toHaveCount(0);
      await expect(summary(page)).toHaveText(/; comfortable$/);
      await openMenu(page, 'View');
      const comfortable = page.getByRole('menuitemradio', { name: 'Comfortable' });
      await expect(comfortable).toHaveAttribute('aria-checked', 'true');
      await comfortable.click();
      await expect(summary(page)).toHaveText(/; comfortable$/);
    });
  });
}
