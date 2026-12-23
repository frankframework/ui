import { test } from 'node:test';
import assert from 'node:assert/strict';
import { feedKeyAction } from '../dist/internal.js';

test('Page Down and Page Up move between articles; past the last, more loads', () => {
  assert.deepEqual(feedKeyAction({ key: 'PageDown' }, 0, 3), { type: 'focus', index: 1 });
  assert.deepEqual(feedKeyAction({ key: 'PageDown' }, 2, 3), { type: 'loadMore' });
  assert.deepEqual(feedKeyAction({ key: 'PageUp' }, 2, 3), { type: 'focus', index: 1 });
  assert.equal(feedKeyAction({ key: 'PageUp' }, 0, 3), undefined);
});

test('Ctrl+End and Ctrl+Home leave the feed', () => {
  assert.deepEqual(feedKeyAction({ key: 'End', ctrlKey: true }, 1, 3), { type: 'leave', to: 'after' });
  assert.deepEqual(feedKeyAction({ key: 'Home', metaKey: true }, 1, 3), { type: 'leave', to: 'before' });
  assert.equal(feedKeyAction({ key: 'End' }, 1, 3), undefined);
});
