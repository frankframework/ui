import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasModifier, isComposing } from '../dist/internal.js';

test('Ctrl, Cmd and Alt make a shortcut; Shift does not', () => {
  assert.equal(hasModifier({ ctrlKey: true }), true);
  assert.equal(hasModifier({ metaKey: true }), true);
  assert.equal(hasModifier({ altKey: true }), true);
  assert.equal(hasModifier({ shiftKey: true }), false);
});

test('a key of an input method is recognised, also the last Enter in Safari', () => {
  assert.equal(isComposing({ isComposing: true, keyCode: 13 }), true);
  assert.equal(isComposing({ isComposing: false, keyCode: 229 }), true);
  assert.equal(isComposing({ isComposing: false, keyCode: 13 }), false);
});
