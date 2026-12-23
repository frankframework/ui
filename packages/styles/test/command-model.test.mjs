import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterCommands, firstCommand, flattenCommands, isCommandPaletteKey, nextCommand } from '../dist/internal.js';

const commands = [
  { id: 'adapters', label: 'Go to adapters', group: 'Navigation' },
  { id: 'logs', label: 'Go to logs', group: 'Navigation', keywords: ['logging'] },
  { id: 'reload', label: 'Reload configuration', group: 'Actions', shortcut: 'Ctrl+R' },
  { id: 'prefs', label: 'Preferences', group: 'Actions', keywords: ['settings'] },
  { id: 'theme', label: 'Thème donker', disabled: true },
];

test('an empty query lists everything in groups, in the first order', () => {
  const groups = filterCommands(commands, '');
  assert.deepEqual(
    groups.map((g) => g.name),
    ['Navigation', 'Actions', ''],
  );
  assert.equal(flattenCommands(groups).length, 5);
});

test('every word must match the label or keywords; case and accents ignored', () => {
  assert.deepEqual(
    flattenCommands(filterCommands(commands, 'go LOG')).map((c) => c.id),
    ['logs'],
  );
  assert.deepEqual(
    flattenCommands(filterCommands(commands, 'settings')).map((c) => c.id),
    ['prefs'],
  );
  assert.deepEqual(
    flattenCommands(filterCommands(commands, 'theme')).map((c) => c.id),
    ['theme'],
  );
  assert.deepEqual(filterCommands(commands, 'nothing'), []);
});

test('labels that start with the query come first within a group', () => {
  const list = [
    { id: 'a', label: 'Open reload log' },
    { id: 'b', label: 'Reload' },
  ];
  assert.deepEqual(
    flattenCommands(filterCommands(list, 'reload')).map((c) => c.id),
    ['b', 'a'],
  );
});

test('Up and Down wrap and skip disabled commands', () => {
  assert.equal(nextCommand('ArrowDown', 0, commands), 1);
  assert.equal(nextCommand('ArrowDown', 3, commands), 0);
  assert.equal(nextCommand('ArrowUp', 0, commands), 3);
  assert.equal(nextCommand('Enter', 0, commands), undefined);
  assert.equal(firstCommand([{ id: 'x', label: 'x', disabled: true }]), -1);
});

test('Ctrl+K or Cmd+K', () => {
  assert.equal(isCommandPaletteKey({ key: 'k', ctrlKey: true }), true);
  assert.equal(isCommandPaletteKey({ key: 'K', metaKey: true }), true);
  assert.equal(isCommandPaletteKey({ key: 'k' }), false);
});
