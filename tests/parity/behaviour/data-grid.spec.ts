import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

for (const [name, url] of Object.entries(apps)) {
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
}
