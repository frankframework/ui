// How components react to keys, the pointer and changes from outside, where the browser tests (tests/parity) do not look.
import './dom.mjs';
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { createElement as h } from 'react';
import { createPortal } from 'react-dom';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import * as ui from '../dist/index.js';
import { renderSample } from './samples.mjs';

afterEach(cleanup);

const grid = {
  'aria-label': 'Grid',
  columns: [
    { key: 'name', label: 'Name' },
    { key: 'port', label: 'Port', editable: true },
  ],
  rows: [
    { id: 'a', name: 'Orders', port: '80' },
    { id: 'b', name: 'Invoices', port: '81' },
  ],
};

test('a grid with every column hidden still shows its rows, named by their id', () => {
  render(h(ui.DataGrid, { ...grid, selectionMode: 'multiple', hiddenColumns: ['name', 'port'] }));
  assert.ok(screen.getByRole('checkbox', { name: 'Select a' }));
});

test('a cell stays in its own column while editing, also when another column is hidden', () => {
  const changes = [];
  const props = { ...grid, onCellChange: (...change) => changes.push(change) };
  const { rerender } = render(h(ui.DataGrid, props));
  fireEvent.doubleClick(screen.getByText('80'));
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '90' } });
  rerender(h(ui.DataGrid, { ...props, hiddenColumns: ['name'] }));
  fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' });
  assert.deepEqual(changes, [['a', 'port', '90']]);
});

test('hiding the column that is edited stops editing, and the keys work again', () => {
  const { rerender } = render(h(ui.DataGrid, grid));
  fireEvent.doubleClick(screen.getByText('80'));
  rerender(h(ui.DataGrid, { ...grid, hiddenColumns: ['port'] }));
  assert.ok(!screen.queryByRole('textbox'));
  const cell = screen.getByText('Orders').closest('td');
  cell.focus();
  fireEvent.keyDown(cell, { key: 'ArrowDown' });
  assert.equal(document.activeElement.textContent, 'Invoices');
});

test('a feed asks for more again after a load, while its end is in view', (t) => {
  const observers = new Set();
  const see = (isIntersecting) => act(() => observers.forEach((observer) => observer.callback([{ isIntersecting }])));
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      this.callback = callback;
    }
    observe() {
      observers.add(this);
    }
    disconnect() {
      observers.delete(this);
    }
  };
  t.after(() => delete globalThis.IntersectionObserver);
  let asked = 0;
  const feed = (count, props) =>
    h(ui.Feed, {
      'aria-label': 'Feed',
      items: Array.from({ length: count }, (_, index) => ({ id: String(index) })),
      itemLabel: (item) => item.id,
      renderItem: () => null,
      onLoadMore: () => asked++,
      ...props,
    });
  const { rerender } = render(feed(2));
  see(true);
  assert.equal(asked, 1);
  const load = (count, props) => {
    rerender(feed(count, { ...props, loading: true }));
    rerender(feed(count, props));
    // A new observer tells at once what is in view.
    see(true);
  };
  rerender(feed(2, { loading: true }));
  load(4);
  assert.equal(asked, 2, 'the end is still in view after a page of two');
  load(4);
  assert.equal(asked, 2, 'nothing came: not again and again');
  see(false);
  see(true);
  assert.equal(asked, 3, 'scrolling back to the end tries again');
  load(6, { total: 6 });
  assert.equal(asked, 3, 'everything is there');
});

test('Page Down in a feed goes to the next item, not to an article inside one', () => {
  render(
    h(ui.Feed, {
      'aria-label': 'Feed',
      items: [{ id: 'a' }, { id: 'b' }],
      itemLabel: (item) => item.id,
      renderItem: () => h('article', { tabIndex: -1 }, 'inside'),
    }),
  );
  const first = screen.getByRole('article', { name: 'a' });
  first.focus();
  fireEvent.keyDown(first, { key: 'PageDown' });
  assert.equal(document.activeElement.getAttribute('aria-label'), 'b');
});

test('the command palette keeps its command when the list changes, or takes the first', () => {
  const chosen = [];
  const palette = (...ids) =>
    h(ui.CommandPalette, {
      open: true,
      commands: ids.map((id) => ({ id, label: id })),
      onAction: ({ id }) => chosen.push(id),
    });
  const { rerender } = render(palette());
  const enter = () => fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' });
  rerender(palette('copy', 'paste'));
  enter();
  fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
  rerender(palette('cut', 'copy', 'paste'));
  enter();
  rerender(palette('cut', 'copy'));
  enter();
  assert.deepEqual(chosen, ['copy', 'paste', 'cut']);
});

/** Lays out elements under each other (or next to each other), 10 apart: jsdom has no layout. */
const layOut = (t, selector) =>
  t.mock.method(window.Element.prototype, 'getBoundingClientRect', function () {
    const index = [...document.querySelectorAll(selector)].indexOf(this);
    const at = index * 10;
    return { top: at, left: at, width: 10, height: 10, right: at + 10, bottom: at + 10 };
  });
const point = (target, name, at) =>
  fireEvent(target, new window.MouseEvent(name, { bubbles: true, button: 0, clientX: at, clientY: at }));
const named = (...ids) => ids.map((id) => ({ id, label: id }));

test('a row dropped after the list changed goes into the list as it is now', (t) => {
  layOut(t, 'li');
  const orders = [];
  const list = (who, ...ids) =>
    h(ui.ReorderList, {
      'aria-label': 'List',
      items: named(...ids),
      onReorder: (items) => orders.push([who, ...items.map((item) => item.id)]),
    });
  const { rerender } = render(list('old', 'a', 'b', 'c'));
  point(screen.getByRole('button', { name: /\ba\b/ }), 'pointerdown', 5);
  point(window, 'pointermove', 16);
  rerender(list('new', 'x', 'a', 'b', 'c', 'd'));
  assert.deepEqual(
    screen.getAllByRole('listitem').map((row) => row.textContent),
    ['x', 'b', 'a', 'c', 'd'],
  );
  point(window, 'pointerup', 16);
  assert.deepEqual(orders, [['new', 'x', 'b', 'a', 'c', 'd']]);
  // The row itself went away: nothing to drop.
  point(screen.getByRole('button', { name: /\ba\b/ }), 'pointerdown', 15);
  point(window, 'pointermove', 36);
  rerender(list('new', 'b', 'c'));
  point(window, 'pointermove', 5);
  point(window, 'pointerup', 5);
  assert.equal(orders.length, 1);
  assert.ok(!document.querySelector('[data-grabbed]'));
});

test('leaving a row that was picked up with the keyboard puts it back, and says so', async () => {
  const orders = [];
  ui.clearAnnouncements();
  render(
    h('div', null, [
      h(ui.ReorderList, { key: 1, 'aria-label': 'List', items: named('a', 'b'), onReorder: (o) => orders.push(o) }),
      h('button', { key: 2 }, 'Elsewhere'),
    ]),
  );
  const handle = screen.getByRole('button', { name: /\ba\b/ });
  act(() => handle.focus());
  fireEvent.keyDown(handle, { key: ' ' });
  fireEvent.keyDown(handle, { key: 'ArrowDown' });
  assert.ok(document.querySelector('[data-grabbed]'), 'moving the row does not count as leaving it');
  await act(async () => new Promise((resolve) => requestAnimationFrame(resolve)));
  act(() => screen.getByText('Elsewhere').focus());
  assert.ok(!document.querySelector('[data-grabbed]'));
  assert.deepEqual(
    screen.getAllByRole('listitem').map((row) => row.textContent),
    ['a', 'b'],
  );
  await act(async () => new Promise((resolve) => setTimeout(resolve, 150)));
  assert.equal(document.activeElement.textContent, 'Elsewhere');
  assert.match(document.querySelector('[data-ff-announcer=assertive]').lastChild.textContent, /^Cancelled/);
  assert.deepEqual(orders, []);
});

test('a document tab dropped after the tabs changed goes between the tabs as they are now', (t) => {
  layOut(t, '[role=tab]');
  const orders = [];
  const tabs = (who, ...ids) =>
    h(ui.DocumentTabs, {
      label: 'Files',
      tabs: named(...ids),
      reorderable: true,
      onReorder: (items) => orders.push([who, ...items.map((item) => item.id)]),
    });
  const { rerender } = render(tabs('old', 'a', 'b', 'c'));
  point(screen.getByRole('tab', { name: 'a' }), 'pointerdown', 5);
  point(window, 'pointermove', 16);
  rerender(tabs('new', 'a', 'b', 'c', 'd'));
  assert.deepEqual(
    screen.getAllByRole('tab').map((tab) => tab.textContent),
    ['b', 'a', 'c', 'd'],
  );
  point(window, 'pointerup', 16);
  assert.deepEqual(orders, [['new', 'b', 'a', 'c', 'd']]);
});

test('document tabs only have a close button when the app closes them', () => {
  const props = { label: 'Files', tabs: named('a') };
  const { rerender } = render(h(ui.DocumentTabs, props));
  assert.ok(!document.querySelector('[data-tab-close]'));
  assert.equal(screen.getByRole('tab').getAttribute('aria-keyshortcuts'), null);
  rerender(h(ui.DocumentTabs, { ...props, onTabClose: () => undefined }));
  assert.ok(document.querySelector('[data-tab-close]'));
  assert.equal(screen.getByRole('tab').getAttribute('aria-keyshortcuts'), 'Delete');
});

test('only the innermost context menu opens, and not for what is outside its area on the page', () => {
  const menu = (name, area) =>
    h(ui.ContextMenu, { 'aria-label': name, menu: h(ui.MenuItem, { id: 'a' }, name), children: area });
  render(menu('Outer', h('div', null, menu('Inner', h('p', null, 'Row')))));
  fireEvent.contextMenu(screen.getByText('Row'));
  assert.deepEqual(
    screen.getAllByRole('menuitem').map((item) => item.textContent),
    ['Inner'],
  );
  cleanup();
  const dialog = h('b', null, 'Dialog');
  render(menu('Outer', h('div', null, createPortal(dialog, document.body))));
  fireEvent.contextMenu(screen.getByText('Dialog'));
  assert.equal(screen.queryAllByRole('menuitem').length, 0);
});

test('a tooltip on a menu button: the menu opens, and the tooltip is not about the menu', async () => {
  const trigger = h(ui.Tooltip, { content: 'More actions' }, h(ui.IconButton, { label: 'Actions' }, '…'));
  render(h(ui.DropdownMenu, { trigger }, h(ui.MenuItem, { id: 'a' }, 'Rename')));
  fireEvent.click(screen.getByRole('button', { name: 'Actions' }));
  assert.ok(screen.getByRole('menuitem', { name: 'Rename' }));
});

test('a tooltip does not react to a dialog that is inside it for React only', () => {
  const inside = h('button', null, 'Open', createPortal(h('input', { 'aria-label': 'Name' }), document.body));
  render(h(ui.Tooltip, { content: 'Hint' }, inside));
  const input = screen.getByRole('textbox');
  input.matches = () => true;
  act(() => input.focus());
  assert.equal(screen.queryAllByRole('tooltip').length, 0);
});

test('a loading button does not open its menu', () => {
  const trigger = (loading) => h(ui.Button, { loading }, 'Actions');
  const menu = (loading) => h(ui.DropdownMenu, { trigger: trigger(loading) }, h(ui.MenuItem, { id: 'a' }, 'Rename'));
  const { rerender } = render(menu(true));
  const button = screen.getByRole('button');
  const press = () => {
    // With a size: React Aria takes a pointer without one for a screen reader.
    const mouse = { button: 0, pointerType: 'mouse', pointerId: 1, width: 20, height: 20 };
    fireEvent.pointerDown(button, mouse);
    fireEvent.pointerUp(button, mouse);
    fireEvent.click(button, { detail: 1 });
  };
  press();
  assert.equal(screen.queryAllByRole('menuitem').length, 0);
  rerender(menu(false));
  fireEvent.click(button);
  assert.equal(screen.queryAllByRole('menuitem').length, 1);
});

test("the app's handlers run next to those of the component", () => {
  const calls = [];
  const log = (name) => () => calls.push(name);
  render(
    h(ui.PaneLayout, null, [
      h(ui.Pane, { key: 1, side: 'start', label: 'Files' }),
      h(ui.PaneToggle, { key: 2, side: 'start', onClick: log('click') }),
    ]),
  );
  const toggle = screen.getByRole('button', { name: 'Hide Files' });
  fireEvent.click(toggle);
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  const files = [new File(['a'], 'a.txt'), new File(['b'], 'b.txt'), new File(['c'], 'c.exe')];
  const got = {};
  const { container } = render(
    h(ui.FileDropArea, {
      accept: '.txt',
      onDragEnter: log('enter'),
      onDrop: log('drop'),
      onFiles: (list) => (got.files = list.map((file) => file.name)),
      onReject: (list) => (got.rejected = list.map((file) => file.name)),
    }),
  );
  fireEvent.dragEnter(container.firstChild, { dataTransfer: { files } });
  fireEvent.drop(container.firstChild, { dataTransfer: { files } });
  assert.deepEqual(calls, ['click', 'enter', 'drop']);
  // One file without `multiple`: the others are not lost without a word.
  assert.deepEqual(got, { files: ['a.txt'], rejected: ['b.txt', 'c.exe'] });
});

test('an indeterminate checkbox stays so after a click that the app does not follow', () => {
  render(h(ui.Checkbox, { indeterminate: true, checked: false, onChange: () => undefined }, 'All'));
  const box = screen.getByRole('checkbox');
  fireEvent.click(box);
  assert.ok(box.indeterminate);
});

test('keys in a control inside a tree item are its own', () => {
  const selected = [];
  render(
    h(ui.Tree, {
      'aria-label': 'Tree',
      items: [{ id: 'a', label: 'A' }],
      renderItem: () => h('input', { 'aria-label': 'Name' }),
      onSelectedChange: (id) => selected.push(id),
    }),
  );
  assert.ok(fireEvent.keyDown(screen.getByRole('textbox'), { key: ' ' }), 'the space is typed');
  assert.deepEqual(selected, []);
  fireEvent.keyDown(screen.getByRole('treeitem'), { key: 'Enter' });
  assert.deepEqual(selected, ['a']);
});

test('the sidebar toggle says whether the sidebar is open', () => {
  const clicks = [];
  const toggle = h(ui.SidebarToggle, { onClick: () => clicks.push(1), className: 'mine' });
  render(h(ui.AppLayout, { sidebar: h(ui.Sidebar), rail: h(ui.AppRail, { bottom: toggle }) }));
  const button = document.querySelector('.mine');
  const open = button.getAttribute('aria-expanded');
  fireEvent.click(button);
  assert.notEqual(button.getAttribute('aria-expanded'), open);
  assert.ok(['true', 'false'].includes(open));
  assert.equal(clicks.length, 1);
});

test('a grid row without an id is an error that says what to do', (t) => {
  t.mock.method(console, 'error', () => undefined);
  assert.throws(() => render(h(ui.DataGrid, { ...grid, rows: [{ name: 'Orders' }] })), /no "id".*Set rowKey/);
});

test('a popover can be opened and closed by the app, and says when it wants to', () => {
  const asked = [];
  const popover = (props) =>
    h(ui.Popover, { trigger: h(ui.Button, null, 'Details'), 'aria-label': 'Details', children: 'Text', ...props });
  const panel = () => screen.queryAllByRole('dialog').length;
  const { rerender } = render(popover({ open: false, onOpenChange: (open) => asked.push(open) }));
  fireEvent.click(screen.getByRole('button'));
  assert.equal(panel(), 0);
  assert.deepEqual(asked, [true]);
  rerender(popover({ open: true, className: 'mine', onOpenChange: (open) => asked.push(open) }));
  assert.ok(screen.getByRole('dialog').classList.contains('mine'));
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
  assert.deepEqual(asked, [true, false]);
  assert.equal(panel(), 1);
  cleanup();
  render(popover({ defaultOpen: true }));
  assert.equal(panel(), 1);
});

test('className reaches the panel of every dialog', () => {
  for (const name of ['CommandPalette', 'Drawer', 'Modal', 'Popover']) {
    renderSample(name, { className: 'mine' });
    assert.ok(screen.getByRole('dialog').classList.contains('mine'), name);
    cleanup();
  }
});

test('a link can look like a button', () => {
  render(h('div', null, [h(ui.Button, { key: 1 }, 'New'), h(ui.ButtonLink, { key: 2, href: '/new' }, 'New')]));
  const link = screen.getByRole('link', { name: 'New' });
  assert.equal(link.getAttribute('href'), '/new');
  assert.equal(link.className, screen.getByRole('button').className);
});

test('moving the focus, selecting and typing in a cell render only the rows they change', () => {
  const rendered = [];
  const columns = [
    { key: 'name', label: 'Name', editable: true },
    { key: 'port', label: 'Port', render: (row) => (rendered.push(row.id), row.port) },
  ];
  const rows = ['a', 'b', 'c', 'd'].map((id) => ({ id, name: id, port: 1 }));
  const changed = [];
  const onCellChange = (...change) => changed.push(change);
  render(h(ui.DataGrid, { 'aria-label': 'Grid', columns, rows, selectionMode: 'multiple', onCellChange }));
  const during = (action) => {
    rendered.length = 0;
    action();
    return [...new Set(rendered)].sort();
  };
  const cell = (row, col) => document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
  act(() => cell(1, 1).focus());
  assert.deepEqual(
    during(() => fireEvent.keyDown(cell(1, 1), { key: 'ArrowDown' })),
    ['a', 'b'],
  );
  assert.deepEqual(
    during(() => fireEvent.click(screen.getAllByRole('checkbox')[3])),
    ['b', 'c'],
  );
  fireEvent.doubleClick(cell(4, 1));
  const editor = screen.getByRole('textbox');
  assert.deepEqual(
    during(() => fireEvent.change(editor, { target: { value: 'new' } })),
    [],
  );
  fireEvent.keyDown(editor, { key: 'Enter' });
  assert.deepEqual(changed, [['d', 'name', 'new']]);
});

test('the shortcut of a search focuses it, but not while typing elsewhere or behind a dialog', () => {
  const page = (shortcut, props) =>
    h('div', null, h(ui.Search, { shortcut, ...props }), h('textarea'), h('button', null, 'Button'));
  const { container, rerender } = render(page('/'));
  const search = screen.getByRole('searchbox');
  const [textarea, button] = [container.querySelector('textarea'), screen.getByText('Button')];
  /** Presses a key on an element; says whether the search has focus and whether the key was used up. */
  const press = (element, key, options) => {
    element.focus();
    const used = !fireEvent.keyDown(element, { key, ...options });
    return [document.activeElement === search, used];
  };
  assert.equal(search.getAttribute('aria-keyshortcuts'), '/');
  assert.deepEqual(press(button, '/'), [true, true]);
  assert.deepEqual(press(search, '/'), [true, false], 'in the search itself it is text');
  assert.deepEqual(press(textarea, '/'), [false, false]);

  container.setAttribute('aria-hidden', 'true');
  assert.deepEqual(press(button, '/'), [false, false], 'behind a dialog');
  container.removeAttribute('aria-hidden');

  rerender(page('Ctrl+K'));
  assert.deepEqual(press(button, '/'), [false, false]);
  assert.deepEqual(press(textarea, 'k', { ctrlKey: true }), [true, true]);

  rerender(page('/', { disabled: true }));
  assert.deepEqual(press(button, '/'), [false, false], 'disabled');
  rerender(page(undefined));
  assert.deepEqual(press(button, '/'), [false, false], 'off by default');
  assert.equal(search.hasAttribute('aria-keyshortcuts'), false);
});

test('inline code has a copy button only when asked, and copies the text it shows at that moment', async (t) => {
  const copied = [];
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async (text) => void copied.push(text) },
    configurable: true,
  });
  t.after(() => delete navigator.clipboard);
  const ref = { current: null };
  const { rerender } = render(h(ui.Code, { ref }, 'first'));
  assert.equal(screen.queryByRole('button'), null);
  assert.equal(ref.current.tagName, 'CODE');

  rerender(h(ui.Code, { ref, copyable: true }, 'first'));
  await act(async () => screen.getByRole('button', { name: 'Copy' }).click());
  rerender(h(ui.Code, { ref, copyable: true, copyLabel: 'Copy alias' }, ' sec', h('b', null, 'ond ')));
  await act(async () => screen.getByRole('button', { name: 'Copy alias' }).click());
  assert.deepEqual(copied, ['first', 'second']);
});
