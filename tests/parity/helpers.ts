import { expect, type Locator, type Page, type TestInfo } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

/** The two playgrounds, built (`pnpm build:apps`) and served by playwright.config.ts on ports of their own. */
export const apps = {
  react: 'http://localhost:6174',
  angular: 'http://localhost:6300',
};

/** Playground sections (by id) without a test of their own in visual.spec.ts. */
export const sections = [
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
  'grid-states',
  'number-fields',
  'sliders',
  'split-views',
  'pane-layouts',
  'document-tabs',
  'reorder-lists',
  'date-pickers',
  'feeds',
  'tag-groups',
  'code',
  'progress-bars',
  'display',
  'input-groups',
  'multi-selects',
  'drawers',
  'menus',
  'date-fields',
  'grid-columns',
  'virtual-grid',
  'steppers',
  'timelines',
  'chart-colors',
  'environments',
  'comboboxes',
  'page-headers',
  'layout',
];

export async function open(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await page.locator('#buttons').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await drawn(page);
}

/**
 * Waits until the page is drawn. Moving the focus back into a dialog and scrolling to an option happen in the next frame,
 * and WebKit without a graphics card can take seconds for one. A key pressed before that goes to the wrong place.
 */
export async function drawn(page: Page): Promise<void> {
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(undefined)))),
  );
}

/**
 * Waits until a combobox can open its list. React Aria builds its collection a moment after the first render; keys
 * typed before that find no options, and the list stays closed.
 */
export async function comboboxReady(page: Page, input: Locator): Promise<void> {
  await input.focus();
  await expect(async () => {
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('option').first()).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('option')).toHaveCount(0);
}

/** The element that opens a select. React puts the id on the trigger itself, Angular on the <ff-select> host. */
export function selectTrigger(page: Page, id: string) {
  return page.locator(`#${id}[aria-haspopup], #${id} [aria-haspopup]`);
}

/** The feed loads more when its end shows. Load it first, or the page grows while a screenshot is taken below it. */
export async function loadFeeds(page: Page): Promise<void> {
  await page.locator('#feeds').scrollIntoViewIfNeeded();
  await expect(page.locator('#feeds [role=status]')).toHaveText('All 8 loaded');
}

/**
 * Makes the window as tall as the page, so nothing scrolls. On a scrollable page the CDK overlay (fixed) and
 * React Aria's popover (absolute) are composited differently, which changes the anti-aliasing of a few pixels.
 */
export async function fitWindowToPage(page: Page): Promise<void> {
  await loadFeeds(page);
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
export async function alignToWholePixel(page: Page, selector: string): Promise<void> {
  await page.evaluate((selector) => {
    const y = document.querySelector(selector)!.getBoundingClientRect().y;
    const fraction = y - Math.floor(y);
    if (fraction > 0) document.querySelector('main')!.style.marginTop = `${1 - fraction}px`;
  }, selector);
}

/** Compares two screenshots; attaches both and a diff image to the report when they differ. */
export async function expectIdentical(testInfo: TestInfo, name: string, react: Buffer, angular: Buffer): Promise<void> {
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
