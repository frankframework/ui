import { expect, test } from '@playwright/test';
import { apps, open, selectTrigger } from '../helpers';

/**
 * Density must really change the sizes. Parity alone can't see this: if density broke in the shared
 * styles, both frameworks would still look the same.
 */
for (const [name, url] of Object.entries(apps)) {
  test(`${name}: comfortable density makes controls larger`, async ({ page }) => {
    const heights: Record<string, { button: number; select: number }> = {};
    for (const density of ['compact', 'comfortable']) {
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
        const family = getComputedStyle(document.querySelector(selector)!).fontFamily.split(',')[0].replaceAll('"', '');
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
          const family = getComputedStyle(document.querySelector('h1')!).fontFamily.split(',')[0].replaceAll('"', '');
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
    expect(looks['?density=comfortable&theme=dark'].heading).toBe('Poppins');
    expect(looks['?density=comfortable&theme=dark'].surface).not.toBe('rgb(255, 253, 245)');
  });
}
