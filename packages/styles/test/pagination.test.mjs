import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageRange } from '../dist/internal.js';

test('the rows of a page, and none without rows', () => {
  assert.deepEqual(pageRange(2, 10, 25), { from: 11, to: 20, current: 2, pages: 3 });
  assert.deepEqual(pageRange(1, 10, 0), { from: 0, to: 0, current: 1, pages: 1 });
});

test('a page that no longer exists becomes the nearest one', () => {
  assert.deepEqual(pageRange(10, 10, 25), { from: 21, to: 25, current: 3, pages: 3 });
  assert.equal(pageRange(0, 10, 25).current, 1);
});
