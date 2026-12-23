import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: document tabs`, () => {
    test('the arrow keys open tabs, Delete closes one and opens its neighbour', async ({ page }) => {
      await open(page, url);
      const view = page.locator('#document-tabs');
      const list = view.getByRole('tablist', { name: 'Open files' });
      const tabs = list.getByRole('tab');
      const panel = view.getByRole('tabpanel');
      await expect(tabs).toHaveCount(5);
      await expect(list.locator('[tabindex="0"]')).toHaveCount(1);
      await tabs.first().focus();
      for (const [key, label] of [
        ['ArrowRight', 'ArchiveDocuments.xml'],
        ['End', 'Schema.xsd'],
        ['ArrowRight', 'Configuration.xml'],
        ['ArrowLeft', 'Schema.xsd'],
        ['Home', 'Configuration.xml'],
      ]) {
        await page.keyboard.press(key);
        const tab = list.getByRole('tab', { name: label });
        await expect(tab).toBeFocused();
        await expect(tab).toHaveAttribute('aria-selected', 'true');
        await expect(panel).toHaveText(`configurations/Archive/${label}`);
      }
      // The last tab closes: its left neighbour opens and gets focus.
      await page.keyboard.press('End');
      await page.keyboard.press('Delete');
      await expect(tabs).toHaveCount(4);
      await expect(list.getByRole('tab', { name: 'Stub4testtool.xsl' })).toBeFocused();
      await expect(panel).toHaveText('configurations/Archive/Stub4testtool.xsl');
      // A middle tab closes: its right neighbour opens.
      await page.keyboard.press('Home');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Delete');
      await expect(list.getByRole('tab', { name: 'DeployableUnit.properties' })).toBeFocused();
      await expect(list.getByRole('tab', { name: 'DeployableUnit.properties' })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      // Tab goes on to the document.
      await page.keyboard.press('Tab');
      await expect(panel).toBeFocused();
    });

    test('Ctrl+Shift with the arrows moves a tab, and dragging a tab reorders and selects it', async ({ page }) => {
      await open(page, url);
      const view = page.locator('#document-tabs');
      await view.scrollIntoViewIfNeeded();
      const list = view.getByRole('tablist', { name: 'Open files' });
      const order = () => list.getByRole('tab').evaluateAll((tabs) => tabs.map((tab) => tab.textContent.trim()));
      const first = ['Configuration.xml', 'ArchiveDocuments.xml', 'DeployableUnit.properties'];
      expect((await order()).slice(0, 3)).toEqual(first);
      // By key: the tab keeps focus and selection, and stops at the ends.
      const configuration = list.getByRole('tab', { name: 'Configuration.xml' });
      await configuration.focus();
      await page.keyboard.press('Control+Shift+ArrowLeft');
      expect((await order()).slice(0, 3)).toEqual(first);
      await page.keyboard.press('Control+Shift+ArrowRight');
      await expect.poll(async () => (await order()).slice(0, 3)).toEqual([first[1], first[0], first[2]]);
      await expect(configuration).toBeFocused();
      await expect(configuration).toHaveAttribute('aria-selected', 'true');
      // By mouse: drag the third tab to the front.
      const deployable = list.getByRole('tab', { name: 'DeployableUnit.properties' });
      const from = (await deployable.boundingBox())!;
      const start = (await list.getByRole('tab').first().boundingBox())!;
      await page.mouse.move(from.x + 40, from.y + from.height / 2);
      await page.mouse.down();
      await page.mouse.move(start.x + 20, from.y + from.height / 2, { steps: 8 });
      await page.mouse.up();
      await expect.poll(async () => (await order())[0]).toBe('DeployableUnit.properties');
      expect((await order()).slice(0, 3)).toEqual([first[2], first[1], first[0]]);
      await expect(deployable).toHaveAttribute('aria-selected', 'true');
      await expect(view.getByRole('tabpanel')).toHaveText('configurations/Archive/DeployableUnit.properties');
    });

    test('the close button and a middle click close a tab without changing the selection', async ({ page }) => {
      await open(page, url);
      const view = page.locator('#document-tabs');
      const list = view.getByRole('tablist', { name: 'Open files' });
      const tabs = list.getByRole('tab');
      await list.getByRole('tab', { name: 'ArchiveDocuments.xml' }).locator('[aria-hidden="true"]').last().click();
      await expect(tabs).toHaveCount(4);
      await expect(list.getByRole('tab', { name: 'Configuration.xml' })).toHaveAttribute('aria-selected', 'true');
      await list.getByRole('tab', { name: 'Schema.xsd' }).click({ button: 'middle' });
      await expect(tabs).toHaveCount(3);
      await expect(list.getByRole('tab', { name: 'Configuration.xml' })).toHaveAttribute('aria-selected', 'true');
      await list.getByRole('tab', { name: 'Stub4testtool.xsl' }).click();
      await expect(view.getByRole('tabpanel')).toHaveText('configurations/Archive/Stub4testtool.xsl');
    });
  });
}
