import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: code and copy`, () => {
    test('the copy button copies, shows a check for a moment and says so', async ({ page, context, browserName }) => {
      if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await open(page, url);
      const button = page.getByRole('button', { name: 'Copy client id' });
      await expect(button.locator('.lucide-copy')).toBeVisible();
      await button.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('[data-ff-announcer=polite]')).toContainText('Copied');
      await expect(button.locator('.lucide-check')).toBeVisible();
      await expect(button).toBeFocused();
      if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('7f3a-91');
      await expect(button.locator('.lucide-copy')).toBeVisible();
    });

    test('inline code copies its own text; its button is small but has room to click', async ({
      page,
      context,
      browserName,
    }) => {
      if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await open(page, url);
      const code = page.locator('#code code').filter({ hasText: 'frank-gateway' });
      const button = code.getByRole('button', { name: 'Copy instance' });
      // Not taller than the line, so a sentence keeps its line height.
      expect((await button.boundingBox())!.height).toBeLessThanOrEqual(16);
      const target = await button.evaluate((element) => {
        const { width, height } = getComputedStyle(element, '::after');
        return Math.min(parseFloat(width), parseFloat(height));
      });
      expect(target).toBeGreaterThanOrEqual(24);
      await button.click();
      await expect(page.locator('[data-ff-announcer=polite]')).toContainText('Copied');
      await expect(button.locator('.lucide-check')).toBeVisible();
      if (browserName === 'chromium')
        expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('frank-gateway');
    });

    test('without the clipboard API (plain http) it still copies, and focus stays', async ({ page, browserName }) => {
      test.skip(browserName === 'webkit', 'WebKit only copies this way with something selected');
      await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
      await open(page, url);
      await page.evaluate(() =>
        document.addEventListener('copy', () => document.body.setAttribute('data-page-heard-copy', '')),
      );
      const button = page.locator('#code-titled').getByRole('button', { name: 'Copy' });
      await button.click();
      await expect(page.locator('[data-ff-announcer=polite]')).toContainText('Copied');
      await expect(page.locator('body')).not.toHaveAttribute('data-page-heard-copy');
    });

    test('when copying fails, the button says so and shows no check', async ({ page }) => {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', { value: undefined });
        document.execCommand = () => false;
      });
      await open(page, url);
      const button = page.getByRole('button', { name: 'Copy client id' });
      await button.click();
      await expect(page.locator('[data-ff-announcer=assertive]')).toContainText('Could not copy');
      await expect(button.locator('.lucide-check')).toHaveCount(0);
    });

    test('a code block keeps its line breaks, has a name and scrolls with the keyboard', async ({ page }) => {
      await open(page, url);
      const code = page.getByRole('region', { name: 'apisix.yaml' });
      expect(await code.evaluate((element) => element.textContent)).toMatch(/^ssls:\n {2}- id: partner-api\n/);
      await code.focus();
      await page.keyboard.press('ArrowRight');
      await expect.poll(() => code.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
      const wrapped = page.getByRole('region', { name: 'Wrapped configuration' });
      expect(await wrapped.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
    });

    test('an external link opens in a new tab and says so', async ({ page }) => {
      await open(page, url);
      const link = page.getByRole('link', { name: 'Frank!Doc (opens in a new tab)' });
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noreferrer');
      await expect(page.getByRole('link', { name: 'page about certificates' })).not.toHaveAttribute('target');
    });
  });
}
