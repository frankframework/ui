import { expect, test, type Page } from '@playwright/test';
import { apps, open } from '../helpers';

const small = (page: Page) => page.getByRole('grid', { name: 'Latest messages' });
const large = (page: Page) => page.getByRole('grid', { name: 'All messages' });
const widths = (page: Page) =>
  small(page)
    .locator('th')
    .evaluateAll((cells) => cells.map((cell) => Math.round(cell.getBoundingClientRect().width)));

for (const [name, url] of Object.entries(apps)) {
  test.describe(`${name}: data grid columns and many rows`, () => {
    test('dragging the edge of a header changes only that column, and does not sort', async ({ page }) => {
      await open(page, url);
      const before = await widths(page);
      expect(before.slice(0, 2)).toEqual([200, 200]);
      const handle = small(page).locator('[data-resize-handle]').first();
      await handle.scrollIntoViewIfNeeded();
      const box = (await handle.boundingBox())!;
      await page.mouse.move(box.x + 4, box.y + 10);
      await page.mouse.down();
      await page.mouse.move(box.x + 34, box.y + 10, { steps: 3 });
      expect(await widths(page)).toEqual([230, ...before.slice(1)]);
      // Not narrower than 64.
      await page.mouse.move(box.x - 200, box.y + 10, { steps: 3 });
      await page.mouse.up();
      expect(await widths(page)).toEqual([64, ...before.slice(1)]);
      await page.mouse.move(box.x, box.y + 10);
      expect((await widths(page))[0]).toBe(64);
      await expect(small(page).locator('th').first()).toHaveAttribute('aria-sort', 'none');
    });

    test('Shift with the arrow keys changes the width and says so', async ({ page }) => {
      await open(page, url);
      const header = small(page).getByRole('columnheader', { name: 'Received' });
      await header.focus();
      await page.keyboard.press('Shift+ArrowRight');
      await page.keyboard.press('Shift+ArrowRight');
      await page.keyboard.press('Shift+ArrowLeft');
      expect((await widths(page))[1]).toBe(216);
      await expect(header).toBeFocused();
      await expect(page.getByText('Received: 216 pixels wide').last()).toBeAttached();
    });

    test('a menu chooses the columns, and the arrow keys only see those', async ({ page }) => {
      await open(page, url);
      const headers = small(page).getByRole('columnheader');
      await expect(headers).toHaveText(['Message', 'Received', 'Adapter', 'State']);
      await page.locator('#grid-columns').getByRole('button', { name: 'Columns' }).click();
      await page.getByRole('menuitemcheckbox', { name: 'Received' }).click();
      await page.getByRole('menuitemcheckbox', { name: 'Size' }).click();
      await page.keyboard.press('Escape');
      await expect(headers).toHaveText(['Message', 'Adapter', 'State', 'Size']);
      await expect(small(page)).toHaveAttribute('aria-colcount', '4');
      await headers.first().focus();
      await page.keyboard.press('End');
      await expect(headers.last()).toBeFocused();
    });

    test('10,000 rows: renders what shows, and the keys reach every row', async ({ page }) => {
      await open(page, url);
      const grid = large(page);
      const rows = grid.locator('tr[data-grid-row]');
      await expect(grid).toHaveAttribute('aria-rowcount', '10001');
      expect(await rows.count()).toBeLessThan(40);
      await grid.getByRole('columnheader', { name: 'Message' }).focus();
      await page.keyboard.press('Control+End');
      await page.keyboard.press('Home');
      await page.keyboard.press('ArrowRight');
      const last = grid.getByRole('gridcell', { name: 'message-10000', exact: true });
      await expect(last).toBeFocused();
      await expect(last).toBeInViewport({ ratio: 0.95 });
      await expect(last.locator('..')).toHaveAttribute('aria-rowindex', '10001');
      expect(await rows.count()).toBeLessThan(40);
      await page.keyboard.press('ArrowUp');
      await expect(grid.getByRole('gridcell', { name: 'message-9999', exact: true })).toBeFocused();
      await page.keyboard.press('Control+Home');
      await expect(grid.locator('th').first()).toBeFocused();
      await page.keyboard.press('PageDown');
      const tenth = grid.locator('[data-row="10"][data-col="0"]');
      await expect(tenth).toBeFocused();
      // Up again: the header does not cover the row that gets focus.
      for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowUp');
      const header = (await grid.locator('th').first().boundingBox())!;
      const cell = (await grid.locator('[data-row="2"][data-col="0"]').boundingBox())!;
      expect(cell.y).toBeGreaterThanOrEqual(header.y + header.height - 1);
    });

    test('scrolling: rows in order at the right place, the header stays, focus and an edit survive', async ({
      page,
    }) => {
      await open(page, url);
      const grid = large(page);
      const scroller = grid.locator('..');
      await scroller.scrollIntoViewIfNeeded();
      await grid.locator('[data-row="2"][data-col="3"]').dblclick();
      await page.keyboard.type('Draft');
      await scroller.evaluate((element) => element.scrollTo(0, 200_000));
      await expect
        .poll(() =>
          scroller.evaluate((element) => {
            const rows = [...element.querySelectorAll('tr[data-grid-row]')];
            const box = element.getBoundingClientRect();
            const pitch = rows[1].getBoundingClientRect().height;
            const shows = rows.filter((row) => {
              const { top, bottom } = row.getBoundingClientRect();
              return bottom > box.top && top < box.bottom;
            });
            if (!shows.length) return false;
            const filled = shows.at(-1)!.getBoundingClientRect().bottom >= box.bottom - 2;
            const first = Number(shows[0].getAttribute('aria-rowindex')) - 1;
            return filled && Math.abs(first - 200_000 / pitch) < 3;
          }),
        )
        .toBe(true);
      const box = (await scroller.boundingBox())!;
      const header = (await grid.locator('th').first().boundingBox())!;
      expect(Math.abs(header.y - box.y)).toBeLessThan(2);
      const editor = grid.getByRole('textbox', { name: 'Adapter' });
      await expect(editor).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(grid.locator('[data-row="2"][data-col="3"]')).toHaveText(/Draft/);
      await expect(grid.locator('[data-row="2"][data-col="3"]')).toBeFocused();
    });

    test('selecting all selects the rows that are not rendered too', async ({ page }) => {
      await open(page, url);
      const grid = large(page);
      await grid.locator('th').first().focus();
      await page.keyboard.press('Control+a');
      await page.keyboard.press('Control+End');
      await expect(grid.locator('tr[data-grid-row]').last()).toHaveAttribute('aria-selected', 'true');
    });
  });
}
