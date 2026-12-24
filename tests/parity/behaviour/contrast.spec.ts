import { expect, test, type Locator, type Page } from '@playwright/test';
import { apps, open } from '../helpers';

/** WCAG contrast between two CSS colours, measured in the browser, which knows every colour notation. */
function contrast(page: Page, a: string, b: string): Promise<number> {
  return page.evaluate(
    (colours) => {
      const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
      const [light, dark] = colours
        .map((colour) => {
          context.fillStyle = colour;
          context.fillRect(0, 0, 1, 1);
          const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data]
            .map((value) => value / 255)
            .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        })
        .sort((x, y) => y - x);
      return (light + 0.05) / (dark + 0.05);
    },
    [a, b],
  );
}

const css = (locator: Locator, property: 'borderTopColor' | 'backgroundColor' | 'outlineColor' | 'borderTopWidth') =>
  locator.evaluate((element, property) => getComputedStyle(element)[property], property);

/** What axe does not measure: WCAG 1.4.11, 3:1 for the edge of a control and for the focus ring. */
for (const [name, url] of Object.entries(apps)) {
  for (const theme of ['light', 'dark']) {
    test(`${name}, ${theme}: control edges and the focus ring stand out`, async ({ page }) => {
      await open(page, `${url}?theme=${theme}`);
      const surface = await css(page.locator('body'), 'backgroundColor');
      const input = page.locator('input[type=text]:enabled:not([aria-invalid=true])').first();
      const checkboxBox = page.locator('#choices input[type=checkbox]:enabled:not(:checked):not([role]) + *').first();
      const track = page.locator('#choices input[role=switch]:enabled:not(:checked) + *').first();
      expect(await contrast(page, await css(checkboxBox, 'borderTopColor'), surface)).toBeGreaterThanOrEqual(3);
      expect(await contrast(page, await css(track, 'backgroundColor'), surface)).toBeGreaterThanOrEqual(3);
      const inputEdge = input.locator('xpath=ancestor-or-self::*[contains(@class, "border-control")][1]');
      expect(await contrast(page, await css(inputEdge, 'borderTopColor'), surface)).toBeGreaterThanOrEqual(3);

      const button = page.locator('#buttons button:enabled').first();
      await page.keyboard.press('Tab');
      await button.focus();
      // Its colour fades in.
      await expect
        .poll(async () => contrast(page, await css(button, 'outlineColor'), surface))
        .toBeGreaterThanOrEqual(3);
    });
  }

  test(`${name}: the toggle shows in Windows high contrast`, async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await open(page, url);
    const track = page.locator('#choices input[role=switch]:enabled + *').first();
    const surface = await css(page.locator('body'), 'backgroundColor');
    for (const part of [track, track.locator('> *')]) {
      expect(await css(part, 'borderTopWidth')).not.toBe('0px');
      expect(await contrast(page, await css(part, 'borderTopColor'), surface)).toBeGreaterThanOrEqual(3);
    }
  });
}
