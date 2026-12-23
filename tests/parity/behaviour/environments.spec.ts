import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: environments`, () => {
    test('a chip reads as the full name; the stripe is decoration', async ({ page }) => {
      await open(page, url);
      const chips = page.locator('#environments > div').first();
      await expect(chips).toContainText('Acceptance');
      await expect(chips.getByText('ACC', { exact: true })).toHaveAttribute('aria-hidden', 'true');
      await expect(page.locator('#environments [aria-hidden="true"].w-full')).toHaveCount(4);
    });

    test('the switcher is a radio group: arrow keys move the selection', async ({ page }) => {
      await open(page, url);
      const group = page.locator('#environments').getByRole('radiogroup', { name: 'Environment', exact: true });
      await expect(group.getByRole('radio', { name: 'TEST' })).toBeChecked();
      await group.getByRole('radio', { name: 'TEST' }).focus();
      await page.keyboard.press('ArrowRight');
      await expect(group.getByRole('radio', { name: 'ACC' })).toBeChecked();
      await expect(group.getByRole('radio', { name: 'ACC' })).toBeFocused();
      await group.getByText('DEV').click();
      await expect(group.getByRole('radio', { name: 'DEV' })).toBeChecked();
    });

    test('a summary with a link is a link with its heading, status and versions', async ({ page }) => {
      await open(page, url);
      const link = page.getByRole('link', { name: /^Test Healthy/ });
      await expect(link.getByRole('heading', { name: 'Test', level: 3 })).toBeVisible();
      await expect(link.getByRole('term')).toHaveText(['Configuration', 'Framework']);
      await expect(link.getByRole('definition')).toHaveText(['1.1.0', '10.3']);
      await expect(page.getByRole('link', { name: /^Production/ })).toHaveCount(0);
    });
  });
}
