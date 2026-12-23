import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ToastQueue, toastLimit } from '../dist/internal.js';

const titles = (queue) => queue.get().map((toast) => toast.title);

test('a toast closes after its time, which stands still while the pointer or the focus is on it', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const queue = new ToastQueue();
  queue.show({ title: 'Saved' });
  queue.show({ title: 'Failed', status: 'error' });
  t.mock.timers.tick(4000);
  queue.pause('hover');
  queue.pause('focus');
  t.mock.timers.tick(60_000);
  queue.resume('hover');
  t.mock.timers.tick(60_000);
  assert.deepEqual(titles(queue), ['Saved', 'Failed']);
  queue.resume('focus');
  t.mock.timers.tick(999);
  assert.deepEqual(titles(queue), ['Saved', 'Failed']);
  t.mock.timers.tick(1);
  assert.deepEqual(titles(queue), ['Failed']);
});

test('only the newest show; older ones come back with the time they had left', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const queue = new ToastQueue();
  queue.show({ title: 'first' });
  const errors = Array.from({ length: toastLimit }, (_, i) => queue.show({ title: `error ${i}`, status: 'error' }));
  t.mock.timers.tick(60_000);
  assert.equal(queue.get().length, toastLimit);
  assert.ok(!titles(queue).includes('first'));
  queue.dismiss(errors[0]);
  assert.equal(titles(queue)[0], 'first');
  t.mock.timers.tick(5000);
  assert.ok(!titles(queue).includes('first'));
});
