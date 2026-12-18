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

for (const theme of ['light', 'dark']) {
  test.describe(`${theme} theme`, () => {
    test('buttons look identical', async ({ browser }, testInfo) => {
      const shots: Record<string, Buffer> = {};
      for (const [name, url] of Object.entries(apps)) {
        const page = await browser.newPage();
        await open(page, `${url}?theme=${theme}`);
        shots[name] = await page.locator('#buttons').screenshot({ animations: 'disabled' });
        await page.close();
      }
      await expectIdentical(testInfo, `buttons-${theme}`, shots['react']!, shots['angular']!);
    });

    test('closed selects look identical', async ({ browser }, testInfo) => {
      const shots: Record<string, Buffer> = {};
      for (const [name, url] of Object.entries(apps)) {
        const page = await browser.newPage();
        await open(page, `${url}?theme=${theme}`);
        shots[name] = await page.locator('#selects').screenshot({ animations: 'disabled' });
        await page.close();
      }
      await expectIdentical(testInfo, `selects-${theme}`, shots['react']!, shots['angular']!);
    });

    test('open select looks identical', async ({ browser }, testInfo) => {
      const shots: Record<string, Buffer> = {};
      for (const [name, url] of Object.entries(apps)) {
        const page = await browser.newPage();
        await open(page, `${url}?theme=${theme}`);
        await selectTrigger(page, 'select-filled').click();
        await page.getByRole('listbox').waitFor();
        await page.mouse.move(0, 0); // no hover on an option
        // Trigger + popup together.
        const trigger = (await page.locator('#select-filled').boundingBox())!;
        shots[name] = await page.screenshot({
          animations: 'disabled',
          clip: { x: trigger.x - 8, y: trigger.y - 8, width: trigger.width + 16, height: 200 },
        });
        await page.close();
      }
      await expectIdentical(testInfo, `select-open-${theme}`, shots['react']!, shots['angular']!);
    });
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
