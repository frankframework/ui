import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: number field`, () => {
    test('keys step and stop at the limits; typing is committed, clamped and snapped; buttons step', async ({
      page,
    }) => {
      await open(page, url);
      const field = (name: string) => page.locator('#number-fields').getByRole('textbox', { name, exact: true });
      const replicas = field('Replicas');
      await expect(replicas).toHaveAttribute('aria-roledescription', 'Number field');
      await replicas.focus();
      for (const [key, value] of [
        ['ArrowUp', '3'],
        ['ArrowDown', '2'],
        ['PageUp', '3'],
        ['End', '10'],
        ['ArrowUp', '10'],
        ['Home', '0'],
        ['ArrowDown', '0'],
      ]) {
        await page.keyboard.press(key);
        await expect(replicas).toHaveValue(value);
      }
      await replicas.fill('abc');
      await expect(replicas).toHaveValue('0');
      await replicas.fill('99');
      await page.keyboard.press('Tab');
      await expect(replicas).toHaveValue('10');
      const cpu = field('CPU limit');
      await cpu.fill('33');
      await page.keyboard.press('Enter');
      await expect(cpu).toHaveValue('35%');
      const group = page.locator('#number-fields [role=group]').first();
      await expect(group.getByRole('button', { name: 'Increase' })).toBeDisabled();
      await group.getByRole('button', { name: 'Decrease' }).click();
      await expect(replicas).toHaveValue('9');
      await expect(replicas).toBeFocused();
      await expect(group.getByRole('button', { name: 'Decrease' })).toHaveAttribute('tabindex', '-1');
      await expect(field('Port')).toBeDisabled();
    });
  });
}
