// Server rendering: nothing touches the browser while it renders, and a remembered pane hydrates without a mismatch.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import * as ui from '../dist/index.js';

const options = [{ value: 'a', label: 'A' }];
const panes = h(ui.PaneLayout, { storageKey: 'app' }, h(ui.Pane, { side: 'start', label: 'Files' }));

test('components render on a server', () => {
  assert.equal(typeof document, 'undefined');
  const html = renderToString([
    h(ui.AppLayout, { key: 1 }, 'Page'),
    h(ui.DataGrid, { key: 2, 'aria-label': 'Grid', columns: [{ key: 'id', label: 'Id' }], rows: [{ id: 'row' }] }),
    h(ui.DatePicker, { key: 3, 'aria-label': 'Date', defaultValue: '2026-12-21' }),
    h(ui.Calendar, { key: 4, 'aria-label': 'Calendar' }),
    h(ui.NumberField, { key: 5, 'aria-label': 'Number', defaultValue: 3 }),
    h(ui.Slider, { key: 6, 'aria-label': 'Slider' }),
    h(ui.Select, { key: 7, 'aria-label': 'Select', options }),
    h(ui.Tree, { key: 8, 'aria-label': 'Tree', items: [{ id: 'a', label: 'Leaf' }] }),
    h(ui.ToastProvider, { key: 9, children: 'App' }),
    h('div', { key: 10 }, panes),
  ]);
  for (const text of ['row', '2026-12-21', 'Leaf', 'Files']) assert.match(html, new RegExp(text));
});

test('a pane that remembers its size hydrates, then shows it', async () => {
  const html = renderToString(panes);
  await import('./dom.mjs');
  localStorage.setItem('ff-pane:app:start', JSON.stringify({ size: 420, open: true }));
  document.body.innerHTML = html;
  const { act } = await import('react');
  const { hydrateRoot } = await import('react-dom/client');
  const errors = [];
  await act(() => hydrateRoot(document.body, panes, { onRecoverableError: (error) => errors.push(error) }));
  assert.deepEqual(errors, []);
  assert.equal(document.querySelector('[role=separator]').getAttribute('aria-valuenow'), '420');
});
