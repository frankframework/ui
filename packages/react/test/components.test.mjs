// What the browser tests (tests/parity) do not cover: native forms, refs, attributes and callbacks.
import './dom.mjs';
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { createElement as h, createRef, Fragment, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import * as ui from '../dist/index.js';

afterEach(cleanup);
const options = [
  { value: 'test', label: 'Test' },
  { value: 'prod', label: 'Production' },
];

test('controls submit their value with a native form', () => {
  const { container } = render(
    h('form', null, [
      h(ui.Select, { key: 1, name: 'select', 'aria-label': 'Select', options, defaultValue: 'test' }),
      h(ui.ComboBox, { key: 2, name: 'combobox', 'aria-label': 'Combo box', options, defaultValue: 'prod' }),
      h(ui.NumberField, { key: 3, name: 'number', 'aria-label': 'Number', defaultValue: 4 }),
      h(ui.DatePicker, { key: 4, name: 'date', 'aria-label': 'Date', defaultValue: '2026-12-21' }),
      h(ui.DateTimePicker, { key: 7, name: 'at', 'aria-label': 'At', defaultValue: '2026-12-21T14:30' }),
      h(ui.DateRangePicker, {
        key: 8,
        startName: 'from',
        endName: 'to',
        'aria-label': 'Period',
        defaultValue: { start: '2026-12-07', end: null },
      }),
      h(ui.MultiSelect, { key: 6, name: 'multi', 'aria-label': 'Multi', options, defaultValue: ['test', 'prod'] }),
      h(ui.Slider, { key: 5, name: 'slider', 'aria-label': 'Slider', defaultValue: [20, 80] }),
    ]),
  );
  const data = new FormData(container.querySelector('form'));
  assert.deepEqual(
    ['select', 'combobox', 'number', 'date', 'slider', 'multi', 'at', 'from', 'to'].map((name) => data.getAll(name)),
    [
      ['test'],
      ['prod'],
      ['4'],
      ['2026-12-21'],
      ['20', '80'],
      ['test', 'prod'],
      ['2026-12-21T14:30'],
      ['2026-12-07'],
      [''],
    ],
  );
});

test('a ref on a control focuses it', () => {
  for (const [Control, props] of [
    [ui.Select, { options }],
    [ui.ComboBox, { options }],
    [ui.MultiSelect, { options }],
    [ui.NumberField, {}],
    [ui.DatePicker, {}],
    [ui.Slider, {}],
    [ui.Search, {}],
    [ui.TextInput, {}],
    [ui.PasswordInput, {}],
  ]) {
    const ref = createRef();
    const { container } = render(h(Control, { ref, 'aria-label': 'Control', ...props }));
    act(() => ref.current.focus());
    assert.ok(container.contains(document.activeElement) && document.activeElement !== document.body, Control.name);
    cleanup();
  }
});

test('clearing a Search with a ref of its own keeps focus in the field', () => {
  const ref = createRef();
  render(h(ui.Search, { ref, defaultValue: 'frank' }));
  fireEvent.click(screen.getByRole('button', { name: 'Clear search', hidden: true }));
  assert.equal(ref.current.value, '');
  assert.equal(document.activeElement, ref.current);
});

test('native attributes reach the element', () => {
  const column = [{ key: 'id', label: 'Id' }];
  const cases = {
    Button: {},
    Card: { title: 'Card' },
    Container: {},
    DataGrid: { 'aria-label': 'Grid', columns: column, rows: [{ id: 'a' }] },
    DocumentTabs: { label: 'Files', tabs: [{ id: 'a', label: 'A' }] },
    EnvChip: { environment: 'test' },
    EnvSummary: { environment: 'test', status: 'healthy' },
    EnvSwitcher: {},
    FileDropArea: { onFiles: () => undefined },
    FilterToolbar: {},
    FormField: { label: 'Name' },
    NumberField: { 'aria-label': 'Number' },
    PageBanner: { title: 'Title' },
    Pagination: { pageSize: 10, total: 20 },
    ProgressMeter: { label: 'CPU', value: 10 },
    RadioGroup: { 'aria-label': 'Radios', options },
    ReorderList: { 'aria-label': 'List', items: [{ id: 'a', label: 'A' }], onReorder: () => undefined },
    SegmentedControl: { 'aria-label': 'Segments', options },
    MultiSelect: { 'aria-label': 'Multi', options },
    Select: { 'aria-label': 'Select', options },
    Slider: { 'aria-label': 'Slider' },
    SplitView: { label: 'Split', start: null, end: null },
    StatusBadge: { status: 'healthy' },
    TagGroup: { label: 'Tags', items: [{ id: 'a', label: 'A' }] },
    Tree: { 'aria-label': 'Tree', items: [{ id: 'a', label: 'A' }] },
  };
  for (const [name, props] of Object.entries(cases)) {
    assert.ok(ui[name], `${name} is exported`);
    const { container } = render(h(ui[name], { 'data-test': 'yes', ...props }));
    assert.ok(container.querySelector('[data-test=yes]'), `${name} passes data-test on`);
    cleanup();
  }
});

test('messages: a provider replaces texts, an inner one goes over it, a prop wins', () => {
  const page = { pageSize: 10, total: 25 };
  render(
    h(ui.MessagesProvider, { messages: { pagination: 'Paginering', nextPage: 'Volgende' } }, [
      h(ui.Pagination, { key: 1, ...page }),
      h(
        ui.MessagesProvider,
        { key: 2, messages: { pagination: 'Seiten' } },
        h(ui.Pagination, { ...page, 'data-inner': '' }),
      ),
      h(ui.Pagination, { key: 3, ...page, label: 'Orders' }),
    ]),
  );
  const names = screen.getAllByRole('navigation').map((element) => element.getAttribute('aria-label'));
  assert.deepEqual(names, ['Paginering', 'Seiten', 'Orders']);
  assert.equal(screen.getAllByRole('button', { name: 'Volgende' }).length, 3);
});

test('a pane toggle calls the latest onOpenChange', () => {
  const seen = [];
  function App() {
    const [count, setCount] = useState(0);
    return h(Fragment, null, [
      h('button', { key: 1, onClick: () => setCount(count + 1) }, 'Count'),
      h(ui.PaneLayout, { key: 2 }, [
        h(ui.Pane, { key: 1, side: 'start', label: 'Files', onOpenChange: () => seen.push(count) }),
        h(ui.PaneToggle, { key: 2, side: 'start' }),
      ]),
    ]);
  }
  render(h(App));
  fireEvent.click(screen.getByText('Count'));
  fireEvent.click(screen.getByText('Count'));
  fireEvent.click(screen.getByRole('button', { name: 'Hide Files' }));
  assert.deepEqual(seen, [2]);
});

test('a calendar follows a value from outside to its month', () => {
  const calendar = (value) => h(ui.Calendar, { 'aria-label': 'Date', value });
  const { rerender } = render(calendar('2026-12-21'));
  rerender(calendar('2027-05-03'));
  assert.ok(document.querySelector('[data-date="2027-05-03"][aria-selected=true]'));
});

test('the details of a table row span every cell, also those in a fragment', () => {
  const cells = h(Fragment, null, [h(ui.TableCell, { key: 1 }, 'a'), h(ui.TableCell, { key: 2 }, 'b')]);
  const row = h(ui.TableRow, { details: 'More', defaultExpanded: true }, cells, h(ui.TableCell, null, 'c'));
  const { container } = render(h(ui.Table, null, h('tbody', null, row)));
  assert.equal(container.querySelector('td[colspan]').colSpan, 4);
});

test('the calendar goes on working at the last date there is', () => {
  render(h(ui.Calendar, { 'aria-label': 'Date', defaultValue: '9999-12-31' }));
  const day = document.querySelector('[data-date="9999-12-31"]');
  fireEvent.keyDown(day, { key: 'ArrowRight' });
  fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
  assert.ok(document.querySelector('[data-date="9999-12-31"][tabindex="0"]'));
});

test('a grid with manualSort leaves the order of the rows to the app', () => {
  const props = {
    'aria-label': 'Grid',
    columns: [{ key: 'id', label: 'Id', sortable: true }],
    rows: [{ id: 'b' }, { id: 'a' }],
    sort: { column: 'id', direction: 'ascending' },
  };
  const order = () => [...document.querySelectorAll('tbody td')].map((cell) => cell.textContent);
  const { rerender } = render(h(ui.DataGrid, props));
  assert.deepEqual(order(), ['a', 'b']);
  rerender(h(ui.DataGrid, { ...props, manualSort: true }));
  assert.deepEqual(order(), ['b', 'a']);
  assert.ok(document.querySelector('[aria-sort=ascending]'));
});

test('useTheme starts with what the server rendered, so a dark page hydrates without a mismatch', (t) => {
  window.matchMedia ??= () => ({ matches: false, addEventListener: () => undefined });
  localStorage.setItem('ff-theme', 'dark');
  const App = () => h('p', null, ui.useTheme().theme);
  const container = document.createElement('div');
  container.innerHTML = renderToString(h(App));
  assert.equal(container.textContent, 'light');
  document.body.append(container);
  const errors = t.mock.method(console, 'error', () => undefined);
  render(h(App), { container, hydrate: true });
  assert.equal(container.textContent, 'dark');
  assert.equal(errors.mock.callCount(), 0);
});
