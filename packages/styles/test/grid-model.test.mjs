import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  gridKeyAction,
  gridLayout,
  gridSegments,
  resizeGridColumn,
  sortGridRows,
  toggleAllRows,
} from '../dist/internal.js';

// Header plus 10 rows, 3 columns; column 2 editable, columns 0 and 2 sortable.
const shape = {
  rows: 11,
  cols: 3,
  pageSize: 4,
  editable: (row, col) => row > 0 && col === 2,
  sortable: (col) => col !== 1,
  selectionMode: 'multiple',
};
const key = (k, mods = {}) => ({ key: k, ...mods });

test('arrows move one cell and stop at the edges', () => {
  assert.deepEqual(gridKeyAction(key('ArrowDown'), { row: 1, col: 1 }, shape), { type: 'focus', row: 2, col: 1 });
  assert.deepEqual(gridKeyAction(key('ArrowUp'), { row: 0, col: 1 }, shape), { type: 'focus', row: 0, col: 1 });
  assert.deepEqual(gridKeyAction(key('ArrowRight'), { row: 3, col: 2 }, shape), { type: 'focus', row: 3, col: 2 });
  assert.deepEqual(gridKeyAction(key('ArrowLeft'), { row: 3, col: 2 }, shape), { type: 'focus', row: 3, col: 1 });
});

test('Home and End within the row; with Ctrl the whole grid', () => {
  assert.deepEqual(gridKeyAction(key('Home'), { row: 4, col: 2 }, shape), { type: 'focus', row: 4, col: 0 });
  assert.deepEqual(gridKeyAction(key('End'), { row: 4, col: 0 }, shape), { type: 'focus', row: 4, col: 2 });
  assert.deepEqual(gridKeyAction(key('Home', { ctrlKey: true }), { row: 4, col: 2 }, shape), {
    type: 'focus',
    row: 0,
    col: 0,
  });
  assert.deepEqual(gridKeyAction(key('End', { metaKey: true }), { row: 4, col: 0 }, shape), {
    type: 'focus',
    row: 10,
    col: 2,
  });
});

test('Page Up and Page Down move a page of rows, not into the header from below', () => {
  assert.deepEqual(gridKeyAction(key('PageDown'), { row: 1, col: 0 }, shape), { type: 'focus', row: 5, col: 0 });
  assert.deepEqual(gridKeyAction(key('PageDown'), { row: 9, col: 0 }, shape), { type: 'focus', row: 10, col: 0 });
  assert.deepEqual(gridKeyAction(key('PageUp'), { row: 3, col: 0 }, shape), { type: 'focus', row: 1, col: 0 });
  assert.deepEqual(gridKeyAction(key('PageDown'), { row: 0, col: 0 }, shape), { type: 'focus', row: 4, col: 0 });
});

test('the header sorts with Enter and Space, where the column sorts', () => {
  assert.deepEqual(gridKeyAction(key('Enter'), { row: 0, col: 0 }, shape), { type: 'sort' });
  assert.deepEqual(gridKeyAction(key(' '), { row: 0, col: 2 }, shape), { type: 'sort' });
  assert.equal(gridKeyAction(key('Enter'), { row: 0, col: 1 }, shape), undefined);
});

test('editing: Enter, F2 or typing on an editable cell; Space selects; Ctrl+A selects all', () => {
  assert.deepEqual(gridKeyAction(key('Enter'), { row: 2, col: 2 }, shape), { type: 'edit' });
  assert.deepEqual(gridKeyAction(key('F2'), { row: 2, col: 2 }, shape), { type: 'edit' });
  assert.deepEqual(gridKeyAction(key('x'), { row: 2, col: 2 }, shape), { type: 'edit', initial: 'x' });
  assert.equal(gridKeyAction(key('x'), { row: 2, col: 0 }, shape), undefined);
  assert.equal(gridKeyAction(key('Enter'), { row: 2, col: 0 }, shape), undefined);
  assert.deepEqual(gridKeyAction(key(' '), { row: 2, col: 2 }, shape), { type: 'select' });
  assert.deepEqual(gridKeyAction(key('a', { ctrlKey: true }), { row: 2, col: 0 }, shape), { type: 'selectAll' });
  assert.equal(gridKeyAction(key(' '), { row: 2, col: 0 }, { ...shape, selectionMode: 'none' }), undefined);
});

test('sortGridRows: numbers as numbers, text with numeric collation, empty last', () => {
  const rows = [{ v: 'item10' }, { v: 'item2' }, { v: null }, { v: 'Item1' }];
  assert.deepEqual(
    sortGridRows(rows, 'v', 'ascending', 'en').map((r) => r.v),
    ['Item1', 'item2', 'item10', null],
  );
  assert.deepEqual(
    sortGridRows([{ n: 10 }, { n: 9 }], 'n', 'descending').map((r) => r.n),
    [10, 9],
  );
});

test('shortcuts of the browser are left alone: Alt with anything, Ctrl and Cmd except Home, End and A', () => {
  const at = { row: 1, col: 1 };
  assert.equal(gridKeyAction({ key: 'ArrowLeft', altKey: true }, at, shape), undefined);
  assert.equal(gridKeyAction({ key: 'ArrowLeft', metaKey: true }, at, shape), undefined);
  assert.equal(gridKeyAction({ key: 'Enter', ctrlKey: true }, at, shape), undefined);
  assert.equal(gridKeyAction({ key: 'Home', ctrlKey: true }, at, shape)?.type, 'focus');
});

test('select all keeps the selected rows that are filtered out', () => {
  assert.deepEqual(toggleAllRows(['r5'], ['r1', 'r2']), ['r5', 'r1', 'r2']);
  assert.deepEqual(toggleAllRows(['r5', 'r1'], ['r1', 'r2']), ['r5', 'r1', 'r2']);
  assert.deepEqual(toggleAllRows(['r5', 'r1', 'r2'], ['r1', 'r2']), ['r5']);
});

test('dates sort by time; an invalid one comes last', () => {
  const rows = [
    { id: 'jan', on: new Date('2026-01-05') },
    { id: 'none', on: new Date('?') },
    { id: 'dec', on: new Date('2025-12-01') },
  ];
  const ids = (direction) => sortGridRows(rows, 'on', direction).map((row) => row.id);
  assert.deepEqual(ids('ascending'), ['dec', 'jan', 'none']);
  assert.deepEqual(ids('descending'), ['jan', 'dec', 'none']);
});

test('columns share the room, or make the table as wide as they are together', () => {
  const columns = [{ key: 'a', width: 200 }, { key: 'b' }, { key: 'c', width: 100, minWidth: 80 }];
  assert.deepEqual(gridLayout(columns, {}, true), { widths: [200, undefined, 100], width: null, minWidth: '468px' });
  assert.deepEqual(gridLayout(columns, { b: 90, a: 50 }, false), {
    widths: [50, 90, 100],
    width: '240px',
    minWidth: null,
  });
  assert.deepEqual(resizeGridColumn({ a: 1 }, columns[2], 12.4), { a: 1, c: 80 });
  assert.deepEqual(resizeGridColumn({}, columns[0], 100.6), { a: 101 });
});

test('Shift with Left and Right on a header resizes, elsewhere it moves', () => {
  const resizable = { ...shape, resizable: (col) => col > 0 };
  const press = (name, at) => gridKeyAction(key(name, { shiftKey: true }), at, resizable);
  assert.deepEqual(press('ArrowRight', { row: 0, col: 1 }), { type: 'resize', by: 16 });
  assert.deepEqual(press('ArrowLeft', { row: 0, col: 1 }), { type: 'resize', by: -16 });
  assert.equal(press('ArrowRight', { row: 0, col: 0 }).type, 'focus');
  assert.equal(press('ArrowRight', { row: 1, col: 1 }).type, 'focus');
});

test('virtual rows: what shows, the focused row, and gaps that add up to all rows', () => {
  const view = { first: 100, fits: 10, rowHeight: 50 };
  const height = (segments) => segments.reduce((sum, s) => sum + ('gap' in s ? s.height : 50), 0);
  const rows = (segments) => segments.filter((s) => 'row' in s).map((s) => s.row);
  for (const keep of [-1, 0, 5, 104, 118, 999]) {
    const segments = gridSegments(1000, view, keep);
    assert.equal(height(segments), 50_000, `keep ${keep}`);
    const shown = rows(segments);
    assert.deepEqual([shown.includes(92), shown.includes(117)], [true, true]);
    assert.equal(keep === -1 || shown.includes(keep), true);
    assert.equal(shown.length, keep >= 92 && keep < 118 ? 26 : keep === -1 ? 26 : 27);
  }
  assert.deepEqual(gridSegments(0, view, -1), []);
  // Fewer rows than before (a filter): never nothing at all.
  assert.ok(rows(gridSegments(3, view, -1)).length > 0);
});
