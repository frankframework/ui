// The approved look of every section. The visual tests prove that React and Angular are equal; these prove that
// neither changed by accident. One framework is enough: the other is pixel for pixel the same.
// After a wanted change: `pnpm test:baselines --update-snapshots`, and look at the new images in the pull request.
import { expect, test } from '@playwright/test';
import { alignToWholePixel, apps, fitWindowToPage, open, sections } from './helpers';

for (const [theme, density] of [
  ['light', 'compact'],
  ['dark', 'comfortable'],
]) {
  test(`${theme} theme, ${density}`, async ({ page }) => {
    test.setTimeout(120_000);
    // Calendars mark today.
    await page.clock.setFixedTime(new Date('2026-12-21T12:00:00'));
    await open(page, `${apps.react}?theme=${theme}&density=${density}`);
    for (const section of ['buttons', 'selects', 'fields', ...sections]) {
      await expect
        .soft(page.locator(`#${section}`))
        .toHaveScreenshot(`${section}-${theme}-${density}.png`, { animations: 'disabled', maxDiffPixels: 5 });
    }
  });
}

/** What opens above the page, by the button that opens it. */
const overlays = [
  { name: 'menu', section: '#overlays', open: '#menu-trigger', role: 'menu' },
  { name: 'modal-form', section: '#overlays', open: 'Add certificate', role: 'dialog' },
  { name: 'modal-confirm', section: '#overlays', open: 'Restart Test', role: 'dialog' },
  { name: 'command-palette', section: '#overlays', open: 'Command palette', role: 'dialog' },
  { name: 'popover', section: '#overlays', open: '#popover-trigger', role: 'dialog' },
  { name: 'drawer', section: 'body', open: 'Message details', role: 'dialog' },
] as const;

for (const [theme, density] of [
  ['light', 'compact'],
  ['dark', 'comfortable'],
]) {
  test(`open overlays, ${theme} theme, ${density}`, async ({ page }) => {
    await open(page, `${apps.react}?theme=${theme}&density=${density}`);
    await fitWindowToPage(page);
    for (const overlay of overlays) {
      const { name, section, role } = overlay;
      if (section !== 'body') await alignToWholePixel(page, section);
      // As high as the window: not as high as the whole page, or every new section changes its image.
      else await page.setViewportSize({ width: 1000, height: 700 });
      const trigger = overlay.open.startsWith('#')
        ? page.locator(overlay.open)
        : page.getByRole('button', { name: overlay.open });
      await trigger.click();
      await expect
        .soft(page.getByRole(role))
        .toHaveScreenshot(`open-${name}-${theme}-${density}.png`, { animations: 'disabled', maxDiffPixels: 5 });
      await page.keyboard.press('Escape');
      await expect(page.getByRole(role)).toHaveCount(0);
    }
  });
}
