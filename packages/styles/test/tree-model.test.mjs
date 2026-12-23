// Run with `pnpm test` (after `pnpm build`). The tree's keyboard behaviour, shared by Angular and React.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Typeahead, treeKeyAction, treePath, visibleTreeItems } from '../dist/internal.js';

const nodes = [
  {
    id: 'adapters',
    label: 'Adapters',
    children: [
      { id: 'orders', label: 'Orders' },
      { id: 'old', label: 'Old orders', disabled: true },
      { id: 'invoices', label: 'Invoices', children: [{ id: 'pdf', label: 'PDF' }] },
    ],
  },
  { id: 'config', label: 'Configuration' },
  { id: 'locked', label: 'Locked', disabled: true },
];
const visible = (...open) => visibleTreeItems(nodes, new Set(open));
const ids = (items) => items.map((item) => item.node.id);

test('shows the top level and the children of open items, with level and position', () => {
  assert.deepEqual(ids(visible()), ['adapters', 'config', 'locked']);
  assert.deepEqual(ids(visible('adapters')), ['adapters', 'orders', 'old', 'invoices', 'config', 'locked']);
  // Closed parent hides its open children.
  assert.deepEqual(ids(visible('invoices')), ['adapters', 'config', 'locked']);
  const invoices = visible('adapters').find((item) => item.node.id === 'invoices');
  assert.deepEqual(
    { level: invoices.level, setSize: invoices.setSize, posInSet: invoices.posInSet, parentId: invoices.parentId },
    { level: 2, setSize: 3, posInSet: 3, parentId: 'adapters' },
  );
});

test('up and down skip disabled items and stop at the ends', () => {
  const items = visible('adapters');
  assert.deepEqual(treeKeyAction(items, 'orders', 'ArrowDown'), { type: 'focus', id: 'invoices' });
  assert.deepEqual(treeKeyAction(items, 'invoices', 'ArrowUp'), { type: 'focus', id: 'orders' });
  assert.equal(treeKeyAction(items, 'config', 'ArrowDown'), undefined);
  assert.equal(treeKeyAction(items, 'adapters', 'ArrowUp'), undefined);
  assert.deepEqual(treeKeyAction(items, 'invoices', 'Home'), { type: 'focus', id: 'adapters' });
  assert.deepEqual(treeKeyAction(items, 'adapters', 'End'), { type: 'focus', id: 'config' });
});

test('right opens, then goes to the first child; left closes, then goes to the parent', () => {
  assert.deepEqual(treeKeyAction(visible(), 'adapters', 'ArrowRight'), { type: 'expand', id: 'adapters' });
  assert.deepEqual(treeKeyAction(visible('adapters'), 'adapters', 'ArrowRight'), { type: 'focus', id: 'orders' });
  assert.equal(treeKeyAction(visible('adapters'), 'orders', 'ArrowRight'), undefined);
  assert.deepEqual(treeKeyAction(visible('adapters'), 'adapters', 'ArrowLeft'), { type: 'collapse', id: 'adapters' });
  assert.deepEqual(treeKeyAction(visible('adapters'), 'orders', 'ArrowLeft'), { type: 'focus', id: 'adapters' });
  assert.equal(treeKeyAction(visible(), 'config', 'ArrowLeft'), undefined);
});

test('enter and space select, but not a disabled item', () => {
  assert.deepEqual(treeKeyAction(visible(), 'config', 'Enter'), { type: 'select', id: 'config' });
  assert.deepEqual(treeKeyAction(visible(), 'config', ' '), { type: 'select', id: 'config' });
  assert.equal(treeKeyAction(visible('adapters'), 'old', 'Enter'), undefined);
  assert.equal(treeKeyAction(visible(), 'config', 'Tab'), undefined);
});

test('typing goes to the next item that starts with the letters', () => {
  const items = visible('adapters');
  assert.deepEqual(treeKeyAction(items, 'adapters', 'o', 'o'), { type: 'focus', id: 'orders' });
  // Again: the next one, wrapping, skipping the disabled "Old orders".
  assert.deepEqual(treeKeyAction(items, 'orders', 'o', 'o'), { type: 'focus', id: 'orders' });
  assert.deepEqual(treeKeyAction(items, 'adapters', 'n', 'con'), { type: 'focus', id: 'config' });
  assert.deepEqual(treeKeyAction(items, 'adapters', 'i', 'in'), { type: 'focus', id: 'invoices' });

  const typeahead = new Typeahead(500);
  assert.equal(typeahead.type('c', 0), 'c');
  assert.equal(typeahead.type('o', 100), 'co');
  assert.equal(typeahead.type(' ', 200), 'co ');
  assert.equal(typeahead.type('x', 1000), 'x');
  assert.equal(typeahead.type(' ', 2000), undefined);
  assert.equal(typeahead.type('ArrowDown', 2100), undefined);
});

test('path to an item', () => {
  assert.deepEqual(treePath(nodes, 'pdf'), ['adapters', 'invoices', 'pdf']);
  assert.equal(treePath(nodes, 'missing'), undefined);
});
