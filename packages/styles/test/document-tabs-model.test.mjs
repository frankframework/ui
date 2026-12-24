import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  documentTabFallback,
  documentTabKeyAction,
  documentTabKeyMode,
  documentTabOverflow,
  documentTabScrollBy,
} from '../dist/internal.js';

const ids = ['a', 'b', 'c'];

test('left and right move and wrap; Home and End go to the ends; Delete closes', () => {
  assert.deepEqual(documentTabKeyAction('ArrowRight', ids, 'a'), { select: 'b' });
  assert.deepEqual(documentTabKeyAction('ArrowRight', ids, 'c'), { select: 'a' });
  assert.deepEqual(documentTabKeyAction('ArrowLeft', ids, 'a'), { select: 'c' });
  assert.deepEqual(documentTabKeyAction('Home', ids, 'b'), { select: 'a' });
  assert.deepEqual(documentTabKeyAction('End', ids, 'b'), { select: 'c' });
  assert.deepEqual(documentTabKeyAction('Delete', ids, 'b'), { close: 'b' });
  assert.equal(documentTabKeyAction('ArrowDown', ids, 'b'), undefined);
  assert.equal(documentTabKeyAction('ArrowRight', ids, 'x'), undefined);
});

test('when the open tab goes, its right neighbour shows, or the left one at the end', () => {
  assert.equal(documentTabFallback(ids, ['a', 'c'], 'b'), 'c');
  assert.equal(documentTabFallback(ids, ['a', 'b'], 'c'), 'b');
  assert.equal(documentTabFallback(ids, ['b', 'c'], 'c'), 'c');
  assert.equal(documentTabFallback(ids, ['a'], 'c'), 'a');
  assert.equal(documentTabFallback(ids, ['x'], 'c'), 'x');
  assert.equal(documentTabFallback(['a'], [], 'a'), undefined);
});

test('the fades show where the strip can still scroll', () => {
  assert.deepEqual(documentTabOverflow({ scrollLeft: 0, scrollWidth: 300, clientWidth: 300 }), {
    before: false,
    after: false,
  });
  assert.deepEqual(documentTabOverflow({ scrollLeft: 0, scrollWidth: 600, clientWidth: 300 }), {
    before: false,
    after: true,
  });
  assert.deepEqual(documentTabOverflow({ scrollLeft: 150, scrollWidth: 600, clientWidth: 300 }), {
    before: true,
    after: true,
  });
  assert.deepEqual(documentTabOverflow({ scrollLeft: 300, scrollWidth: 600, clientWidth: 300 }), {
    before: true,
    after: false,
  });
});

test('Ctrl or Cmd with Shift moves a tab one place, and stops at the ends', () => {
  assert.deepEqual(documentTabKeyAction('ArrowRight', ids, 'a', 'move'), { move: 'a', to: 1 });
  assert.deepEqual(documentTabKeyAction('ArrowLeft', ids, 'c', 'move'), { move: 'c', to: 1 });
  assert.deepEqual(documentTabKeyAction('ArrowLeft', ids, 'a', 'move'), { move: 'a', to: 0 });
  assert.deepEqual(documentTabKeyAction('ArrowRight', ids, 'c', 'move'), { move: 'c', to: 2 });
  assert.equal(documentTabKeyAction('Delete', ids, 'a', 'move'), undefined);
  assert.equal(documentTabKeyAction('ArrowRight', ids, 'a', 'ignore'), undefined);
});

test('only plain keys navigate; Ctrl or Cmd with Shift moves when reorderable; other modifiers are left alone', () => {
  const keys = { ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };
  assert.equal(documentTabKeyMode(keys, true), 'navigate');
  assert.equal(documentTabKeyMode({ ...keys, ctrlKey: true, shiftKey: true }, true), 'move');
  assert.equal(documentTabKeyMode({ ...keys, metaKey: true, shiftKey: true }, true), 'move');
  assert.equal(documentTabKeyMode({ ...keys, ctrlKey: true, shiftKey: true }, false), 'ignore');
  assert.equal(documentTabKeyMode({ ...keys, ctrlKey: true }, true), 'ignore');
  assert.equal(documentTabKeyMode({ ...keys, altKey: true }, true), 'ignore');
});

test('dragging near an edge of the strip scrolls it', () => {
  const strip = { left: 100, right: 500 };
  assert.equal(documentTabScrollBy(110, strip), -12);
  assert.equal(documentTabScrollBy(490, strip), 12);
  assert.equal(documentTabScrollBy(300, strip), 0);
});
