import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: slider`, () => {
    test('keys step, page and jump; the track moves the nearest thumb; thumbs drag and cannot pass', async ({
      page,
    }) => {
      await open(page, url);
      const sliders = page.locator('#sliders');
      const retention = sliders.getByRole('slider', { name: 'Retention', exact: true });
      await expect(sliders.getByRole('group', { name: 'Retention' }).getByRole('status')).toHaveText('30 days');
      await retention.focus();
      for (const [key, value] of [
        ['ArrowRight', '31'],
        ['ArrowDown', '30'],
        ['PageUp', '39'],
        ['End', '90'],
        ['Home', '0'],
        ['Shift+ArrowRight', '9'],
      ]) {
        await page.keyboard.press(key);
        await expect(retention).toHaveValue(value);
      }
      await expect(retention).toHaveAttribute('aria-valuetext', '9 days');

      const track = sliders.locator('> *').first().locator('.touch-none.relative');
      const box = (await track.boundingBox())!;
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await expect(retention).toHaveValue('45');
      await expect(retention).toBeFocused();
      const thumb = sliders.locator('> *').first().locator('.size-4');
      const thumbBox = (await thumb.boundingBox())!;
      await page.mouse.move(thumbBox.x + thumbBox.width / 2, thumbBox.y + thumbBox.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.2, thumbBox.y + 30, { steps: 5 });
      await expect(thumb).toHaveAttribute('data-dragging', 'true');
      await page.mouse.up();
      await expect(retention).toHaveValue('18');
      await expect(thumb).not.toHaveAttribute('data-dragging', 'true');

      const fastest = sliders.getByRole('slider', { name: 'Fastest Response time' });
      const slowest = sliders.getByRole('slider', { name: 'Slowest Response time' });
      await fastest.focus();
      await page.keyboard.press('End');
      await expect(fastest).toHaveValue('800');
      await expect(slowest).toHaveAttribute('min', '800');
      await expect(sliders.getByRole('group', { name: 'Response time' }).getByRole('status')).toHaveText('~800');
      const rangeBox = (await sliders.locator('> *').nth(2).locator('.touch-none.relative').boundingBox())!;
      await page.mouse.click(rangeBox.x + rangeBox.width * 0.9, rangeBox.y + rangeBox.height / 2);
      await expect(slowest).toHaveValue('1800');
      await expect(sliders.getByRole('slider', { name: 'Locked' })).toBeDisabled();
    });
  });
}
