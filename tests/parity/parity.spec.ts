import { expect, test, type Page, type TestInfo } from '@playwright/test';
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

/** The element that opens a select. React puts the id on the trigger itself, Angular on the <ff-select> host. */
function selectTrigger(page: Page, id: string) {
  return page.locator(`#${id}[aria-haspopup], #${id} [aria-haspopup]`);
}

/**
 * Makes the window as tall as the page, so nothing scrolls. On a scrollable page the CDK overlay (fixed) and
 * React Aria's popover (absolute) are composited differently, which changes the anti-aliasing of a few pixels.
 */
async function fitWindowToPage(page: Page): Promise<void> {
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
