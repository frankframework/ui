import { expect, test, type Locator, type Page } from '@playwright/test';
import { apps, drawn } from './helpers';

/** What a user clicks: the native input itself is invisible. */
const labelOf = (input: Locator) => input.locator('xpath=ancestor::label');

/**
 * Components inside each other and props out of range, on the playgrounds' `?page=composition`. These say what is
 * right, not only that Angular and React are the same: a mistake in the shared code looks the same in both.
 */
for (const [name, url] of Object.entries(apps)) {
  const open = async (page: Page, query = '') => {
    await page.goto(`${url}?page=composition${query}`);
    await page.getByRole('grid', { name: 'Adapters' }).waitFor();
    await drawn(page);
  };

  test.describe(`${name}: controls in grid cells`, () => {
    test('a control in a cell keeps its own keys, and its row becomes the current one', async ({ page }) => {
      await open(page);
      const grid = page.getByRole('grid', { name: 'Adapters' });
      const button = grid.getByRole('button', { name: 'Open Charlie' });
      await grid.getByRole('gridcell', { name: 'Alpha', exact: true }).click();
      await button.click();
      await expect(page.locator('#opened')).toHaveText('Charlie');

      await grid.getByRole('button', { name: 'Open Alpha' }).click();
      await button.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('#opened')).toHaveText('Charlie');
      await expect(grid.getByRole('textbox')).toHaveCount(0);
      await page.keyboard.press('Space');
      await expect(page.locator('#selected')).toHaveText('r5');
      await page.keyboard.press('ArrowDown');
      await expect(button).toBeFocused();
      // The Tab stop of the grid is the cell around the button.
      await expect(grid.locator('[data-row-id=r3][tabindex="0"]')).toHaveCount(1);
      await expect(grid.locator('[data-row][tabindex="0"]')).toHaveCount(1);
    });

    test('a click on a row checkbox selects it; the arrow keys go on from there', async ({ page }) => {
      await open(page);
      const grid = page.getByRole('grid', { name: 'Adapters' });
      await labelOf(grid.getByRole('checkbox', { name: 'Select Bravo' })).click();
      await expect(page.locator('#selected')).toHaveText('r2,r5');
      await page.keyboard.press('Space');
      await expect(page.locator('#selected')).toHaveText('r5');
      await page.keyboard.press('Space');
      await expect(page.locator('#selected')).toHaveText('r2,r5');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Space');
      await expect(page.locator('#selected')).toHaveText('r2,r3,r5');
    });

    test('select all keeps the selected rows that a filter hides', async ({ page }) => {
      await open(page);
      const all = labelOf(page.getByRole('checkbox', { name: 'Select all' }));
      await labelOf(page.getByRole('switch', { name: 'Only the first two' })).click();
      await all.click();
      await expect(page.locator('#selected')).toHaveText('r1,r2,r5');
      await all.click();
      await expect(page.locator('#selected')).toHaveText('r5');
    });

    test('browser shortcuts and an input method keep their keys', async ({ page }) => {
      await open(page);
      const grid = page.getByRole('grid', { name: 'Adapters' });
      const cell = grid.locator('[data-row-id=r2][data-col="2"]');
      await cell.click();
      const cancelled = (init: Pick<KeyboardEventInit, 'key' | 'altKey' | 'metaKey' | 'isComposing'>) =>
        page.evaluate(
          (init) =>
            !document.activeElement!.dispatchEvent(
              new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }),
            ),
          init,
        );
      expect(await cancelled({ key: 'ArrowLeft', altKey: true })).toBe(false);
      expect(await cancelled({ key: 'ArrowLeft', metaKey: true })).toBe(false);
      await expect(cell).toBeFocused();

      await page.keyboard.press('Enter');
      const editor = grid.getByRole('textbox', { name: 'Value' });
      await editor.fill('東京');
      await cancelled({ key: 'Enter', isComposing: true });
      await expect(editor).toBeVisible();
      await page.keyboard.press('Enter');
      await expect(page.locator('#edited')).toHaveText('r2: 東京');
    });
  });

  test.describe(`${name}: overlays in a modal`, () => {
    test('Escape closes only what is on top', async ({ page }) => {
      await open(page);
      await page.getByRole('button', { name: 'Plan' }).click();
      const modal = page.getByRole('dialog', { name: 'Plan a restart' });

      await modal.getByRole('button', { name: 'Choose date' }).click();
      const calendar = page.getByRole('dialog', { name: 'Choose date' });
      await expect(calendar.getByRole('gridcell', { name: /21 December|December 21/ })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(calendar).toHaveCount(0);
      await expect(modal).toBeVisible();
      await expect(modal.getByRole('button', { name: 'Choose date' })).toBeFocused();

      await modal.getByRole('button', { name: 'Details' }).click();
      const details = page.getByRole('dialog', { name: 'Restart details' });
      await expect(details).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(details).toHaveCount(0);
      await expect(modal).toBeVisible();

      await modal.locator('[aria-haspopup=listbox]').first().click();
      await expect(page.getByRole('option').first()).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('option')).toHaveCount(0);
      await expect(modal).toBeVisible();
      await expect(modal.locator('[aria-haspopup=listbox]').first()).toBeFocused();

      await page.keyboard.press('Escape');
      await expect(modal).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Plan' })).toBeFocused();
    });

    test('an announcement is not hidden behind an open modal', async ({ page }) => {
      await open(page);
      await page.getByRole('button', { name: 'Plan' }).click();
      await page.getByRole('button', { name: 'Announce' }).click();
      const region = page.locator('[data-ff-announcer=polite]');
      await expect(region).toHaveText('Saved');
      expect(await region.evaluate((element) => !!element.closest('[inert], [aria-hidden=true]'))).toBe(false);
    });

    test('a wrong date gives no date, keeps its text, and can be corrected', async ({ page }) => {
      await open(page);
      await page.getByRole('button', { name: 'Plan' }).click();
      const field = page.getByRole('textbox', { name: 'Start date' });
      for (const wrong of ['2026-02-30', 'tomorrow', '2030-01-01']) {
        await field.fill(wrong);
        await page.keyboard.press('Enter');
        await expect(field).toHaveAttribute('aria-invalid', 'true');
        await expect(field).toHaveValue(wrong);
        await expect(page.locator('#date')).toHaveText('none');
      }
      await field.fill('2027-05-01');
      await page.keyboard.press('Enter');
      await expect(field).not.toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator('#date')).toHaveText('2027-05-01');
      await page.getByRole('button', { name: 'Choose date' }).click();
      await expect(page.getByRole('heading', { name: /May 2027/ })).toBeVisible();
    });
  });

  test.describe(`${name}: form field with every control`, () => {
    test('names, describes and marks the control', async ({ page }) => {
      await open(page);
      const find = page.getByRole('searchbox', { name: 'Find', exact: true });
      await expect(find).toHaveAccessibleDescription('By name');
      const slider = page.getByRole('slider', { name: 'Threads' });
      await expect(slider).toHaveAccessibleDescription('Too many');
      await expect(slider).toHaveAttribute('aria-invalid', 'true');
      const target = page.getByRole('radiogroup', { name: 'Target' });
      await expect(target).toHaveAttribute('aria-required', 'true');
      await expect(page.getByRole('radiogroup', { name: 'View' })).toHaveAccessibleDescription('Applies at once');
      await expect(page.getByRole('button', { name: 'Increase Replicas' })).toBeVisible();
    });

    test('a click on the label focuses the control', async ({ page }) => {
      await open(page);
      const label = (text: string) => page.locator('#fields label', { hasText: new RegExp(`^${text}$`) });
      await label('Find').click();
      await expect(page.getByRole('searchbox', { name: 'Find' })).toBeFocused();
      await label('Threads').click();
      await expect(page.getByRole('slider', { name: 'Threads' })).toBeFocused();
      await label('Target').click();
      await expect(
        page.getByRole('radiogroup', { name: 'Target' }).getByRole('radio', { name: 'Production' }),
      ).toBeFocused();
    });
  });

  test.describe(`${name}: props out of range`, () => {
    test('a page past the last one shows the last one, and Previous goes back from there', async ({ page }) => {
      await open(page);
      const pages = page.getByRole('navigation', { name: 'Pagination' });
      await expect(pages).toContainText('Page 3 of 3');
      await expect(pages).toContainText('21–25 of 25');
      await pages.getByRole('button', { name: 'Previous page' }).click();
      await expect(pages).toContainText('Page 2 of 3');
    });

    test('a remembered pane width stays within the limits', async ({ page }) => {
      await page.addInitScript(() =>
        localStorage.setItem('ff-pane:composition:start', JSON.stringify({ size: 2000, open: true })),
      );
      await open(page);
      await expect(page.getByRole('separator', { name: 'Adapters' })).toHaveAttribute('aria-valuenow', '300');
    });

    test('a file dropped on a disabled drop area does not open in the browser', async ({ page }) => {
      await open(page);
      const cancelled = await page.locator('#files > *').evaluate((area) =>
        ['dragover', 'drop'].map((type) => {
          const dataTransfer = new DataTransfer();
          dataTransfer.items.add(new File(['x'], 'app.jar'));
          return !area.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }));
        }),
      );
      expect(cancelled).toEqual([true, true]);
      await expect(page.locator('#opened')).toHaveText('');
    });

    test('a command group with a space in its name still names the group', async ({ page }) => {
      await open(page);
      await page.keyboard.press('Control+k');
      await expect(page.getByRole('group', { name: 'My group' })).toBeVisible();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(page.locator('#command')).toHaveText('logs');
    });
  });

  test.describe(`${name}: toasts and modals`, () => {
    test('a toast shown from a modal is above it, readable, and closes without closing the modal', async ({ page }) => {
      await open(page);
      await page.getByRole('button', { name: 'Plan' }).click();
      const modal = page.getByRole('dialog', { name: 'Plan a restart' });
      await modal.getByRole('button', { name: 'Save' }).click();
      const toasts = page.getByRole('region', { name: 'Notifications' });
      await expect(toasts.getByRole('alert')).toHaveText('Not planned');
      const close = toasts.getByRole('button', { name: 'Close' });
      const onTop = await close.evaluate((button) => {
        const { x, y, width, height } = button.getBoundingClientRect();
        return button.contains(document.elementFromPoint(x + width / 2, y + height / 2));
      });
      expect(onTop).toBe(true);
      await close.click();
      await expect(toasts.getByRole('alert')).toHaveCount(0);
      await expect(modal).toBeVisible();
      // The focus is back in the modal, so Escape still closes it.
      await page.keyboard.press('Escape');
      await expect(modal).toHaveCount(0);
    });

    test('a question is not closed by a click next to it, but Escape does', async ({ page }) => {
      await open(page);
      const question = page.getByRole('alertdialog', { name: 'Remove the adapter?' });
      await page.getByRole('button', { name: 'Remove', exact: true }).click();
      await expect(question).toBeVisible();
      await page.mouse.click(5, 5);
      await drawn(page);
      await expect(question).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(question).toHaveCount(0);

      await page.getByRole('button', { name: 'Plan' }).click();
      const modal = page.getByRole('dialog', { name: 'Plan a restart' });
      await expect(modal).toBeVisible();
      await page.mouse.click(5, 5);
      await expect(modal).toHaveCount(0);
    });
  });

  test.describe(`${name}: document tabs and the app`, () => {
    test('a tab that the app keeps open stays selected; ids may have spaces', async ({ page }) => {
      await open(page);
      const editor = page.locator('#editor');
      const tab = (label: string) => editor.getByRole('tab', { name: label });
      await tab('Locked file.xml').click();
      await page.keyboard.press('Delete');
      await expect(page.locator('#closing')).toHaveText('Locked file.xml');
      await expect(tab('Locked file.xml')).toHaveAttribute('aria-selected', 'true');
      await expect(tab('Locked file.xml')).toBeFocused();
      await expect(editor.getByRole('tabpanel', { name: 'Locked file.xml' })).toHaveText('Locked file.xml');

      await tab('Other adapter.xml').click();
      await page.keyboard.press('Delete');
      await expect(tab('Other adapter.xml')).toHaveCount(0);
      await expect(tab('Locked file.xml')).toBeFocused();
      await expect(editor.getByRole('tabpanel')).toHaveText('Locked file.xml');
    });

    test('a tab that closes later opens its neighbour then, and does not take the focus', async ({ page }) => {
      await open(page);
      const editor = page.locator('#editor');
      await editor.getByRole('tab', { name: 'Notes.txt' }).click();
      await page.keyboard.press('Delete');
      await expect(editor.getByRole('tab', { name: 'Notes.txt' })).toHaveAttribute('aria-selected', 'true');
      const later = editor.getByRole('button', { name: 'Close the notes' });
      await later.focus();
      await page.keyboard.press('Enter');
      await expect(editor.getByRole('tab', { name: 'Notes.txt' })).toHaveCount(0);
      await expect(editor.getByRole('tabpanel')).toHaveText('Locked file.xml');
      await expect(later).toBeFocused();
    });
  });

  test.describe(`${name}: forms`, () => {
    test('empty required fields do not stop the form; its error is read out', async ({ page }) => {
      await open(page);
      const form = page.locator('#form');
      await form.getByRole('button', { name: 'Send' }).click();
      await expect(page.locator('#submitted')).toHaveText('submitted');
      await expect(form.getByText('Fill in a name')).toBeVisible();
      await expect(page.locator('[data-ff-announcer=polite]')).toHaveText('Stage: Fill in a name');
    });

    test('dropped files of another type are refused with a message', async ({ page }) => {
      await open(page);
      const area = page.locator('#drops > *');
      const drop = (...names: string[]) =>
        area.evaluate((element, names) => {
          const dataTransfer = new DataTransfer();
          for (const name of names) dataTransfer.items.add(new File(['x'], name));
          element.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer }));
        }, names);
      await drop('app.jar', 'notes.txt');
      await expect(page.locator('#opened')).toHaveText('app.jar');
      await expect(page.locator('#closing')).toHaveText('notes.txt');
      await expect(area).toContainText('File type not supported.');
      await drop('other.jar');
      await expect(page.locator('#opened')).toHaveText('other.jar');
      await expect(area).not.toContainText('File type not supported.');
    });

    test('a wrong date says what is wrong; a date can be typed in the order of the language', async ({ page }) => {
      await open(page);
      await page.getByRole('button', { name: 'Plan' }).click();
      const field = page.getByRole('textbox', { name: 'Start date' });
      for (const [typed, problem] of [
        ['tomorrow', 'Not a date. Type it like 2026-12-21.'],
        ['2030-01-01', 'Choose 2027-12-31 or earlier.'],
      ]) {
        await field.fill(typed);
        await page.keyboard.press('Enter');
        await expect(field).toHaveAccessibleDescription(problem);
        await expect(page.locator('[data-ff-announcer=polite]')).toContainText(`Start date: ${problem}`);
      }
      // The tests run in en-US: the month first.
      await field.fill('5/31/2027');
      await page.keyboard.press('Enter');
      await expect(field).toHaveValue('2027-05-31');
      await expect(field).toHaveAccessibleDescription('');
      await expect(page.locator('#date')).toHaveText('2027-05-31');
    });
  });

  test(`${name}: Escape in the sidebar's search clears it first, then closes the sidebar`, async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 1200 });
    await open(page);
    const shell = page.locator('#shell');
    await shell.getByRole('button', { name: 'Show sidebar' }).click();
    const search = shell.getByRole('searchbox', { name: 'Search adapters' });
    await search.fill('frank');
    await page.keyboard.press('Escape');
    await expect(search).toHaveValue('');
    await expect(search).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(search).toBeHidden();
  });

  test(`${name}: an app can translate the texts`, async ({ page }) => {
    await open(page, '&messages=nl');
    await expect(page.getByRole('checkbox', { name: 'Alles selecteren' })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Alpha selecteren' })).toBeVisible();
    await expect(page.locator('#pages')).toContainText('Pagina 3 van 3');
    await expect(page.locator('#palette')).toContainText('Gezond');
    await page.getByRole('button', { name: 'Plan' }).click();
    await expect(page.getByRole('button', { name: 'Datum kiezen' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sluiten' })).toBeVisible();
  });
}
