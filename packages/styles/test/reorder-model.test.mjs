import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moveItem, reorderIndexAt, reorderKeyAction, reorderMessages } from '../dist/index.js';

test('moveItem moves one item and keeps the rest in order', () => {
  assert.deepEqual(moveItem(['a', 'b', 'c', 'd'], 0, 2), ['b', 'c', 'a', 'd']);
  assert.deepEqual(moveItem(['a', 'b', 'c', 'd'], 3, 0), ['d', 'a', 'b', 'c']);
  assert.deepEqual(moveItem(['a', 'b'], 1, 9), ['a', 'b']);
});

test('keys: Space or Enter picks up; arrows, Home and End move within bounds; Space drops; Escape cancels', () => {
  assert.deepEqual(reorderKeyAction(' ', 1, 4, false), { type: 'pickUp' });
  assert.deepEqual(reorderKeyAction('Enter', 1, 4, false), { type: 'pickUp' });
  assert.equal(reorderKeyAction('ArrowDown', 1, 4, false), undefined);
  assert.deepEqual(reorderKeyAction('ArrowDown', 1, 4, true), { type: 'move', to: 2 });
  assert.deepEqual(reorderKeyAction('ArrowDown', 3, 4, true), { type: 'move', to: 3 });
  assert.deepEqual(reorderKeyAction('ArrowUp', 0, 4, true), { type: 'move', to: 0 });
  assert.deepEqual(reorderKeyAction('End', 0, 4, true), { type: 'move', to: 3 });
  assert.deepEqual(reorderKeyAction('Home', 2, 4, true), { type: 'move', to: 0 });
  assert.deepEqual(reorderKeyAction(' ', 2, 4, true), { type: 'drop' });
  assert.deepEqual(reorderKeyAction('Escape', 2, 4, true), { type: 'cancel' });
  assert.deepEqual(reorderKeyAction('Tab', 2, 4, true), { type: 'cancel' });
});

test('reorderIndexAt: past a middle, the item takes that place', () => {
  const middles = [10, 30, 50, 70];
  assert.equal(reorderIndexAt(35, middles, 1), 1);
  assert.equal(reorderIndexAt(55, middles, 1), 2);
  assert.equal(reorderIndexAt(99, middles, 1), 3);
  assert.equal(reorderIndexAt(5, middles, 2), 0);
  assert.equal(reorderIndexAt(25, middles, 2), 1);
});

test('messages count from 1', () => {
  assert.equal(reorderMessages.pickedUp('Orders', 2, 4), 'Picked up Orders. Position 2 of 4.');
});
