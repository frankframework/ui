// Things that go away, change or sit in something else while they are in use.
import { press, render } from './render.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { signal } from '@angular/core';

const dialogs = () => document.querySelectorAll('[role=dialog]').length;

for (const [name, template] of Object.entries({
  modal: '<ff-modal [(open)]="open" title="Edit">Body</ff-modal>',
  drawer: '<ff-drawer [(open)]="open" title="Edit">Body</ff-drawer>',
  'command palette': '<ff-command-palette [(open)]="open" [commands]="[]" />',
})) {
  test(`an open ${name} closes when the component around it goes away`, async () => {
    const show = signal(true);
    const { element, fixture } = await render(`@if (show()) { ${template} }`, { show, open: signal(true) });
    assert.equal(dialogs(), 1);
    show.set(false);
    await fixture.whenStable();
    assert.equal(dialogs(), 0);
    assert.equal(element.closest('[aria-hidden]'), null, 'the page is not hidden for screen readers');
  });
}

test('tabs and rail items do not submit the form around them', async () => {
  let submits = 0;
  const { element } = await render(
    `<form (submit)="submit($event)">
       <div ff-tabs><div ff-tab-list aria-label="x"><button ff-tab value="My tab">A</button><button ff-tab value="b">B</button></div>
       <div ff-tab-panel value="My tab">p</div></div>
       <button ff-rail-item label="Log out"></button>
     </form>`,
    {
      submit(event) {
        submits++;
        event.preventDefault();
      },
    },
  );
  const panel = element.querySelector('[role=tabpanel]');
  assert.ok(document.getElementById(panel.getAttribute('aria-labelledby')), 'the panel has its tab as name');
  for (const button of element.querySelectorAll('button')) button.click();
  assert.equal(submits, 0);
});

test('a tag group keeps a Tab stop when the focused tag goes away', async () => {
  const items = signal([
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B' },
  ]);
  const { element, fixture } = await render('<ff-tag-group label="Tags" [items]="items()" />', { items });
  element.querySelector('[role=row]').focus();
  items.set([
    { id: 'b', label: 'B' },
    { id: 'c', label: 'C' },
  ]);
  await fixture.whenStable();
  assert.ok(element.querySelector('[role=grid] [tabindex="0"]'));
});

test('a popover trigger says when the popover is closed again; a tooltip describes its element', async () => {
  const { element, fixture } = await render(
    `<button ff-popover-trigger [popover]="panel" popoverLabel="Details">Details</button><ng-template #panel>x</ng-template>
     <button ff-tooltip="Hint">Tip</button>`,
  );
  const [trigger, tip] = element.querySelectorAll('button');
  trigger.click();
  await fixture.whenStable();
  assert.equal(trigger.getAttribute('aria-expanded'), 'true');
  document.querySelector('.cdk-overlay-backdrop').click();
  await fixture.whenStable();
  assert.equal(trigger.getAttribute('aria-expanded'), 'false');

  tip.dispatchEvent(new window.MouseEvent('mouseenter'));
  await new Promise((resolve) => setTimeout(resolve, 550));
  await fixture.whenStable();
  assert.equal(document.getElementById(tip.getAttribute('aria-describedby'))?.textContent, 'Hint');
});

const gridTemplate = `<ff-data-grid aria-label="Grid" [columns]="columns" [rows]="rows" [hiddenColumns]="hidden()"
  selectionMode="multiple" (cellChange)="changes.push($event)" />`;
const gridState = () => ({
  columns: [
    { key: 'id', label: 'Id' },
    { key: 'name', label: 'Name', editable: true },
  ],
  rows: [{ id: 'a', name: 'Old' }],
  hidden: signal([]),
  changes: [],
});

test('an edit in a grid stays with its column, and goes when that column hides', async () => {
  const state = gridState();
  const { element, fixture } = await render(gridTemplate, state);
  const cell = element.querySelector('[data-row="1"][data-col="2"]');
  cell.focus();
  press(cell, 'Enter');
  const editor = element.querySelector('td input:not([type=checkbox])');
  editor.value = 'New';
  editor.dispatchEvent(new window.Event('input', { bubbles: true }));
  state.hidden.set(['id']);
  await fixture.whenStable();
  press(element.querySelector('td input:not([type=checkbox])'), 'Enter');
  assert.deepEqual(state.changes, [{ rowId: 'a', column: 'name', value: 'New' }]);

  const again = element.querySelector('[data-row="1"][data-col="1"]');
  again.focus();
  press(again, 'Enter');
  state.hidden.set(['id', 'name']);
  await fixture.whenStable();
  state.hidden.set([]);
  await fixture.whenStable();
  assert.equal(element.querySelector('td input:not([type=checkbox])'), null);
  assert.equal(state.changes.length, 1);
});

test('a grid whose rows have no id says so, instead of selecting them all together', async () => {
  const state = { ...gridState(), rows: [{ name: 'x' }, { name: 'y' }] };
  await assert.rejects(render(gridTemplate, state), /rowKey/);
});

test('Space on the "select all" cell of a grid selects all', async () => {
  const { element, fixture } = await render(gridTemplate, gridState());
  const cell = element.querySelector('[data-row="0"][data-col="0"]');
  cell.focus();
  press(cell, ' ');
  await fixture.whenStable();
  assert.equal(element.querySelector('tbody tr').getAttribute('aria-selected'), 'true');
});

test('a feed asks for more until its end is out of view', async () => {
  // jsdom has no layout: the end is in view as long as there are fewer than 5 items.
  const original = globalThis.IntersectionObserver;
  const items = signal([{ id: '0', title: '0' }]);
  const loading = signal(false);
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      this.callback = callback;
    }
    observe() {
      queueMicrotask(() => this.callback([{ isIntersecting: items().length < 5 }]));
    }
    disconnect() {
      this.callback = () => undefined;
    }
  };
  try {
    let asked = 0;
    const { fixture } = await render(
      `<ff-feed aria-label="Feed" [items]="items()" [itemLabel]="label" [loading]="loading()" (loadMore)="more()" />`,
      {
        items,
        loading,
        label: (item) => item.title,
        more() {
          asked++;
          loading.set(true);
          setTimeout(() => {
            // The last page is empty: nothing more to load, so it must not ask for ever.
            if (items().length < 4) items.update((all) => [...all, { id: `${all.length}`, title: 'x' }]);
            loading.set(false);
          });
        },
      },
    );
    for (let i = 0; i < 20; i++) {
      await new Promise((resolve) => setTimeout(resolve, 5));
      await fixture.whenStable();
    }
    assert.equal(items().length, 4);
    assert.equal(asked, 4);
  } finally {
    globalThis.IntersectionObserver = original;
  }
});

test('files that a drop area for one file does not take are reported', async () => {
  const seen = { files: [], rejected: [] };
  const { element } = await render(
    '<ff-file-drop-area (files)="seen.files.push(...$event)" (rejected)="seen.rejected.push(...$event)" />',
    { seen },
  );
  const event = new window.Event('drop', { bubbles: true, cancelable: true });
  event.dataTransfer = { files: [new File([''], 'a.txt'), new File([''], 'b.txt')] };
  element.querySelector('ff-file-drop-area > *, ff-file-drop-area').dispatchEvent(event);
  assert.deepEqual(
    [seen.files.map((file) => file.name), seen.rejected.map((file) => file.name)],
    [['a.txt'], ['b.txt']],
  );
});

test('a button that is loading does not open its menu', async () => {
  const { element, fixture } = await render(
    `<button ff-button loading ff-menu-trigger [menu]="menu">Actions</button>
     <ng-template #menu><div ff-menu><button ff-menu-item>One</button></div></ng-template>`,
  );
  const button = element.querySelector('button');
  button.focus();
  press(button, 'ArrowDown');
  press(button, 'Enter');
  await fixture.whenStable();
  assert.equal(document.querySelector('[role=menu]'), null);
});

test('a popover opens and closes from the app too', async () => {
  const open = signal(false);
  const { fixture } = await render(
    `<button ff-popover-trigger [popover]="panel" popoverLabel="Details" popoverClass="p-0" [(popoverOpen)]="open">x</button>
     <ng-template #panel>Text</ng-template>`,
    { open },
  );
  open.set(true);
  await fixture.whenStable();
  const panel = document.querySelector('[role=dialog]');
  assert.ok(panel);
  assert.ok(panel.classList.contains('p-0') && !panel.classList.contains('p-4'));
  open.set(false);
  await fixture.whenStable();
  assert.equal(dialogs(), 0);
});

test('a picked-up row follows a list that changes, and goes back when it is left', async () => {
  const items = signal(['a', 'b', 'c'].map((id) => ({ id, label: id })));
  const orders = [];
  const { element, fixture } = await render(
    '<ff-reorder-list aria-label="x" [items]="items()" (reorder)="save($event)" /><button id="other">x</button>',
    {
      items,
      save(order) {
        orders.push(order.map(({ id }) => id).join(''));
        items.set(order);
      },
    },
  );
  const handle = () => element.querySelector('[data-id="a"] button');
  const shown = () => [...element.querySelectorAll('[data-id]')].map((row) => row.dataset.id).join('');
  handle().focus();
  press(handle(), ' ');
  press(handle(), 'ArrowDown');
  items.set([...items(), { id: 'd', label: 'd' }]);
  await fixture.whenStable();
  assert.equal(shown(), 'bacd');
  press(handle(), 'ArrowDown');
  press(handle(), ' ');
  assert.deepEqual(orders, ['bcad']);

  press(handle(), ' ');
  press(handle(), 'ArrowUp');
  element.querySelector('#other').focus();
  await fixture.whenStable();
  assert.equal(shown(), 'bcad');
  assert.equal(shown(), 'bcad');
  assert.equal(element.querySelector('[data-grabbed]'), null);
  assert.equal(document.activeElement.id, 'other');
  assert.equal(orders.length, 1);
});

test('the shortcut of a search focuses it, but not while typing elsewhere or behind a dialog', async () => {
  const shortcut = signal('/');
  const disabled = signal(false);
  const { element, fixture } = await render(
    '<ff-search [shortcut]="shortcut()" [disabled]="disabled()" /><textarea></textarea><button>Button</button>',
    { shortcut, disabled },
  );
  const [search, textarea, button] = ['input', 'textarea', 'button'].map((name) => element.querySelector(name));
  /** Presses a key on an element; says whether the search has focus and whether the key was used up. */
  const pressOn = (target, key, options) => {
    target.focus();
    const event = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options });
    target.dispatchEvent(event);
    return [document.activeElement === search, event.defaultPrevented];
  };
  assert.equal(search.getAttribute('aria-keyshortcuts'), '/');
  assert.deepEqual(pressOn(button, '/'), [true, true]);
  assert.deepEqual(pressOn(search, '/'), [true, false], 'in the search itself it is text');
  assert.deepEqual(pressOn(textarea, '/'), [false, false]);

  element.setAttribute('aria-hidden', 'true');
  assert.deepEqual(pressOn(button, '/'), [false, false], 'behind a dialog');
  element.removeAttribute('aria-hidden');

  shortcut.set('Ctrl+K');
  await fixture.whenStable();
  assert.deepEqual(pressOn(button, '/'), [false, false]);
  assert.deepEqual(pressOn(textarea, 'k', { ctrlKey: true }), [true, true]);

  shortcut.set('/');
  disabled.set(true);
  await fixture.whenStable();
  assert.deepEqual(pressOn(button, '/'), [false, false], 'disabled');
  disabled.set(false);
  shortcut.set(undefined);
  await fixture.whenStable();
  assert.deepEqual(pressOn(button, '/'), [false, false], 'off by default');
  assert.equal(search.hasAttribute('aria-keyshortcuts'), false);
});

test('inline code has a copy button only when asked, and copies the text it shows at that moment', async (t) => {
  const copied = [];
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async (text) => void copied.push(text) },
    configurable: true,
  });
  t.after(() => delete navigator.clipboard);
  const [copyable, label, text] = [signal(false), signal(undefined), signal('first')];
  const { element, fixture } = await render(
    '<code ff-code [copyable]="copyable()" [copyLabel]="label()"> {{ text() }}<b>!</b> </code>',
    { copyable, label, text },
  );
  const button = () => element.querySelector('code button');
  assert.equal(button(), null);

  copyable.set(true);
  await fixture.whenStable();
  assert.equal(button().getAttribute('aria-label'), 'Copy');
  button().click();
  text.set('second');
  label.set('Copy alias');
  await fixture.whenStable();
  assert.equal(button().getAttribute('aria-label'), 'Copy alias');
  button().click();
  await fixture.whenStable();
  assert.deepEqual(copied, ['first!', 'second!']);
});
