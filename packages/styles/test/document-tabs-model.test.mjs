import { test } from 'node:test';
import assert from 'node:assert/strict';
import { documentTabAfterClose, documentTabKeyAction, documentTabOverflow } from '../dist/index.js';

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

test('closing the selected tab selects its right neighbour, or the left one at the end', () => {
  assert.equal(documentTabAfterClose(ids, 'b', 'b'), 'c');
  assert.equal(documentTabAfterClose(ids, 'c', 'c'), 'b');
  assert.equal(documentTabAfterClose(ids, 'a', 'c'), 'c');
  assert.equal(documentTabAfterClose(['a'], 'a', 'a'), undefined);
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
