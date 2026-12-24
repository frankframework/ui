import { expect, test } from '@playwright/test';
import {
  apps,
  sections,
  open,
  loadFeeds,
  selectTrigger,
  fitWindowToPage,
  alignToWholePixel,
  expectIdentical,
} from './helpers';

const themes = ['light', 'dark'];
const densities = ['compact', 'comfortable'];

for (const theme of themes) {
  for (const density of densities) {
    const query = `?theme=${theme}&density=${density}`;
    const label = `${theme}-${density}`;
    test.describe(`${theme} theme, ${density}`, () => {
      test('buttons look identical', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          shots[name] = await page.locator('#buttons').screenshot({ animations: 'disabled' });
          await page.close();
        }
        await expectIdentical(testInfo, `buttons-${label}`, shots['react'], shots['angular']);
      });

      test('closed selects look identical', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          shots[name] = await page.locator('#selects').screenshot({ animations: 'disabled' });
          await page.close();
        }
        await expectIdentical(testInfo, `selects-${label}`, shots['react'], shots['angular']);
      });

      test('text fields look identical', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          shots[name] = await page.locator('#fields').screenshot({ animations: 'disabled' });
          await page.close();
        }
        await expectIdentical(testInfo, `fields-${label}`, shots['react'], shots['angular']);
      });

      test('focused text input looks identical', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          await page.locator('#fields input').first().focus();
          shots[name] = await page.locator('#fields').screenshot({ animations: 'disabled', caret: 'hide' });
          await page.close();
        }
        await expectIdentical(testInfo, `fields-focus-${label}`, shots['react'], shots['angular']);
      });

      for (const section of sections) {
        test(`${section} look identical`, async ({ browser }, testInfo) => {
          const shots: Record<string, Buffer> = {};
          for (const [name, url] of Object.entries(apps)) {
            const page = await browser.newPage();
            await open(page, `${url}${query}`);
            await loadFeeds(page);
            shots[name] = await page.locator(`#${section}`).screenshot({ animations: 'disabled' });
            await page.close();
          }
          await expectIdentical(testInfo, `${section}-${label}`, shots['react'], shots['angular']);
        });
      }

      test('app shell looks identical, with a tooltip on the rail', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          // Wide enough for the sidebar to sit next to the page.
          const page = await browser.newPage({ viewport: { width: 1280, height: 1200 } });
          await open(page, `${url}${query}`);
          const shell = page.locator('#app-shell');
          await alignToWholePixel(page, '#app-shell');
          // Keyboard focus shows the tooltip at once (hover waits half a second).
          await shell.getByRole('link', { name: 'Home' }).focus();
          await page.keyboard.press('Tab');
          await page.getByRole('tooltip').waitFor();
          shots[name] = await shell.screenshot({ animations: 'disabled' });
          await page.close();
        }
        await expectIdentical(testInfo, `app-shell-${label}`, shots['react'], shots['angular']);
      });

      test('narrow app shell with the sidebar open looks identical', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage({ viewport: { width: 1000, height: 1200 } });
          await open(page, `${url}${query}`);
          const shell = page.locator('#app-shell');
          await alignToWholePixel(page, '#app-shell');
          await shell.getByRole('button', { name: 'Show sidebar' }).click();
          await page.mouse.move(0, 0);
          await expect(shell.getByRole('navigation', { name: 'Application' })).toBeVisible();
          shots[name] = await shell.screenshot({ animations: 'disabled' });
          await page.close();
        }
        await expectIdentical(testInfo, `app-shell-narrow-${label}`, shots['react'], shots['angular']);
      });

      test('keyboard focus on checkbox, radio, toggle and segment looks identical', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          // Tab from just before, so the browser shows keyboard focus (:focus-visible).
          for (const control of [
            '#choices input[type=checkbox]:not([role])',
            '#choices input[type=radio]:checked',
            '#choices [role=switch]',
            '#segments input:checked',
          ]) {
            await page
              .locator(control)
              .first()
              .evaluate((input) => input.focus());
            await page.keyboard.press('Shift+Tab');
            await page.keyboard.press('Tab');
            shots[`${name}-${control}`] = await page
              .locator(control.split(' ')[0])
              .screenshot({ animations: 'disabled' });
          }
          await page.close();
        }
        for (const control of Object.keys(shots).filter((key) => key.startsWith('react-'))) {
          const key = control.slice('react-'.length);
          await expectIdentical(
            testInfo,
            `focus-${key.replace(/\W+/g, '-')}-${label}`,
            shots[control],
            shots[`angular-${key}`],
          );
        }
      });

      test('tree, toolbar and accordion look identical with keyboard focus', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          // Open "Invoices" and focus its child by keyboard.
          await page.getByRole('treeitem', { name: 'Validate order' }).focus();
          await page.keyboard.press('ArrowDown');
          await page.keyboard.press('ArrowRight');
          await page.keyboard.press('ArrowRight');
          await expect(page.getByRole('treeitem', { name: 'Create PDF' })).toBeFocused();
          shots[`${name}-trees`] = await page.locator('#trees').screenshot({ animations: 'disabled' });
          await page.getByRole('button', { name: 'Zoom in' }).focus();
          await page.keyboard.press('ArrowRight');
          shots[`${name}-toolbars`] = await page.locator('#toolbars').screenshot({ animations: 'disabled' });
          await page.getByRole('button', { name: 'Network' }).focus();
          await page.keyboard.press('Shift+Tab');
          await page.keyboard.press('Tab');
          shots[`${name}-disclosures`] = await page.locator('#disclosures').screenshot({ animations: 'disabled' });
          await page.getByRole('row', { name: 'Healthy' }).focus();
          await page.keyboard.press('ArrowRight');
          await page.keyboard.press('Space');
          await expect(page.getByRole('row', { name: 'Needs attention' })).toHaveAttribute(
            'data-focus-visible',
            'true',
          );
          shots[`${name}-tag-groups`] = await page.locator('#tag-groups').screenshot({ animations: 'disabled' });
          await page.close();
        }
        for (const key of ['trees', 'toolbars', 'disclosures', 'tag-groups']) {
          await expectIdentical(testInfo, `${key}-focus-${label}`, shots[`react-${key}`], shots[`angular-${key}`]);
        }
      });

      test('table and tabs look identical when sorted, expanded, paged and focused', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          await page.getByRole('button', { name: 'Name' }).click();
          await page.getByRole('button', { name: 'Values of api-key' }).click();
          await page.getByRole('button', { name: 'Next page' }).click();
          // Keyboard focus on the details button of the next row (Tab from the one before).
          await page.getByRole('button', { name: 'Values of api-key' }).focus();
          await page.getByRole('button', { name: 'Values of db-password' }).focus();
          await page.keyboard.press('Shift+Tab');
          await page.keyboard.press('Tab');
          await page.mouse.move(0, 0);
          shots[`${name}-table`] = await page.locator('#table').screenshot({ animations: 'disabled' });
          await page.getByRole('tab', { name: 'Overview' }).focus();
          await page.keyboard.press('ArrowRight');
          await expect(page.getByRole('tab', { name: 'Secrets' })).toBeFocused();
          shots[`${name}-tabs`] = await page.locator('#tabs').screenshot({ animations: 'disabled' });
          await page.close();
        }
        for (const key of ['table', 'tabs']) {
          await expectIdentical(
            testInfo,
            `${key}-interactive-${label}`,
            shots[`react-${key}`],
            shots[`angular-${key}`],
          );
        }
      });

      test('keyboard focus on the env switcher and an env summary looks identical', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          const radio = page
            .locator('#environments')
            .getByRole('radiogroup', { name: 'Environment', exact: true })
            .getByRole('radio')
            .first();
          await radio.focus();
          await page.keyboard.press('ArrowRight');
          await page.keyboard.press('ArrowRight');
          await page.keyboard.press('Tab');
          await expect(
            page
              .locator('#environments')
              .getByRole('radiogroup', { name: 'Environment of the copy' })
              .getByRole('radio', { checked: true }),
          ).toBeFocused();
          await page.keyboard.press('Tab');
          shots[name] = await page.locator('#environments').screenshot({ animations: 'disabled' });
          await page.close();
        }
        await expectIdentical(testInfo, `environments-focus-${label}`, shots['react'], shots['angular']);
      });

      test('overlays look identical: menu, modal, command palette, popover, tooltip', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          await fitWindowToPage(page);
          // CDK overlays keep half pixels, React Aria rounds: start the triggers on a whole pixel.
          await alignToWholePixel(page, '#overlays');

          await page.locator('#menu-trigger').click();
          shots[`${name}-menu`] = await page.getByRole('menu').screenshot({ animations: 'disabled' });
          await page.keyboard.press('ArrowDown');
          shots[`${name}-menu-keyboard`] = await page.getByRole('menu').screenshot({ animations: 'disabled' });
          await page.keyboard.press('Escape');

          await page.getByRole('button', { name: 'Add certificate' }).click();
          shots[`${name}-modal-form`] = await page.getByRole('dialog').screenshot({ animations: 'disabled' });
          await page.keyboard.press('Escape');
          await expect(page.getByRole('dialog')).toHaveCount(0);
          await page.getByRole('button', { name: 'Restart Test' }).click();
          shots[`${name}-modal-confirm`] = await page.getByRole('dialog').screenshot({ animations: 'disabled' });
          await page.keyboard.press('Escape');
          await expect(page.getByRole('dialog')).toHaveCount(0);
          await page.getByRole('button', { name: 'Command palette' }).click();
          const palette = page.getByRole('dialog', { name: 'Command palette' });
          shots[`${name}-command-palette`] = await palette.screenshot({ animations: 'disabled' });
          await page.keyboard.type('go');
          await page.keyboard.press('ArrowDown');
          shots[`${name}-command-palette-filtered`] = await palette.screenshot({ animations: 'disabled' });
          await page.keyboard.press('Escape');
          await expect(page.getByRole('dialog')).toHaveCount(0);

          await page.locator('#popover-trigger').click();
          shots[`${name}-popover`] = await page.getByRole('dialog').screenshot({ animations: 'disabled' });
          await page.keyboard.press('Escape');
          // Wait until the popover has closed and given focus back, or Tab may still land inside it (slow CI).
          await expect(page.getByRole('dialog')).toHaveCount(0);
          await expect(page.locator('#popover-trigger')).toBeFocused();
          await page.keyboard.press('Tab');
          await expect(page.locator('#tooltip-trigger')).toBeFocused();
          shots[`${name}-tooltip`] = await page.getByRole('tooltip').screenshot({ animations: 'disabled' });
          await page.close();
        }
        for (const key of [
          'menu',
          'menu-keyboard',
          'modal-form',
          'modal-confirm',
          'command-palette',
          'command-palette-filtered',
          'popover',
          'tooltip',
        ]) {
          await expectIdentical(testInfo, `${key}-${label}`, shots[`react-${key}`], shots[`angular-${key}`]);
        }
      });

      test('open menus with groups and submenus look identical', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          await fitWindowToPage(page);
          await alignToWholePixel(page, '#menus');
          const button = (label: string) => page.locator('#menus').getByRole('button', { name: label });
          await button('View').click();
          shots[`${name}-view`] = await page.getByRole('menu').screenshot({ animations: 'disabled' });
          await page.keyboard.press('Escape');
          await expect(page.getByRole('menu')).toHaveCount(0);
          await button('File').click();
          await page.keyboard.press('ArrowDown');
          await page.keyboard.press('ArrowRight');
          await expect(page.getByRole('menuitem', { name: 'CSV' })).toBeFocused();
          shots[`${name}-file`] = await page.getByRole('menu').first().screenshot({ animations: 'disabled' });
          shots[`${name}-submenu`] = await page.getByRole('menu').last().screenshot({ animations: 'disabled' });
          await page.close();
        }
        for (const key of ['file', 'submenu', 'view']) {
          await expectIdentical(testInfo, `menu-${key}-${label}`, shots[`react-${key}`], shots[`angular-${key}`]);
        }
      });

      test('open drawers look identical', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          for (const button of ['Message details', 'Adapter settings']) {
            await page.getByRole('button', { name: button }).click();
            shots[`${name}-${button}`] = await page.getByRole('dialog').screenshot({ animations: 'disabled' });
            await page.keyboard.press('Escape');
            await expect(page.getByRole('dialog')).toHaveCount(0);
          }
          await page.close();
        }
        for (const button of ['Message details', 'Adapter settings']) {
          await expectIdentical(
            testInfo,
            `drawer-${button}-${label}`,
            shots[`react-${button}`],
            shots[`angular-${button}`],
          );
        }
      });

      test('open select looks identical', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          await fitWindowToPage(page);
          await alignToWholePixel(page, '#select-filled');
          await selectTrigger(page, 'select-filled').click();
          await page.getByRole('listbox').waitFor();
          await page.mouse.move(0, 0); // no hover on an option
          // Trigger + popup together, with some room for the popup's shadow.
          const trigger = (await page.locator('#select-filled').boundingBox())!;
          const popup = (await page.getByRole('listbox').boundingBox())!;
          shots[name] = await page.screenshot({
            animations: 'disabled',
            clip: {
              x: Math.floor(trigger.x - 8),
              y: Math.floor(trigger.y - 8),
              width: Math.ceil(trigger.width + 16),
              height: Math.ceil(popup.y + popup.height - trigger.y + 32),
            },
          });
          await page.close();
        }
        await expectIdentical(testInfo, `select-open-${label}`, shots['react'], shots['angular']);
      });

      test('open combobox looks identical', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          await fitWindowToPage(page);
          // The field itself: it sits below a label with a fractional line height.
          await alignToWholePixel(page, '#comboboxes input');
          const input = page.locator('#comboboxes').getByRole('combobox').first();
          await input.click();
          await page.keyboard.type('fr');
          await page.keyboard.press('ArrowDown');
          await page.getByRole('listbox').waitFor();
          await page.mouse.move(0, 0);
          const field = (await input.locator('..').boundingBox())!;
          const popup = (await page.getByRole('listbox').boundingBox())!;
          shots[name] = await page.screenshot({
            animations: 'disabled',
            caret: 'hide',
            clip: {
              x: Math.floor(field.x - 8),
              y: Math.floor(field.y - 8),
              width: Math.ceil(field.width + 16),
              height: Math.ceil(popup.y + popup.height - field.y + 32),
            },
          });
          await page.close();
        }
        await expectIdentical(testInfo, `combobox-open-${label}`, shots['react'], shots['angular']);
      });
    });
  }
}
