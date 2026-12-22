import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  paneDistance,
  paneDragAt,
  paneKeyAction,
  paneStorageKey,
  readPaneMemory,
  writePaneMemory,
} from '../dist/index.js';

const limits = { min: 200, max: 500, step: 16 };

test('the arrow away from the pane edge widens it, within the limits', () => {
  assert.deepEqual(paneKeyAction('ArrowRight', 'start', 300, limits), { open: true, size: 316 });
  assert.deepEqual(paneKeyAction('ArrowLeft', 'start', 300, limits), { open: true, size: 284 });
  assert.deepEqual(paneKeyAction('ArrowLeft', 'end', 300, limits), { open: true, size: 316 });
  assert.deepEqual(paneKeyAction('ArrowRight', 'end', 210, limits), { open: true, size: 200 });
  assert.deepEqual(paneKeyAction('ArrowRight', 'start', 495, limits), { open: true, size: 500 });
  assert.equal(paneKeyAction('ArrowUp', 'start', 300, limits), undefined);
});

test('Home and End go to the limits; Enter collapses', () => {
  assert.deepEqual(paneKeyAction('Home', 'start', 300, limits), { open: true, size: 200 });
  assert.deepEqual(paneKeyAction('End', 'end', 300, limits), { open: true, size: 500 });
  assert.deepEqual(paneKeyAction('Enter', 'start', 300, limits), { open: false });
  assert.equal(paneKeyAction('x', 'start', 300, limits), undefined);
});

test('dragging below half the minimum snaps closed, between that and the minimum holds at it', () => {
  assert.deepEqual(paneDragAt(350.4, limits), { open: true, size: 350 });
  assert.deepEqual(paneDragAt(150, limits), { open: true, size: 200 });
  assert.deepEqual(paneDragAt(99, limits), { open: false });
  assert.deepEqual(paneDragAt(900, limits), { open: true, size: 500 });
});

test('the distance is measured from the pane edge of the page', () => {
  assert.equal(paneDistance('start', 350, { left: 50, right: 90 }), 300);
  assert.equal(paneDistance('end', 700, { left: 960, right: 1000 }), 300);
});

test('memory survives a round trip and ignores anything malformed', () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const key = paneStorageKey('studio', 'end');
  assert.equal(key, 'ff-pane:studio:end');
  assert.equal(readPaneMemory(storage, key), undefined);
  writePaneMemory(storage, key, { size: 320, open: false });
  assert.deepEqual(readPaneMemory(storage, key), { size: 320, open: false });
  store.set(key, '{"size":"wide"}');
  assert.equal(readPaneMemory(storage, key), undefined);
  store.set(key, 'not json');
  assert.equal(readPaneMemory(storage, key), undefined);
  assert.equal(readPaneMemory(undefined, key), undefined);
  writePaneMemory(
    {
      setItem: () => {
        throw new Error('full');
      },
    },
    key,
    { size: 1, open: true },
  );
});
