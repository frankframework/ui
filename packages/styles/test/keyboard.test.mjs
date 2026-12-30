import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ariaKeyShortcuts, hasModifier, isComposing, matchesShortcut } from '../dist/internal.js';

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

test('a shortcut matches its key, however the keyboard makes it', () => {
  assert.equal(matchesShortcut({ key: '/' }, '/'), true);
  assert.equal(matchesShortcut({ key: '/', shiftKey: true }, '/'), true, 'Shift+7 on a German keyboard');
  assert.equal(matchesShortcut({ key: '/', ctrlKey: true }, '/'), false);
  assert.equal(matchesShortcut({ key: 'k', ctrlKey: true }, 'Ctrl+K'), true);
  assert.equal(matchesShortcut({ key: 'k', metaKey: true }, 'Ctrl+K'), true, 'Cmd on a Mac');
  assert.equal(matchesShortcut({ key: 'k' }, 'Ctrl+K'), false);
  assert.equal(matchesShortcut({ key: 'K', ctrlKey: true, shiftKey: true }, 'Ctrl+K'), false);
  assert.equal(matchesShortcut({ key: 'K', ctrlKey: true, shiftKey: true }, 'Ctrl+Shift+K'), true);
  assert.equal(matchesShortcut({ key: '+', ctrlKey: true }, 'Ctrl++'), true);
  assert.equal(matchesShortcut({ key: 's', altKey: true }, 's'), false);
  assert.equal(matchesShortcut({ key: 'k', ctrlKey: true }, 'Alt+K'), false, 'an unknown modifier never matches');
});

test('a shortcut is written for aria-keyshortcuts with Cmd as well', () => {
  assert.equal(ariaKeyShortcuts('/'), '/');
  assert.equal(ariaKeyShortcuts('Ctrl+Shift+K'), 'Control+Shift+K Meta+Shift+K');
  assert.equal(ariaKeyShortcuts(''), undefined);
  assert.equal(ariaKeyShortcuts(undefined), undefined);
});
