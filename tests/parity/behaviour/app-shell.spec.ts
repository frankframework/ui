import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: app shell`, () => {
    test('has landmarks, a heading and marks the current page', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 1200 });
      await open(page, url);
      const shell = page.locator('#app-shell');
      await expect(shell.getByRole('navigation', { name: 'Main' }).getByRole('link')).toHaveCount(3);
      await expect(shell.getByRole('link', { name: 'Applications', exact: true }).first()).toHaveAttribute(
        'aria-current',
        'page',
      );
      const sidebarNav = shell.getByRole('navigation', { name: 'Application' });
      await expect(sidebarNav.getByRole('link')).toHaveCount(6);
      await expect(sidebarNav.getByRole('link', { name: 'Environments' })).toHaveAttribute('aria-current', 'page');
      await expect(sidebarNav.getByRole('link', { name: 'Certificates' })).not.toHaveAttribute('aria-current');
      const crumbs = shell.getByRole('navigation', { name: 'Breadcrumb' });
      await expect(crumbs.getByRole('listitem')).toHaveCount(3);
      await expect(crumbs.locator('[aria-current=page]')).toHaveText('Test');
      await expect(shell.getByRole('heading', { level: 1, name: 'Test' })).toBeVisible();
      await expect(shell.getByRole('main')).toBeVisible();
    });

    test('a skip link, shown on keyboard focus, takes focus to the page', async ({ page }) => {
      await open(page, url);
      const shell = page.locator('#app-shell');
      const skip = shell.getByRole('link', { name: 'Skip to content' });
      expect((await skip.boundingBox())!.width).toBeLessThanOrEqual(1);
      await skip.focus();
      expect((await skip.boundingBox())!.width).toBeGreaterThan(50);
      await page.keyboard.press('Enter');
      await expect(shell.getByRole('main')).toBeFocused();
      expect(new URL(page.url()).hash).toBe('');
    });

    test('a rail item shows its name as a tooltip, without repeating it as a description', async ({ page }) => {
      await open(page, url);
      const shell = page.locator('#app-shell');
      const item = shell.getByRole('link', { name: 'Monitoring' });
      await item.hover();
      await expect(page.getByRole('tooltip')).toHaveText('Monitoring');
      await expect(item).not.toHaveAttribute('aria-describedby');
      await page.mouse.move(0, 0);
      await expect(page.getByRole('tooltip')).toHaveCount(0);
    });

    test('the toggle hides and shows the sidebar next to the page', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 1200 });
      await open(page, url);
      const shell = page.locator('#app-shell');
      const sidebarNav = shell.getByRole('navigation', { name: 'Application' });
      await expect(sidebarNav).toBeVisible();
      await shell.getByRole('button', { name: 'Hide sidebar' }).click();
      await expect(sidebarNav).toBeHidden();
      const toggle = shell.getByRole('button', { name: 'Show sidebar' });
      await expect(toggle).toHaveAttribute('aria-controls', /.+/);
      await toggle.click();
      await expect(sidebarNav).toBeVisible();
      // Next to the page, a click on the page leaves it open.
      await shell.getByRole('main').click({ position: { x: 300, y: 400 } });
      await expect(sidebarNav).toBeVisible();
    });

    test('on a narrow screen the sidebar opens over the page and closes again', async ({ page }) => {
      await page.setViewportSize({ width: 1000, height: 1200 });
      await open(page, url);
      const shell = page.locator('#app-shell');
      const sidebarNav = shell.getByRole('navigation', { name: 'Application' });
      await expect(sidebarNav).toBeHidden();
      const show = shell.getByRole('button', { name: 'Show sidebar' });
      await show.click();
      await expect(sidebarNav).toBeVisible();
      // Escape closes it and gives focus back to the toggle.
      await sidebarNav.getByRole('link', { name: 'Properties' }).focus();
      await page.keyboard.press('Escape');
      await expect(sidebarNav).toBeHidden();
      await expect(show).toBeFocused();
      // A link in it closes it.
      await show.click();
      await sidebarNav.getByRole('link', { name: 'Certificates' }).click();
      await expect(sidebarNav).toBeHidden();
      // So does a click on the page.
      await show.click();
      await expect(sidebarNav).toBeVisible();
      await shell.getByRole('main').click({ position: { x: 600, y: 400 } });
      await expect(sidebarNav).toBeHidden();
    });
  });
}
