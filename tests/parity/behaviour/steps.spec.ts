import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: stepper and timeline`, () => {
    test('a stepper is a list that names the current step and says what is done', async ({ page }) => {
      await open(page, url);
      const steps = page.getByRole('list', { name: 'Deploy', exact: true }).getByRole('listitem');
      await expect(steps).toHaveCount(4);
      await expect(steps.nth(2)).toHaveAttribute('aria-current', 'step');
      await expect(steps.nth(2).getByRole('button')).toHaveCount(0);
      await expect(steps.nth(3).getByRole('button')).toHaveCount(0);
      // Only the steps that are done open again.
      await steps
        .nth(0)
        .getByRole('button', { name: /^Choose a version\s?, done/ })
        .focus();
      await page.keyboard.press('Enter');
      await expect(steps.nth(0)).toHaveAttribute('aria-current', 'step');
      await expect(steps.getByRole('button')).toHaveCount(0);
    });

    test('an error is said, and without a current step all are done', async ({ page }) => {
      await open(page, url);
      const failed = page.getByRole('list', { name: 'Deploy with an error' });
      await expect(failed.getByRole('listitem').nth(1)).toHaveText(/Check the settings\s?, needs correction/);
      await expect(failed.getByRole('button')).toHaveCount(0);
      const done = page.getByRole('list', { name: 'Deployed' });
      await expect(done.getByText('done')).toHaveCount(4);
      await expect(done.locator('[aria-current]')).toHaveCount(0);
    });

    test('a timeline is a list; its dots and icons are not read', async ({ page }) => {
      await open(page, url);
      const items = page.getByRole('list', { name: 'History of Orders 1.2.0' }).getByRole('listitem');
      await expect(items).toHaveCount(4);
      await expect(items.first()).toContainText('Took 42 seconds.');
      await expect(items.first()).not.toHaveAttribute('title');
      await expect(
        items.first().locator('svg').locator('xpath=ancestor::*[@aria-hidden="true"]').first(),
      ).toBeAttached();
    });
  });
}
