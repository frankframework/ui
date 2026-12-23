import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: file upload`, () => {
    test('browsing for a file passes it on', async ({ page }) => {
      await open(page, url);
      const chooser = page.waitForEvent('filechooser');
      await page.locator('#files').getByRole('button', { name: 'browse files' }).first().click();
      await (await chooser).setFiles({ name: 'server.pem', mimeType: 'text/plain', buffer: Buffer.from('x') });
      await expect(page.getByRole('region', { name: 'Notifications' })).toContainText('Received server.pem');
    });

    test('dropping a file highlights the area and passes the file on', async ({ page }) => {
      await open(page, url);
      const area = page.locator('#files > *').first();
      const before = await area.evaluate((element) => getComputedStyle(element).borderColor);
      const transfer = await page.evaluateHandle(() => {
        const data = new DataTransfer();
        data.items.add(new File(['x'], 'server.crt'));
        return data;
      });
      await area.dispatchEvent('dragenter', { dataTransfer: transfer });
      await expect.poll(() => area.evaluate((element) => getComputedStyle(element).borderColor)).not.toBe(before);
      await area.dispatchEvent('drop', { dataTransfer: transfer });
      await expect(page.getByRole('region', { name: 'Notifications' })).toContainText('Received server.crt');
      await expect.poll(() => area.evaluate((element) => getComputedStyle(element).borderColor)).toBe(before);
    });

    test('file rows show the type, the check result and the action', async ({ page }) => {
      await open(page, url);
      const rows = page.locator('#files').getByText('documenten2archief', { exact: false });
      await expect(rows).toHaveCount(3);
      await expect(page.locator('#files')).toContainText('Format valid');
      await expect(page.locator('#files')).toContainText('Invalid format');
      await expect(page.locator('#files').getByRole('button', { name: 'Replace' })).toHaveCount(1);
    });
  });
}
