import { expect, test } from '@playwright/test';
import { apps, open } from '../helpers';

// The parity tests only say that both frameworks look the same. These say what they must look like: a ring that is
// missing in both looks the same too.
for (const [name, url] of Object.entries(apps)) {
  test(`${name}: everything that Tab reaches shows a focus ring`, async ({ page }) => {
    test.setTimeout(90_000);
    await open(page, url);
    const without = new Set<string>();
    let stops = 0;
    // The end of the page is when focus leaves it.
    for (let left = 0; left < 2 && stops < 600; stops++) {
      await page.keyboard.press('Tab');
      const focused = await page.evaluate(() => {
        const element = document.activeElement;
        if (!element || element === document.body) return null;
        const ring = (other: Element | null | undefined) => {
          if (!other) return false;
          const { outlineStyle, outlineWidth } = getComputedStyle(other);
          return outlineStyle !== 'none' && outlineStyle !== 'auto' && parseFloat(outlineWidth) >= 2;
        };
        // On the element, on the box around it, or on what is drawn in place of a hidden input.
        const parents = [element.parentElement, element.parentElement?.parentElement, element.closest('label')];
        const drawn = [...(element.parentElement?.children ?? [])];
        // Menus and lists mark the active item with a background, and a dialog is not a control.
        const marked = element.closest('[role=menu], [role=listbox], [role=dialog]');
        if (marked || [element, ...parents, ...drawn].some(ring)) return '';
        const section = element.closest('section[id], [id]')?.id;
        return `${section}: ${element.localName} ${element.getAttribute('role') ?? ''} ${element.getAttribute('aria-label') ?? element.textContent.trim().slice(0, 30)}`;
      });
      if (focused === null) left++;
      else if (focused) without.add(focused);
    }
    expect(stops).toBeGreaterThan(150);
    expect([...without]).toEqual([]);
  });

  test(`${name}: a focused text box has one edge, inside its own box`, async ({ page }) => {
    await open(page, url);
    const input = page.getByPlaceholder('my-app', { exact: true }).first();
    const box = (element: Element) => {
      const { borderTopColor, outlineOffset, outlineWidth, outlineStyle } = getComputedStyle(element);
      return { borderTopColor, outlineStyle, outside: parseFloat(outlineOffset) + parseFloat(outlineWidth) };
    };
    const before = await input.evaluate(box);
    await input.focus();
    expect(await input.evaluate(box)).toEqual({ ...before, outlineStyle: 'solid', outside: 0 });
  });

  test(`${name}: an open select has the edge of a focused text box`, async ({ page }) => {
    await open(page, url);
    const edge = (element: Element) => {
      const { borderTopColor, outlineColor, outlineOffset, outlineStyle, outlineWidth } = getComputedStyle(element);
      return { borderTopColor, outlineColor, outlineOffset, outlineStyle, outlineWidth };
    };
    const input = page.getByPlaceholder('my-app', { exact: true }).first();
    await input.focus();
    const expected = await input.evaluate(edge);
    expect(expected.outlineStyle).toBe('solid');
    for (const section of ['', '#multi-selects ']) {
      const trigger = page
        .locator(
          `${section}button[aria-haspopup=listbox]:enabled, ${section}[role=combobox]:not(input, [aria-disabled=true])`,
        )
        .first();
      await trigger.click();
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(await trigger.evaluate(edge)).toEqual(expected);
      await page.keyboard.press('Escape');
    }
  });

  for (const theme of ['light', 'dark'])
    test(`${name}: the cross on a tag shows a hover, ${theme}`, async ({ page }) => {
      await open(page, `${url}?theme=${theme}`);
      const cross = page
        .locator('#tag-groups')
        .getByRole('button', { name: /^Remove/ })
        .first();
      const background = () => cross.evaluate((element) => getComputedStyle(element).backgroundColor);
      const tag = await cross.evaluate((element) => getComputedStyle(element.closest('[role=row]')!).backgroundColor);
      const before = await background();
      // Again when it moved: scrolling here makes the feed above it load more.
      await expect(async () => {
        await cross.hover();
        expect(await background()).not.toBe(before);
      }).toPass();
      expect(await background()).not.toBe(tag);
    });

  test(`${name}: small controls are at least 24 by 24 to click on`, async ({ page }) => {
    await open(page, url);
    const search = page.locator('#search input[type=search]').first();
    await search.fill('orders');
    const targets = {
      'clear search': page.getByRole('button', { name: 'Clear search' }).first(),
      'remove tag': page
        .locator('#tag-groups')
        .getByRole('button', { name: /^Remove/ })
        .first(),
      'browse files': page.locator('#files').getByRole('button', { name: 'browse files' }).first(),
      'sort column': page.locator('#table th button').first(),
    };
    for (const [target, button] of Object.entries(targets)) {
      await button.evaluate((element) => element.scrollIntoView({ block: 'center' }));
      // What a click 11.5 px from the middle hits, up, down, left and right.
      const hits = await button.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;
        return [
          [0, -11.5],
          [0, 11.5],
          [-11.5, 0],
          [11.5, 0],
        ].map(([dx, dy]) => element.contains(document.elementFromPoint(x + dx, y + dy)));
      });
      expect(hits, target).toEqual([true, true, true, true]);
    }
  });

  test(`${name}: the checkbox of a data grid row is in the middle of the row`, async ({ page }) => {
    await open(page, url);
    const offsets = await page.locator('#data-grids [data-select-cell]').evaluateAll((cells) =>
      cells.map((cell) => {
        const middle = (element: Element) => {
          const { y, height } = element.getBoundingClientRect();
          return y + height / 2;
        };
        return Math.abs(middle(cell) - middle(cell.querySelector('label')!));
      }),
    );
    expect(offsets.length).toBeGreaterThan(1);
    expect(Math.max(...offsets)).toBeLessThanOrEqual(1);
  });

  test(`${name}: a closed accordion item is as high as its button`, async ({ page }) => {
    await open(page, url);
    const button = page.locator('#disclosures button[aria-expanded=false]').first();
    const extra = await button.evaluate((element) => {
      const item = element.closest('h1, h2, h3, h4, h5, h6')!.parentElement!;
      return item.getBoundingClientRect().height - element.getBoundingClientRect().height;
    });
    expect(extra).toBeLessThanOrEqual(1);
  });

  test(`${name}: a number field at its minimum does not grey its label`, async ({ page }) => {
    await open(page, url);
    const colours = await page.locator('#number-fields').evaluate((section) => {
      const field = section.querySelector('input:not(:disabled)')!.closest('.group\\/field')!;
      const label = field.querySelector('label')!;
      const before = getComputedStyle(label).color;
      field.querySelector('button')!.disabled = true;
      return [before, getComputedStyle(label).color];
    });
    expect(colours[1]).toBe(colours[0]);
  });

  test(`${name}: a compact part of a comfortable page has no warm tint`, async ({ page }) => {
    await open(page, `${url}?density=comfortable`);
    const [compact, comfortable] = await page.evaluate(() =>
      ['compact', 'comfortable'].map((density) => {
        const part = document.createElement('div');
        part.dataset['density'] = density;
        part.innerHTML = '<div class="bg-surface"></div>';
        document.body.append(part);
        return getComputedStyle(part.firstElementChild!).backgroundColor;
      }),
    );
    expect(compact).toBe('rgb(255, 255, 255)');
    expect(comfortable).not.toBe(compact);
  });
}
