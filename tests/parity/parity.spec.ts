import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const apps = {
  react: 'http://localhost:5174',
  angular: 'http://localhost:4300',
};

async function open(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await page.locator('#buttons').waitFor();
  await page.evaluate(() => document.fonts.ready);
}

/**
 * Waits until a combobox can open its list. React Aria builds its collection a moment after the first render; keys
 * typed before that find no options, and the list stays closed.
 */
async function comboboxReady(page: Page, input: Locator): Promise<void> {
  await input.focus();
  await expect(async () => {
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('option').first()).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('option')).toHaveCount(0);
}

/** The element that opens a select. React puts the id on the trigger itself, Angular on the <ff-select> host. */
function selectTrigger(page: Page, id: string) {
  return page.locator(`#${id}[aria-haspopup], #${id} [aria-haspopup]`);
}

/**
 * Makes the window as tall as the page, so nothing scrolls. On a scrollable page the CDK overlay (fixed) and
 * React Aria's popover (absolute) are composited differently, which changes the anti-aliasing of a few pixels.
 */
async function fitWindowToPage(page: Page): Promise<void> {
  // The feed loads more when its end shows, which a page-tall window does: load it first, or the page grows after.
  await page.locator('#feeds').scrollIntoViewIfNeeded();
  await expect(page.locator('#feeds [role=status]')).toHaveText('All 8 loaded');
  await page.evaluate(() => window.scrollTo(0, 0));
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  // Some room to spare: alignToWholePixel may push the page down by up to a pixel.
  await page.setViewportSize({ width: page.viewportSize()!.width, height: height + 16 });
}

/**
 * Moves the page down by a fraction of a pixel so the element starts on a whole pixel.
 * React Aria rounds popover positions and the CDK does not, so on a sub-pixel trigger the open popups
 * would differ by less than a pixel: invisible, but enough to change anti-aliasing.
 */
async function alignToWholePixel(page: Page, selector: string): Promise<void> {
  await page.evaluate((selector) => {
    const y = document.querySelector(selector)!.getBoundingClientRect().y;
    const fraction = y - Math.floor(y);
    if (fraction > 0) document.querySelector('main')!.style.marginTop = `${1 - fraction}px`;
  }, selector);
}

/** Compares two screenshots; attaches both and a diff image to the report when they differ. */
async function expectIdentical(testInfo: TestInfo, name: string, react: Buffer, angular: Buffer): Promise<void> {
  const a = PNG.sync.read(react);
  const b = PNG.sync.read(angular);
  await testInfo.attach(`${name}-react.png`, { body: react, contentType: 'image/png' });
  await testInfo.attach(`${name}-angular.png`, { body: angular, contentType: 'image/png' });
  expect({ width: b.width, height: b.height }, `${name}: size`).toEqual({ width: a.width, height: a.height });

  const diff = new PNG({ width: a.width, height: a.height });
  const differentPixels = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
  if (differentPixels > 0) {
    const diffPng = PNG.sync.write(diff);
    await testInfo.attach(`${name}-diff.png`, { body: diffPng, contentType: 'image/png' });
    // Also as plain files, easy to open: test-results/<test>/<name>-{react,angular,diff}.png
    writeFileSync(testInfo.outputPath(`${name}-react.png`), react);
    writeFileSync(testInfo.outputPath(`${name}-angular.png`), angular);
    writeFileSync(testInfo.outputPath(`${name}-diff.png`), diffPng);
  }
  expect(differentPixels, `${name}: different pixels`).toBe(0);
}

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
        await expectIdentical(testInfo, `buttons-${label}`, shots['react']!, shots['angular']!);
      });

      test('closed selects look identical', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          shots[name] = await page.locator('#selects').screenshot({ animations: 'disabled' });
          await page.close();
        }
        await expectIdentical(testInfo, `selects-${label}`, shots['react']!, shots['angular']!);
      });

      test('text fields look identical', async ({ browser }, testInfo) => {
        const shots: Record<string, Buffer> = {};
        for (const [name, url] of Object.entries(apps)) {
          const page = await browser.newPage();
          await open(page, `${url}${query}`);
          shots[name] = await page.locator('#fields').screenshot({ animations: 'disabled' });
          await page.close();
        }
        await expectIdentical(testInfo, `fields-${label}`, shots['react']!, shots['angular']!);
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
        await expectIdentical(testInfo, `fields-focus-${label}`, shots['react']!, shots['angular']!);
      });

      for (const section of [
        'icon-buttons',
        'search',
        'choices',
        'segments',
        'button-extras',
        'status',
        'banners',
        'toasts',
        'meters',
        'empty',
        'files',
        'cards',
        'table',
        'tabs',
        'disclosures',
        'toolbars',
        'trees',
        'data-grids',
        'number-fields',
        'sliders',
        'split-views',
        'pane-layouts',
        'document-tabs',
        'reorder-lists',
        'date-pickers',
        'feeds',
        'tag-groups',
        'environments',
        'comboboxes',
        'page-headers',
        'layout',
      ]) {
        test(`${section} look identical`, async ({ browser }, testInfo) => {
          const shots: Record<string, Buffer> = {};
          for (const [name, url] of Object.entries(apps)) {
            const page = await browser.newPage();
            await open(page, `${url}${query}`);
            shots[name] = await page.locator(`#${section}`).screenshot({ animations: 'disabled' });
            await page.close();
          }
          await expectIdentical(testInfo, `${section}-${label}`, shots['react']!, shots['angular']!);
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
        await expectIdentical(testInfo, `app-shell-${label}`, shots['react']!, shots['angular']!);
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
        await expectIdentical(testInfo, `app-shell-narrow-${label}`, shots['react']!, shots['angular']!);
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
              .locator(control.split(' ')[0]!)
              .screenshot({ animations: 'disabled' });
          }
          await page.close();
        }
        for (const control of Object.keys(shots).filter((key) => key.startsWith('react-'))) {
          const key = control.slice('react-'.length);
          await expectIdentical(
            testInfo,
            `focus-${key.replace(/\W+/g, '-')}-${label}`,
            shots[control]!,
            shots[`angular-${key}`]!,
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
          await expectIdentical(testInfo, `${key}-focus-${label}`, shots[`react-${key}`]!, shots[`angular-${key}`]!);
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
            shots[`react-${key}`]!,
            shots[`angular-${key}`]!,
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
        await expectIdentical(testInfo, `environments-focus-${label}`, shots['react']!, shots['angular']!);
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
          await expectIdentical(testInfo, `${key}-${label}`, shots[`react-${key}`]!, shots[`angular-${key}`]!);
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
        await expectIdentical(testInfo, `select-open-${label}`, shots['react']!, shots['angular']!);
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
        await expectIdentical(testInfo, `combobox-open-${label}`, shots['react']!, shots['angular']!);
      });
    });
  }
}

/**
 * Density must really change the sizes. Parity alone can't see this: if density broke in the shared
 * styles, both frameworks would still look the same.
 */
for (const [name, url] of Object.entries(apps)) {
  test(`${name}: comfortable density makes controls larger`, async ({ page }) => {
    const heights: Record<string, { button: number; select: number }> = {};
    for (const density of densities) {
      await open(page, `${url}?density=${density}`);
      heights[density] = {
        button: (await page.locator('#buttons button').nth(1).boundingBox())!.height,
        select: (await selectTrigger(page, 'select-filled').boundingBox())!.height,
      };
    }
    expect(heights).toEqual({ compact: { button: 32, select: 32 }, comfortable: { button: 44, select: 44 } });
  });

  test(`${name}: body text and code render in the design fonts`, async ({ page }) => {
    await open(page, url);
    const fonts = await page.evaluate(() => {
      // The font named first in the CSS, but only if the browser actually loaded it.
      const rendered = (selector: string): string => {
        const family = getComputedStyle(document.querySelector(selector)!)
          .fontFamily.split(',')[0]!
          .replaceAll('"', '');
        const loaded = [...document.fonts].some(
          (font) => font.family.replaceAll('"', '') === family && font.status === 'loaded',
        );
        return loaded ? family : `${family} (not loaded)`;
      };
      return { body: rendered('main p'), code: rendered('main code') };
    });
    expect(fonts).toEqual({ body: 'Inter', code: 'JetBrains Mono' });
  });

  test(`${name}: comfortable density uses the heading font and, in light only, the surface tint`, async ({ page }) => {
    const looks: Record<string, { heading: string; surface: string }> = {};
    for (const query of ['?density=compact', '?density=comfortable', '?density=comfortable&theme=dark']) {
      await open(page, `${url}${query}`);
      looks[query] = await page.evaluate(() => ({
        // The font that actually rendered: named first in the CSS *and* loaded.
        heading: (() => {
          const family = getComputedStyle(document.querySelector('h1')!).fontFamily.split(',')[0]!.replaceAll('"', '');
          const loaded = [...document.fonts].some(
            (font) => font.family.replaceAll('"', '') === family && font.status === 'loaded',
          );
          return loaded ? family : `${family} (not loaded)`;
        })(),
        surface: getComputedStyle(
          document.querySelector('#select-filled[aria-haspopup], #select-filled [aria-haspopup]')!,
        ).backgroundColor,
      }));
    }
    expect(looks['?density=compact']).toEqual({ heading: 'Inter', surface: 'rgb(255, 255, 255)' });
    expect(looks['?density=comfortable']).toEqual({ heading: 'Poppins', surface: 'rgb(255, 253, 245)' });
    expect(looks['?density=comfortable&theme=dark']!.heading).toBe('Poppins');
    expect(looks['?density=comfortable&theme=dark']!.surface).not.toBe('rgb(255, 253, 245)');
  });
}

/** Behaviour that must be the same in both frameworks. */
for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: select keyboard behaviour`, () => {
    test('opens with Enter, moves with arrows, selects with Enter, closes with Escape', async ({ page }) => {
      await open(page, url);
      const trigger = selectTrigger(page, 'select-placeholder');
      await trigger.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('listbox')).toBeVisible();

      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('listbox')).toBeHidden();
      await expect(trigger).toContainText('Last hour');

      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('listbox')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('listbox')).toBeHidden();
      await expect(trigger).toBeFocused();
    });

    test('skips disabled options', async ({ page }) => {
      await open(page, url);
      const trigger = selectTrigger(page, 'select-placeholder');
      await trigger.focus();
      await page.keyboard.press('Enter');
      await page.keyboard.press('End');
      await page.keyboard.press('Enter');
      await expect(trigger).not.toContainText('Last 7 days');
    });

    test('disabled select cannot be opened', async ({ page }) => {
      await open(page, url);
      await selectTrigger(page, 'select-disabled').click({ force: true });
      await expect(page.getByRole('listbox')).toBeHidden();
    });
  });
}

/** A form field connects its label and message to the control, the same way in both frameworks. */
for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: form field`, () => {
    test('clicking the label focuses the control', async ({ page }) => {
      await open(page, url);
      await page.locator('#fields label').first().click();
      await expect(page.locator('#fields input').first()).toBeFocused();
    });

    test('screen readers get the label, help text, error and required state', async ({ page }) => {
      await open(page, url);
      const name = page.locator('#fields input').first();
      await expect(name).toHaveAccessibleName('Name');
      await expect(name).toHaveAccessibleDescription('Lowercase letters, numbers and dashes.');
      await expect(name).toHaveAttribute('aria-required', 'true');
      await expect(name).not.toHaveAttribute('aria-invalid');

      const invalid = page.locator('#fields input').nth(1);
      await expect(invalid).toHaveAttribute('aria-invalid', 'true');
      await expect(invalid).toHaveAccessibleDescription('Use only lowercase letters, numbers and dashes.');
    });

    test('textareas keep their initial text', async ({ page }) => {
      await open(page, url);
      await expect(page.locator('#fields textarea').nth(1)).toHaveValue('abc');
      await expect(page.locator('#fields textarea').nth(2)).toHaveValue('Read-only note');
    });

    test('a disabled control mutes its label', async ({ page }) => {
      await open(page, url);
      const labels = page.locator('#fields label');
      const enabled = await labels.first().evaluate((label) => getComputedStyle(label).color);
      const disabled = await labels.nth(2).evaluate((label) => getComputedStyle(label).color);
      await expect(page.locator('#fields input').nth(2)).toBeDisabled();
      expect(disabled).not.toBe(enabled);
    });
  });
}

/** Checkbox, radio, toggle, segmented control, search and icon button behave the same in both frameworks. */
for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: choice controls`, () => {
    test('clicking a label toggles its checkbox, Space toggles it back', async ({ page }) => {
      await open(page, url);
      const checkbox = page.getByRole('checkbox', { name: 'Unchecked' });
      await page.getByText('Unchecked', { exact: true }).click();
      await expect(checkbox).toBeChecked();
      await page.keyboard.press('Space');
      await expect(checkbox).not.toBeChecked();
    });

    test('indeterminate and disabled checkboxes', async ({ page }) => {
      await open(page, url);
      await expect(page.getByRole('checkbox', { name: 'Indeterminate' })).toHaveJSProperty('indeterminate', true);
      await expect(page.getByRole('checkbox', { name: 'Disabled checked' })).toBeDisabled();
      await expect(page.getByRole('checkbox', { name: 'Disabled checked' })).toBeChecked();
    });

    test('a toggle is a switch', async ({ page }) => {
      await open(page, url);
      const toggle = page.getByRole('switch', { name: 'Notifications' });
      await expect(toggle).not.toBeChecked();
      await page.getByText('Notifications', { exact: true }).click();
      await expect(toggle).toBeChecked();
    });

    test('arrow keys move the selection in a radio group, skipping disabled radios', async ({ page }) => {
      await open(page, url);
      const group = page.getByRole('radiogroup', { name: 'Environment' }).first();
      await group.getByRole('radio', { name: 'Test' }).focus();
      await page.keyboard.press('ArrowDown');
      await expect(group.getByRole('radio', { name: 'Acceptance' })).toBeChecked();
      await expect(group.getByRole('radio', { name: 'Acceptance' })).toBeFocused();
      await expect(group.getByRole('radio', { name: 'Test' })).not.toBeChecked();

      const disabled = page.getByRole('radiogroup', { name: 'Environment' }).nth(1);
      await expect(disabled.getByRole('radio', { name: 'Test' })).toBeDisabled();
    });

    test('a segmented control is a radio group', async ({ page }) => {
      await open(page, url);
      const period = page.getByRole('radiogroup', { name: 'Period' });
      await expect(period.getByRole('radio', { name: 'Day' })).toBeChecked();
      await period.getByText('Week').click();
      await expect(period.getByRole('radio', { name: 'Week' })).toBeChecked();
      await page.keyboard.press('ArrowRight');
      await expect(period.getByRole('radio', { name: 'Month' })).toBeChecked();
    });
  });

  test.describe(`${name}: search and icon button`, () => {
    test('typing shows the clear button; it clears and keeps focus', async ({ page }) => {
      await open(page, url);
      const search = page.locator('#search input').first();
      await expect(page.locator('#search').getByRole('button', { name: 'Clear search' })).toHaveCount(1);
      await search.fill('frank');
      await expect(page.locator('#search').getByRole('button', { name: 'Clear search' })).toHaveCount(2);
      await page.locator('#search').getByRole('button', { name: 'Clear search' }).first().click();
      await expect(search).toHaveValue('');
      await expect(search).toBeFocused();
    });

    test('Escape clears the search', async ({ page }) => {
      await open(page, url);
      const search = page.locator('#search input').nth(1);
      await expect(search).toHaveValue('frank');
      await search.focus();
      await page.keyboard.press('Escape');
      await expect(search).toHaveValue('');
      await expect(search).toHaveAccessibleName('Search');
    });

    test('icon buttons have a name', async ({ page }) => {
      await open(page, url);
      await expect(page.locator('#icon-buttons').getByRole('button', { name: 'Settings' })).toHaveCount(12);
    });
  });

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

  test.describe(`${name}: layout`, () => {
    test('page sections are titled parts of the page; a vertical divider says so', async ({ page }) => {
      await open(page, url);
      const layout = page.locator('#layout');
      await expect(layout.getByRole('heading', { level: 2, name: 'Environments' })).toBeVisible();
      await expect(layout.getByRole('button', { name: 'Add environment' })).toBeVisible();
      await expect(layout.getByRole('separator')).toHaveCount(2);
      await expect(layout.locator('hr[aria-orientation=vertical]')).toHaveCount(1);
      // Stretched to the row's height (Tailwind's reset gives an <hr> no height).
      expect((await layout.locator('hr[aria-orientation=vertical]').boundingBox())!.height).toBeGreaterThan(20);
    });

    test('a title is not also the browser tooltip of the whole element', async ({ page }) => {
      await open(page, url);
      for (const id of ['cards', 'page-headers', 'layout', 'banners', 'toasts', 'empty']) {
        await expect(page.locator(`#${id} [title]`)).toHaveCount(0);
      }
    });
  });

  test.describe(`${name}: combobox`, () => {
    test('typing filters and highlights the first match; Enter picks it', async ({ page }) => {
      await open(page, url);
      const input = page.locator('#comboboxes').getByRole('combobox', { name: 'Application' }).first();
      await comboboxReady(page, input);
      await page.keyboard.type('fr');
      await expect(page.getByRole('option')).toHaveText(['Frank!Console', 'Frank!Flow']);
      await expect(input).toHaveAttribute('aria-expanded', 'true');
      const option = (name: string) => page.getByRole('option', { name });
      await expect(input).toHaveAttribute('aria-activedescendant', (await option('Frank!Console').getAttribute('id'))!);
      await page.keyboard.press('ArrowDown');
      await expect(input).toHaveAttribute('aria-activedescendant', (await option('Frank!Flow').getAttribute('id'))!);
      await page.keyboard.press('Enter');
      await expect(input).toHaveValue('Frank!Flow');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      await expect(input).toBeFocused();
    });

    test('the arrow keys and the chevron open the whole list on the chosen option', async ({ page }) => {
      await open(page, url);
      // CSS, not role: React Aria hides the other comboboxes from screen readers while a list is open.
      const input = page.locator('#comboboxes input').nth(1);
      await expect(input).toHaveValue('Ladybug');
      await comboboxReady(page, input);
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('option')).toHaveCount(8);
      await expect(input).toHaveAttribute(
        'aria-activedescendant',
        (await page.getByRole('option', { name: 'Ladybug' }).getAttribute('id'))!,
      );
      await page.keyboard.press('Escape');
      await expect(page.getByRole('option')).toHaveCount(0);
      await input.locator('..').locator('button').click();
      await expect(page.getByRole('option')).toHaveCount(8);
      await expect(input).toBeFocused();
    });

    test('Escape and leaving put back the chosen label; emptying clears the choice', async ({ page }) => {
      await open(page, url);
      // CSS, not role: React Aria hides the other comboboxes from screen readers while a list is open.
      const input = page.locator('#comboboxes input').nth(1);
      await input.click();
      await page.keyboard.press('End');
      await page.keyboard.type('xyz');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      await page.keyboard.press('Escape');
      await expect(input).toHaveValue('Ladybug');
      await page.keyboard.type('zz');
      await page.keyboard.press('Tab');
      await expect(input).toHaveValue('Ladybug');
      await input.fill('');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      await page.keyboard.press('Tab');
      await expect(input).toHaveValue('');
      await input.focus();
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('option', { selected: true })).toHaveCount(0);
    });

    test('Tab picks the highlighted option', async ({ page }) => {
      await open(page, url);
      const input = page.locator('#comboboxes input').first();
      await comboboxReady(page, input);
      await page.keyboard.type('brug');
      await expect(page.getByRole('option')).toHaveText(['Bewaarbrug', 'ZaakBrug']);
      await page.keyboard.press('Tab');
      await expect(input).toHaveValue('Bewaarbrug');
      await expect(input).not.toBeFocused();
    });

    test('a disabled option cannot be picked', async ({ page }) => {
      await open(page, url);
      const input = page.locator('#comboboxes').getByRole('combobox').first();
      await comboboxReady(page, input);
      await page.keyboard.type('legacy');
      await expect(page.getByRole('option', { name: 'Legacy app' })).toHaveAttribute('aria-disabled', 'true');
      await page.keyboard.press('Enter');
      await expect(input).toHaveValue('');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
    });

    test('a disabled combobox cannot be changed', async ({ page }) => {
      await open(page, url);
      await expect(page.locator('#comboboxes').getByRole('combobox').nth(2)).toBeDisabled();
    });
  });

  test.describe(`${name}: select in a form field`, () => {
    test('is named by its label and described by the message', async ({ page }) => {
      await open(page, url);
      const trigger = page.locator('#fields [aria-haspopup]').nth(1);
      await expect(trigger).toHaveAccessibleName('Choose an environment Environment');
      await expect(trigger).toHaveAccessibleDescription('Choose an environment.');
    });

    test('clicking the label focuses the select without opening it', async ({ page }) => {
      await open(page, url);
      await page.locator('#fields label', { hasText: 'Environment' }).first().click();
      await expect(page.locator('#fields [aria-haspopup]').first()).toBeFocused();
      await expect(page.getByRole('listbox')).toHaveCount(0);
    });
  });
}

/** Feedback, status and file upload behave the same in both frameworks. */
for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: feedback and status`, () => {
    test('a status badge reads as its label; the glyph is decoration', async ({ page }) => {
      await open(page, url);
      await expect(page.locator('#status').getByText('Needs attention').first()).toBeVisible();
      await expect(page.locator('#status [aria-hidden="true"]', { hasText: '▲' }).first()).toBeAttached();
    });

    test('error and warning banners are alerts, info and success are status', async ({ page }) => {
      await open(page, url);
      const banners = page.locator('#banners');
      await expect(banners.getByRole('alert')).toHaveCount(3);
      await expect(banners.getByRole('status')).toHaveCount(2);
      await expect(banners.getByRole('alert').last()).toContainText('Error: Certificate expired');
    });

    test('toasts appear in the notifications region and close', async ({ page }) => {
      await open(page, url);
      const region = page.getByRole('region', { name: 'Notifications' });
      await page.getByRole('button', { name: 'Show a success toast' }).click();
      await page.getByRole('button', { name: 'Show an error toast' }).click();
      await expect(region.getByText('Configuration applied')).toBeVisible();
      await expect(region.getByRole('alert')).toContainText('Deployment failed');
      await region.getByRole('alert').getByRole('button', { name: 'Close' }).click();
      await expect(region.getByRole('alert')).toHaveCount(0);
    });

    test('a progress meter tells its value and level', async ({ page }) => {
      await open(page, url);
      const meter = page.getByRole('meter', { name: 'Processor (CPU)' });
      await expect(meter).toHaveAttribute('aria-valuenow', '45');
      await expect(meter).toHaveAttribute('aria-valuetext', '45% of 500m, Comfortable');
      await expect(page.getByRole('meter', { name: 'Storage' })).toHaveAttribute(
        'aria-valuetext',
        '10 of 10 GiB, At limit',
      );
    });

    test('a loading button is busy and stays focusable', async ({ page }) => {
      await open(page, url);
      const saving = page.locator('#button-extras').getByRole('button', { name: 'Saving' });
      await expect(saving).toHaveAttribute('aria-busy', 'true');
      await expect(saving).toHaveAttribute('aria-disabled', 'true');
      await saving.focus();
      await expect(saving).toBeFocused();
    });

    test('a spinner is announced as loading', async ({ page }) => {
      await open(page, url);
      await expect(page.locator('#button-extras').getByRole('status').first()).toHaveText('Loading');
    });
  });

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
        data.items.add(new File(['x'], 'app.jar'));
        return data;
      });
      await area.dispatchEvent('dragenter', { dataTransfer: transfer });
      await expect.poll(() => area.evaluate((element) => getComputedStyle(element).borderColor)).not.toBe(before);
      await area.dispatchEvent('drop', { dataTransfer: transfer });
      await expect(page.getByRole('region', { name: 'Notifications' })).toContainText('Received app.jar');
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

/** Menus, dialogs and hints: the same keyboard and focus behaviour in both frameworks. */
for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: overlays`, () => {
    test('context menu: opens at the pointer and by keyboard, focuses the first item, gives focus back', async ({
      page,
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
      await page.keyboard.press('Shift+F10');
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
  });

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

  test.describe(`${name}: data display`, () => {
    test('a card has a heading; a key-value list is a description list', async ({ page }) => {
      await open(page, url);
      await expect(page.getByRole('heading', { name: 'Versions', level: 3 })).toBeVisible();
      const list = page.locator('#cards dl');
      await expect(list.getByRole('term').first()).toHaveText('Framework');
      await expect(list.getByRole('definition').first()).toContainText('10.3');
      await expect(list.getByRole('definition').first()).toContainText('Latest');
    });

    test('table: check marks read as words, the details button opens a row below', async ({ page }) => {
      await open(page, url);
      const table = page.locator('#table table').first();
      await expect(table.getByRole('columnheader', { name: 'Acceptance' })).toBeVisible();
      const row = table.getByRole('row', { name: /legacy-token/ });
      await expect(row).toContainText('Yes');
      await expect(row).toContainText('No');
      await expect(row).toContainText('Not used');

      const button = page.getByRole('button', { name: 'Values of db-password' });
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await button.press('Enter');
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      const details = page.locator(`#${await button.getAttribute('aria-controls')}`);
      await expect(details).toContainText('No value set');
      await expect(details.getByRole('button', { name: 'Add' })).toHaveCount(2);
      await button.press('Space');
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await expect(page.getByText('No value set')).toHaveCount(0);
      await expect(button).toBeFocused();
    });

    test('table: a sortable header is a button and tells the order', async ({ page }) => {
      await open(page, url);
      const header = page.locator('#table th').filter({ hasText: 'Name' });
      const names = page.locator('#table tbody td:nth-child(2) >> visible=true');
      await expect(header).toHaveAttribute('aria-sort', 'ascending');
      await expect(names.first()).toHaveText('api-key');
      await header.getByRole('button', { name: 'Name' }).press('Enter');
      await expect(header).toHaveAttribute('aria-sort', 'descending');
      await expect(names.first()).toHaveText('smtp-user');
    });

    test('filters: the search and the selects narrow the table', async ({ page }) => {
      await open(page, url);
      await expect(page.getByRole('group', { name: 'Filters' })).toBeVisible();
      await page.getByRole('searchbox', { name: 'Search secrets' }).fill('db');
      await expect(
        page
          .locator('#table tbody')
          .first()
          .getByRole('button', { name: /^Values of/ }),
      ).toHaveCount(1);
      await page.getByRole('searchbox', { name: 'Search secrets' }).fill('');
      // React Aria's trigger is a button, Angular Aria's a combobox: both have aria-haspopup.
      await page.getByRole('group', { name: 'Filters' }).locator('[aria-haspopup]').first().click();
      await page.getByRole('option', { name: 'Production' }).click();
      await expect(page.getByRole('button', { name: /^Values of/ })).toHaveCount(1);
      await expect(page.getByRole('button', { name: 'Values of smtp-user' })).toBeVisible();
    });

    test('pagination: tells the rows shown; the buttons stay focusable at the ends', async ({ page }) => {
      await open(page, url);
      const nav = page.getByRole('navigation', { name: 'Pagination' });
      await expect(nav).toContainText('1–25 of 312');
      const previous = nav.getByRole('button', { name: 'Previous page' });
      await expect(previous).toHaveAttribute('aria-disabled', 'true');
      await nav.getByRole('button', { name: 'Next page' }).click();
      await expect(nav).toContainText('26–50 of 312');
      await expect(nav).toContainText('Page 2 of 13');
      await expect(previous).not.toHaveAttribute('aria-disabled');
      await previous.click();
      await expect(previous).toBeFocused();
      await expect(previous).toHaveAttribute('aria-disabled', 'true');
    });

    test('tabs: arrows select and skip disabled tabs, Home and End, Tab goes to the panel', async ({ page }) => {
      await open(page, url);
      const list = page.getByRole('tablist', { name: 'Application' });
      await expect(list.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
      await expect(list.getByRole('tab', { name: 'Logs' })).toHaveAttribute('aria-disabled', 'true');
      await list.getByRole('tab', { name: 'Overview' }).focus();
      await page.keyboard.press('ArrowRight');
      await expect(list.getByRole('tab', { name: 'Secrets' })).toBeFocused();
      await expect(list.getByRole('tab', { name: 'Secrets' })).toHaveAttribute('aria-selected', 'true');
      await expect(page.locator('#tabs').getByRole('tabpanel')).toHaveText('Secrets and their values per environment.');
      await page.keyboard.press('End');
      await expect(list.getByRole('tab', { name: 'Certificates' })).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(list.getByRole('tab', { name: 'Overview' })).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await expect(list.getByRole('tab', { name: 'Certificates' })).toBeFocused();
      await page.keyboard.press('Home');
      await expect(list.getByRole('tab', { name: 'Overview' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.locator('#tabs').getByRole('tabpanel', { name: 'Overview' })).toBeFocused();
      await list.getByRole('tab', { name: 'Logs' }).click({ force: true });
      await expect(page.locator('#tabs').getByRole('tabpanel')).toHaveText('Health and versions of the application.');
    });
  });

  test.describe(`${name}: tag group`, () => {
    test('selectable: one Tab stop, arrows wrap and skip disabled tags, Space, Enter and a click select', async ({
      page,
    }) => {
      await open(page, url);
      const grid = page.getByRole('grid', { name: 'Status' });
      const tag = (name: string) => grid.getByRole('row', { name });
      await expect(grid).toHaveAttribute('aria-multiselectable', 'true');
      await expect(tag('Healthy')).toHaveAttribute('aria-selected', 'true');
      await expect(tag('Nothing deployed')).toHaveAttribute('aria-disabled', 'true');
      await tag('Healthy').focus();
      await page.keyboard.press('ArrowRight');
      await expect(tag('Needs attention')).toBeFocused();
      await page.keyboard.press('End');
      await expect(tag('Failed')).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(tag('Healthy')).toBeFocused();
      await page.keyboard.press('ArrowUp');
      await expect(tag('Failed')).toBeFocused();
      await page.keyboard.press('Space');
      await expect(tag('Failed')).toHaveAttribute('aria-selected', 'true');
      await page.keyboard.press('Enter');
      await expect(tag('Failed')).toHaveAttribute('aria-selected', 'false');
      await tag('Needs attention').click();
      await expect(tag('Needs attention')).toHaveAttribute('aria-selected', 'true');
      // One Tab stop: Tab goes on to the next group, Shift+Tab comes back to the tag used last.
      await page.keyboard.press('Tab');
      await expect(page.getByRole('grid', { name: 'Labels' }).getByRole('row').first()).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(tag('Needs attention')).toBeFocused();
    });

    test('removable: Delete and Backspace remove, focus moves on; the cross is not a Tab stop', async ({ page }) => {
      await open(page, url);
      const grid = page.getByRole('grid', { name: 'Labels' });
      const tag = (name: string) => grid.getByRole('row', { name });
      await expect(tag('api').getByRole('button', { name: 'Remove api' })).toHaveAttribute('tabindex', '-1');
      await tag('orders').focus();
      await page.keyboard.press('Delete');
      await expect(tag('orders')).toHaveCount(0);
      await expect(tag('deprecated')).toBeFocused();
      await page.keyboard.press('End');
      await page.keyboard.press('Backspace');
      await expect(tag('internal')).toHaveCount(0);
      await expect(tag('deprecated')).toBeFocused();
      await tag('api').getByRole('button', { name: 'Remove api' }).click();
      await expect(tag('api')).toHaveCount(0);
      await expect(tag('deprecated')).toBeFocused();
      await page.keyboard.press('Delete');
      const empty = page.getByRole('group', { name: 'Labels' });
      await expect(empty).toHaveText('No labels');
      await expect(empty).toBeFocused();
    });
  });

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

  test.describe(`${name}: split view`, () => {
    test('the separator resizes with arrows, Home, End and Enter, and by dragging', async ({ page }) => {
      await open(page, url);
      const view = page.locator('#split-views');
      const separator = view.getByRole('separator', { name: 'Adapters' });
      await expect(separator).toHaveAttribute('aria-orientation', 'vertical');
      const start = view.locator('[id$=start]');
      await expect(separator).toHaveAttribute('aria-controls', (await start.getAttribute('id'))!);
      await separator.focus();
      for (const [key, value] of [
        ['ArrowRight', '35'],
        ['ArrowLeft', '30'],
        ['ArrowUp', '30'],
        ['Home', '10'],
        ['End', '90'],
        ['Enter', '10'],
        ['Enter', '90'],
      ]) {
        await page.keyboard.press(key);
        await expect(separator).toHaveAttribute('aria-valuenow', value);
      }
      const box = (await separator.boundingBox())!;
      const root = (await view.locator('> *').boundingBox())!;
      await page.mouse.move(box.x + 0.5, box.y + 40);
      await page.mouse.down();
      await page.mouse.move(root.x + root.width / 2, box.y + 40, { steps: 4 });
      await expect(separator).toHaveAttribute('data-dragging', 'true');
      await page.mouse.up();
      await expect(separator).toHaveAttribute('aria-valuenow', '50');
      await expect(separator).not.toHaveAttribute('data-dragging', 'true');
      expect(Math.round((await start.boundingBox())!.width)).toBe(Math.round(root.width / 2));
    });
  });

  test.describe(`${name}: pane layout`, () => {
    test('a pane resizes and collapses from its separator, and opens again from its strip', async ({ page }) => {
      // Catches a render loop (React logs "Maximum update depth exceeded") that leaves the page looking fine.
      const errors: string[] = [];
      page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
      await open(page, url);
      const view = page.locator('#pane-layouts');
      const separator = view.getByRole('separator', { name: 'Adapters' });
      await expect(separator).toHaveAttribute('aria-valuenow', '200');
      await separator.focus();
      for (const [key, value] of [
        ['ArrowRight', '216'],
        ['ArrowLeft', '200'],
        ['ArrowUp', '200'],
        ['Home', '160'],
        ['End', '320'],
      ]) {
        await page.keyboard.press(key);
        await expect(separator).toHaveAttribute('aria-valuenow', value);
      }
      const panel = view.getByRole('region', { name: 'Adapters' });
      await expect(panel).toBeVisible();
      // Enter collapses: focus goes to the strip, in the spot the collapse button was.
      await page.keyboard.press('Enter');
      await expect(panel).toBeHidden();
      await expect(separator).toHaveCount(0);
      const strip = view.getByRole('button', { name: 'Show Adapters' });
      await expect(strip).toBeFocused();
      await expect(strip).toHaveAttribute('aria-expanded', 'false');
      // Enter on the strip opens it at the width it had; focus goes to the collapse button.
      await page.keyboard.press('Enter');
      await expect(panel).toBeVisible();
      await expect(view.getByRole('button', { name: 'Hide Adapters' })).toBeFocused();
      await expect(separator).toHaveAttribute('aria-valuenow', '320');
      expect(Math.round((await panel.boundingBox())!.width)).toBe(320);
      expect(errors.filter((text) => text.includes('Maximum update depth'))).toEqual([]);
    });

    test('dragging snaps a pane closed past half its minimum, and dragging the strip opens it', async ({ page }) => {
      await open(page, url);
      const view = page.locator('#pane-layouts');
      await view.scrollIntoViewIfNeeded();
      const layout = (await view.locator('> *').boundingBox())!;
      const separator = view.getByRole('separator', { name: 'Adapters' });
      const box = (await separator.boundingBox())!;
      const y = box.y + 100;
      await page.mouse.move(box.x + 0.5, y);
      await page.mouse.down();
      await page.mouse.move(layout.x + 120, y, { steps: 4 });
      await expect(separator).toHaveAttribute('aria-valuenow', '160');
      await expect(separator).toHaveAttribute('data-dragging', 'true');
      await page.mouse.move(layout.x + 40, y, { steps: 4 });
      await page.mouse.up();
      const strip = view.getByRole('button', { name: 'Show Adapters' });
      await expect(strip).toBeVisible();
      await expect(view.getByRole('region', { name: 'Adapters' })).toBeHidden();

      const stripBox = (await strip.boundingBox())!;
      await page.mouse.move(stripBox.x + stripBox.width / 2, y);
      await page.mouse.down();
      await page.mouse.move(layout.x + 250, y, { steps: 6 });
      // Open mid-drag: the separator that replaced the strip lights up as the drag goes on.
      await expect(view.getByRole('separator', { name: 'Adapters' })).toHaveAttribute('data-dragging', 'true');
      await page.mouse.up();
      await expect(view.getByRole('separator', { name: 'Adapters' })).not.toHaveAttribute('data-dragging', 'true');
      await expect(view.getByRole('separator', { name: 'Adapters' })).toHaveAttribute('aria-valuenow', '250');
      await expect(strip).toHaveCount(0);
    });

    test('a closed pane opens from its strip or a pane toggle, and closes from its header', async ({ page }) => {
      await open(page, url);
      const view = page.locator('#pane-layouts');
      const panel = view.getByRole('region', { name: 'Properties' });
      // In page order: the toggle in the main area's toolbar, then the strip at the right edge.
      const toggle = view.getByRole('button', { name: /^(Show|Hide) Properties$/ }).first();
      const strip = view.locator('[data-side="end"]').getByRole('button', { name: 'Show Properties' });
      await expect(panel).toBeHidden();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await strip.click();
      await expect(panel).toBeVisible();
      await expect(view.getByRole('separator', { name: 'Properties' })).toHaveAttribute('aria-valuenow', '200');
      await expect(toggle).toHaveAccessibleName('Hide Properties');
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await view.locator('[data-side="end"]').getByRole('button', { name: 'Hide Properties' }).click();
      await expect(panel).toBeHidden();
      await toggle.click();
      await expect(panel).toBeVisible();
      await expect(strip).toHaveCount(0);
    });
  });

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
      const order = () => list.getByRole('tab').evaluateAll((tabs) => tabs.map((tab) => tab.textContent!.trim()));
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

  test.describe(`${name}: data grid`, () => {
    test('one Tab stop, cell by cell, sorting, selection and editing', async ({ page }) => {
      await open(page, url);
      const grid = page.getByRole('grid', { name: 'Properties' });
      const cell = (row: number, col: number) => grid.locator(`[data-row="${row}"][data-col="${col}"]`);
      const names = () => grid.locator('tbody tr td:nth-child(2)').allTextContents();
      await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
      await grid.locator('[tabindex="0"]').focus();
      await expect(cell(0, 0)).toBeFocused();
      for (const [key, row, col] of [
        ['ArrowDown', 1, 0],
        ['ArrowRight', 1, 1],
        ['End', 1, 3],
        ['Home', 1, 0],
        ['Control+End', 4, 3],
        ['Control+Home', 0, 0],
        ['PageDown', 4, 0],
        ['PageUp', 1, 0],
      ] as const) {
        await page.keyboard.press(key);
        await expect(cell(row, col)).toBeFocused();
      }

      // Sorting: the Name header, already ascending, turns descending.
      await expect(grid.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'ascending');
      await cell(0, 1).focus();
      await page.keyboard.press('Enter');
      await expect(grid.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'descending');
      expect((await names()).map((n) => n.trim())).toEqual(['log.level', 'jms.queue', 'jdbc.timeout', 'http.retries']);
      await page.keyboard.press(' ');
      await expect(grid.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'ascending');

      // Selection: Space on a row, Ctrl+A all and none.
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press(' ');
      await expect(grid.locator('tbody tr[aria-selected=true]')).toHaveCount(1);
      await page.keyboard.press('Control+a');
      await expect(grid.locator('tbody tr[aria-selected=true]')).toHaveCount(4);
      await expect(grid.getByRole('checkbox', { name: 'Select all' })).toBeChecked();
      await page.keyboard.press('Control+a');
      await expect(grid.locator('tbody tr[aria-selected=true]')).toHaveCount(0);

      // Editing: Enter edits, Enter commits; typing starts editing, Escape cancels.
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Home');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await expect(cell(2, 2)).toBeFocused();
      await expect(cell(2, 2)).toHaveText('30');
      await page.keyboard.press('Enter');
      const editor = grid.getByRole('textbox', { name: 'Value' });
      await expect(editor).toBeFocused();
      await expect(editor).toHaveValue('30');
      await editor.fill('60');
      await page.keyboard.press('Enter');
      await expect(cell(2, 2)).toBeFocused();
      await expect(cell(2, 2)).toHaveText('60');
      await page.keyboard.press('9');
      await expect(editor).toHaveValue('9');
      await page.keyboard.press('Escape');
      await expect(cell(2, 2)).toHaveText('60');
      await expect(cell(2, 2)).toBeFocused();
      // Only the value column edits.
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('Enter');
      await expect(editor).toHaveCount(0);
      await cell(3, 2).dblclick();
      await expect(editor).toBeFocused();
    });
  });

  test.describe(`${name}: reorder list`, () => {
    test('the keyboard picks up, moves, drops and cancels; a pointer drags by the handle; all announced', async ({
      page,
    }) => {
      await open(page, url);
      const list = page.getByRole('list', { name: 'Pipeline' });
      const order = async () => (await list.locator('li').allTextContents()).map((text) => text.trim());
      const handle = (name: string) => list.getByRole('button', { name: `Reorder ${name}` });
      const spoken = page.locator('[data-ff-announcer=assertive]');

      await handle('Transform to XML').focus();
      await page.keyboard.press(' ');
      await expect(handle('Transform to XML')).toHaveAttribute('aria-pressed', 'true');
      await expect(spoken).toContainText('Picked up Transform to XML. Position 2 of 4.');
      await page.keyboard.press('ArrowDown');
      await expect(handle('Transform to XML')).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(handle('Transform to XML')).toHaveAttribute('aria-pressed', 'false');
      await expect(handle('Transform to XML')).toBeFocused();
      await expect(spoken).toContainText('Dropped Transform to XML at position 4 of 4.');
      expect(await order()).toEqual(['Validate input', 'Enrich customer', 'Send to queue', 'Transform to XML']);

      await page.keyboard.press(' ');
      await page.keyboard.press('Home');
      await expect.poll(order).toEqual(['Transform to XML', 'Validate input', 'Enrich customer', 'Send to queue']);
      await page.keyboard.press('Escape');
      await expect(spoken).toContainText('Cancelled. Transform to XML is back at position 4 of 4.');
      expect(await order()).toEqual(['Validate input', 'Enrich customer', 'Send to queue', 'Transform to XML']);
      await expect(handle('Transform to XML')).toBeFocused();

      await list.scrollIntoViewIfNeeded();
      const from = (await handle('Send to queue').boundingBox())!;
      const top = (await list.locator('li').first().boundingBox())!;
      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
      await page.mouse.down();
      await page.mouse.move(from.x + from.width / 2, top.y + 5, { steps: 8 });
      await expect(list.locator('li[data-grabbed]')).toHaveCount(1);
      await page.mouse.up();
      await expect(list.locator('li[data-grabbed]')).toHaveCount(0);
      await expect.poll(order).toEqual(['Send to queue', 'Validate input', 'Enrich customer', 'Transform to XML']);
    });
  });

  test.describe(`${name}: command palette`, () => {
    test('Ctrl+K opens it; typing filters, arrows wrap past disabled commands, Enter runs, Escape closes', async ({
      page,
    }) => {
      await open(page, url);
      const button = page.locator('#overlays').getByRole('button', { name: 'Command palette' });
      await button.focus();
      await page.keyboard.press('Control+k');
      const palette = page.getByRole('dialog', { name: 'Command palette' });
      const input = palette.getByRole('combobox', { name: 'Command' });
      await expect(input).toBeFocused();
      const active = () =>
        input.evaluate((element) => {
          const id = element.getAttribute('aria-activedescendant');
          return (id && document.getElementById(id)?.firstChild?.textContent?.trim()) ?? null;
        });
      await expect.poll(active).toBe('Go to adapters');
      await expect(palette.getByRole('group', { name: 'Actions' }).getByRole('option')).toHaveCount(3);
      for (const [key, label] of [
        ['ArrowUp', 'Preferences'],
        ['ArrowDown', 'Go to adapters'],
        ['ArrowDown', 'Go to configurations'],
      ]) {
        await page.keyboard.press(key);
        await expect.poll(active).toBe(label);
      }
      await page.keyboard.type('settings');
      await expect(palette.getByRole('option')).toHaveText(['Preferences']);
      await expect.poll(active).toBe('Preferences');
      await input.fill('zzz');
      await expect(palette.getByRole('status')).toHaveText('No commands found');
      await input.fill('log');
      await expect(palette.getByRole('option', { name: 'Export logs' })).toHaveAttribute('aria-disabled', 'true');
      await page.keyboard.press('Enter');
      await expect(palette).toHaveCount(0);
      await expect(page.getByText('Go to logs').first()).toBeVisible();
      await expect(button).toBeFocused();

      await page.keyboard.press('Control+k');
      await expect(input).toHaveValue('');
      await page.keyboard.press('Escape');
      await expect(palette).toHaveCount(0);
      await expect(button).toBeFocused();
      await button.click();
      await palette.getByRole('option', { name: 'Preferences' }).click();
      await expect(palette).toHaveCount(0);
    });
  });

  test.describe(`${name}: dates`, () => {
    test('calendar keys, limits and choosing; the date picker popover and typed dates; the time field', async ({
      page,
    }) => {
      await open(page, url);
      const section = page.locator('#date-pickers');
      const calendar = section.getByRole('group', { name: 'Release date' });
      const focusedDate = () => page.evaluate(() => (document.activeElement as HTMLElement).dataset['date']);
      await expect(calendar.locator('[aria-selected=true]')).toHaveAttribute('data-date', '2026-12-21');
      await calendar.locator('[tabindex="0"]').focus();
      for (const [key, date] of [
        ['ArrowRight', '2026-12-22'],
        ['ArrowDown', '2026-12-29'],
        ['Home', '2026-12-28'],
        ['End', '2027-01-03'],
        ['PageDown', '2027-02-03'],
        ['Shift+PageUp', '2026-12-03'],
        ['ArrowUp', '2026-12-03'],
      ]) {
        await page.keyboard.press(key);
        expect(await focusedDate()).toBe(date);
      }
      await expect(calendar.locator('[data-date="2026-12-02"]')).toHaveAttribute('aria-disabled', 'true');
      await page.keyboard.press('Enter');
      await expect(calendar.locator('[aria-selected=true]')).toHaveAttribute('data-date', '2026-12-03');
      await calendar.getByRole('button', { name: 'Next month' }).click();
      await expect(calendar.getByRole('button', { name: 'Next month' })).toBeFocused();
      await expect(calendar.locator('[data-date="2027-01-03"]')).toHaveAttribute('tabindex', '0');

      const input = section.getByRole('textbox', { name: 'Start date' });
      const button = section.getByRole('button', { name: 'Choose date' });
      await expect(input).toHaveValue('2026-12-21');
      await button.click();
      const popover = page.getByRole('dialog', { name: 'Choose date' });
      await expect(popover).toBeVisible();
      expect(await focusedDate()).toBe('2026-12-21');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
      await expect(popover).toHaveCount(0);
      await expect(input).toHaveValue('2026-12-22');
      await expect(button).toBeFocused();
      await button.click();
      await expect(popover).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(popover).toHaveCount(0);
      await expect(button).toBeFocused();

      await input.fill('2026-13-01');
      await page.keyboard.press('Enter');
      await expect(input).toHaveAttribute('aria-invalid', 'true');
      await input.fill('2026-12-01');
      await page.keyboard.press('Enter');
      await expect(input).toHaveAttribute('aria-invalid', 'true');
      await input.fill('2027-01-05');
      await page.keyboard.press('Enter');
      await expect(input).not.toHaveAttribute('aria-invalid', 'true');
      await expect(input).toHaveValue('2027-01-05');

      const time = section.getByLabel('Maintenance at');
      await expect(time).toHaveAttribute('type', 'time');
      await expect(time).toHaveValue('02:30');
    });
  });

  test.describe(`${name}: feed`, () => {
    test('loads more at its end; Page Down and Page Up between articles; Ctrl+End leaves', async ({ page }) => {
      await open(page, url);
      const feed = page.getByRole('feed', { name: 'Activity' });
      const articles = feed.getByRole('article');
      await articles.first().focus();
      await expect(articles).toHaveCount(8);
      await expect(page.locator('#feeds [role=status]')).toHaveText('All 8 loaded');
      await expect(articles.first()).toHaveAttribute('aria-posinset', '1');
      await expect(articles.first()).toHaveAttribute('aria-setsize', '8');
      await page.keyboard.press('PageDown');
      await expect(articles.nth(1)).toBeFocused();
      await page.keyboard.press('PageDown');
      await page.keyboard.press('PageUp');
      await expect(articles.nth(1)).toBeFocused();
      await page.keyboard.press('Control+End');
      expect(await feed.evaluate((element) => element.contains(document.activeElement))).toBe(false);
    });
  });

  test.describe(`${name}: announcer`, () => {
    test('announces in a polite live region, also the same message twice', async ({ page }) => {
      await open(page, url);
      const live = page.locator('[data-ff-announcer="polite"]');
      await page.getByRole('button', { name: 'Announce, without a toast' }).click();
      await expect(live).toHaveAttribute('aria-live', 'polite');
      await expect(live).toHaveText('Draft saved');
      await page.getByRole('button', { name: 'Announce, without a toast' }).click();
      await expect(live.locator('div')).toHaveCount(2);
      expect((await live.boundingBox())!.width).toBeLessThanOrEqual(1);
    });
  });

  test.describe(`${name}: disclosure, toolbar and tree`, () => {
    test('accordion: a button in a heading opens one at a time; closed content is hidden but findable', async ({
      page,
    }) => {
      await open(page, url);
      const general = page.getByRole('heading', { name: 'General', level: 3 }).getByRole('button');
      const network = page.getByRole('button', { name: 'Network' });
      await expect(network).toHaveAttribute('aria-expanded', 'true');
      await expect(page.getByRole('group', { name: 'Network' })).toHaveText('Ports, ingress and the allowed origins.');
      await expect(page.locator(`#${await general.getAttribute('aria-controls')}`)).toHaveAttribute(
        'hidden',
        'until-found',
      );
      await general.press('Enter');
      await expect(general).toHaveAttribute('aria-expanded', 'true');
      await expect(network).toHaveAttribute('aria-expanded', 'false');
      await expect(page.getByRole('group', { name: 'Network' })).toHaveCount(0);
      await general.press('Space');
      await expect(general).toHaveAttribute('aria-expanded', 'false');
      await expect(page.getByRole('button', { name: 'Advanced' })).toBeDisabled();
    });

    test('toolbar: arrows move and stop at the ends, Tab leaves, coming back returns to the last button', async ({
      page,
    }) => {
      await open(page, url);
      const toolbar = page.getByRole('toolbar', { name: 'Canvas' });
      await expect(toolbar).toHaveAttribute('aria-orientation', 'horizontal');
      await toolbar.getByRole('button', { name: 'Zoom in' }).focus();
      await page.keyboard.press('ArrowLeft');
      await expect(toolbar.getByRole('button', { name: 'Zoom in' })).toBeFocused();
      for (const next of ['Zoom out', 'Fit to screen', 'Undo', 'Run']) {
        await page.keyboard.press('ArrowRight');
        await expect(toolbar.getByRole('button', { name: next })).toBeFocused();
      }
      await page.keyboard.press('ArrowRight');
      await expect(toolbar.getByRole('button', { name: 'Run' })).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await expect(toolbar.getByRole('button', { name: 'Undo' })).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(toolbar.locator(':focus')).toHaveCount(0);
      await page.keyboard.press('Tab');
      await expect(toolbar.getByRole('button', { name: 'Undo' })).toBeFocused();
    });

    test('tree: one Tab stop; arrows move, open and close; Enter selects; typing finds an item', async ({ page }) => {
      await open(page, url);
      const tree = page.getByRole('tree', { name: 'Adapters' });
      const item = (name: string) => tree.getByRole('treeitem', { name, exact: true });
      // The path to the selected item is open; only the selected item is in the Tab order.
      await expect(item('Validate order')).toHaveAttribute('aria-selected', 'true');
      await expect(item('Orders')).toHaveAttribute('aria-expanded', 'true');
      await expect(tree.locator('[tabindex="0"]')).toHaveCount(1);
      await expect(item('Validate order')).toHaveAttribute('tabindex', '0');
      await expect(item('Validate order')).toHaveAttribute('aria-level', '2');
      await expect(item('Validate order')).toHaveAttribute('aria-posinset', '2');
      await expect(item('Validate order')).toHaveAttribute('aria-setsize', '3');

      await item('Validate order').focus();
      await page.keyboard.press('ArrowDown'); // skips the disabled "Store order"
      await expect(item('Invoices')).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(item('Invoices')).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('ArrowRight');
      await expect(item('Create PDF')).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await expect(item('Invoices')).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await expect(item('Invoices')).toHaveAttribute('aria-expanded', 'false');
      await expect(item('Create PDF')).toHaveCount(0);
      await page.keyboard.press('Home');
      await expect(item('Orders')).toBeFocused();
      await page.keyboard.press('End');
      await expect(item('Archive')).toBeFocused();
      await page.keyboard.press('r');
      await expect(item('Receive order')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(item('Receive order')).toHaveAttribute('aria-selected', 'true');
      await expect(item('Validate order')).toHaveAttribute('aria-selected', 'false');
      // Leaving and coming back lands on the item focused last.
      await page.keyboard.press('Tab');
      await page.keyboard.press('Shift+Tab');
      await expect(item('Receive order')).toBeFocused();
      // A click on the chevron opens without selecting; a click on the row selects.
      await item('Invoices').locator('[aria-hidden="true"]').first().click();
      await expect(item('Invoices')).toHaveAttribute('aria-expanded', 'true');
      await expect(item('Invoices')).toHaveAttribute('aria-selected', 'false');
      await item('Send invoice').click();
      await expect(item('Send invoice')).toHaveAttribute('aria-selected', 'true');
      await item('Store order').click({ force: true });
      await expect(item('Store order')).toHaveAttribute('aria-selected', 'false');
    });
  });
}
