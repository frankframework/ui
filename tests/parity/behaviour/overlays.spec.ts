import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: overlays`, () => {
    test('context menu: opens at the pointer and by keyboard, focuses the first item, gives focus back', async ({
      page,
      browserName,
    }) => {
      await open(page, url);
      const area = page.locator('#context-area');
      await area.scrollIntoViewIfNeeded();
      const box = (await area.boundingBox())!;
      await area.click({ button: 'right', position: { x: 20, y: 10 } });
      const menu = page.getByRole('menu', { name: 'Actions for Orders' });
      await expect(menu.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
      // The menu's corner is at the pointer: below it, or above it when there is no room.
      const menuBox = (await menu.boundingBox())!;
      // Within a pixel: the click lands on a whole pixel, and React Aria rounds popover positions.
      const pointer = { x: box.x + 20, y: box.y + 10 };
      expect(Math.abs(menuBox.x - pointer.x)).toBeLessThanOrEqual(1);
      expect(
        Math.min(Math.abs(menuBox.y - pointer.y), Math.abs(menuBox.y + menuBox.height - pointer.y)),
      ).toBeLessThanOrEqual(1);
      await page.keyboard.press('Escape');
      await expect(menu).toHaveCount(0);
      await expect(area).toBeFocused();
      // Only Chromium turns a simulated Shift+F10 into the event that a real one gives in every browser.
      if (browserName === 'chromium') await page.keyboard.press('Shift+F10');
      else await area.dispatchEvent('contextmenu');
      await expect(menu.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(menu).toHaveCount(0);
      await expect(page.getByText('Chose: Duplicate')).toBeVisible();
      await expect(area).toBeFocused();
    });

    test('menu: Enter opens on the first item, arrows skip disabled items, Enter chooses', async ({ page }) => {
      await open(page, url);
      const trigger = page.locator('#menu-trigger');
      await trigger.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('menuitem', { name: 'Restore to Test' })).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('menuitem', { name: 'Download configuration' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('menu')).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(page.getByRole('region', { name: 'Notifications' })).toContainText('Chose: Download configuration');
    });

    test('menu: Escape closes and returns focus; disabled items are marked', async ({ page }) => {
      await open(page, url);
      await page.locator('#menu-trigger').click();
      await expect(page.getByRole('menuitem', { name: 'Restore to Production' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      await page.keyboard.press('Escape');
      await expect(page.getByRole('menu')).toHaveCount(0);
      await expect(page.locator('#menu-trigger')).toBeFocused();
    });

    test('modal: named and described, keeps focus inside, Escape closes and returns focus', async ({ page }) => {
      await open(page, url);
      const opener = page.getByRole('button', { name: 'Add certificate' });
      await opener.click();
      const dialog = page.getByRole('dialog', { name: 'Add certificate' });
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveAccessibleDescription(/Upload a certificate for one environment/);
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press('Tab');
        expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
      }
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(opener).toBeFocused();
    });

    test('modal: the close button and footer buttons close it; a delete confirmation is an alertdialog', async ({
      page,
    }) => {
      await open(page, url);
      await page.getByRole('button', { name: 'Restart Test' }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await page.locator('#overlays').getByRole('button', { name: 'Delete version' }).click();
      await expect(page.getByRole('alertdialog', { name: 'Delete version 1.1.0?' })).toBeVisible();
      await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel' }).click();
      await expect(page.getByRole('alertdialog')).toHaveCount(0);
    });

    test('popover: opens as a named dialog, Escape closes and returns focus', async ({ page }) => {
      await open(page, url);
      await page.locator('#popover-trigger').click();
      await expect(page.getByRole('dialog', { name: 'Deployment details' })).toContainText('Version 1.2.0');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(page.locator('#popover-trigger')).toBeFocused();
    });

    test('tooltip: shows on keyboard focus as a description, not as the name', async ({ page }) => {
      await open(page, url);
      await page.locator('#popover-trigger').focus();
      await page.keyboard.press('Tab');
      const button = page.locator('#tooltip-trigger');
      await expect(page.getByRole('tooltip')).toHaveText('Open the settings');
      await expect(button).toHaveAccessibleName('Settings');
      await expect(button).toHaveAccessibleDescription('Open the settings');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('tooltip')).toHaveCount(0);
    });

    test('tooltip: shows on hover', async ({ page }) => {
      await open(page, url);
      await page.locator('#tooltip-trigger').hover();
      await expect(page.getByRole('tooltip')).toHaveText('Open the settings');
    });

    test('tooltip: stays while the pointer is on it, and Escape closes it without focus', async ({ page }) => {
      await open(page, url);
      const tooltip = page.getByRole('tooltip');
      await page.locator('#tooltip-trigger').hover();
      await tooltip.hover();
      await page.waitForTimeout(500);
      await expect(tooltip).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(tooltip).toHaveCount(0);
      await page.mouse.move(0, 0);
      await page.locator('#tooltip-trigger').hover();
      await expect(tooltip).toBeVisible();
      await page.mouse.move(0, 0);
      await expect(tooltip).toHaveCount(0);
    });
  });
}
