import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countText, initials } from '../dist/internal.js';

test('initials: the first letter of the first and the last word', () => {
  assert.equal(initials('Frank de Vries'), 'FV');
  assert.equal(initials('  frank '), 'F');
  assert.equal(initials(''), '');
  assert.equal(initials('😀 Ünal'), '😀Ü');
});

test('a count above the maximum shows the maximum with a plus', () => {
  assert.equal(countText(99, 99), '99');
  assert.equal(countText(100, 99), '99+');
});
