import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitKeyAction, splitSizeAt } from '../dist/internal.js';

const limits = { min: 15, max: 70, step: 5 };

test('arrows along the orientation move, within the limits', () => {
  assert.equal(splitKeyAction('ArrowRight', 'horizontal', 30, limits, 30), 35);
  assert.equal(splitKeyAction('ArrowLeft', 'horizontal', 17, limits, 30), 15);
  assert.equal(splitKeyAction('ArrowDown', 'vertical', 68, limits, 30), 70);
  assert.equal(splitKeyAction('ArrowUp', 'horizontal', 30, limits, 30), undefined);
  assert.equal(splitKeyAction('ArrowLeft', 'vertical', 30, limits, 30), undefined);
});

test('Home and End go to the limits; Enter collapses and restores', () => {
  assert.equal(splitKeyAction('Home', 'horizontal', 30, limits, 30), 15);
  assert.equal(splitKeyAction('End', 'horizontal', 30, limits, 30), 70);
  assert.equal(splitKeyAction('Enter', 'horizontal', 30, limits, 30), 15);
  assert.equal(splitKeyAction('Enter', 'horizontal', 15, limits, 40), 40);
  assert.equal(splitKeyAction('x', 'horizontal', 30, limits, 30), undefined);
});

test('splitSizeAt converts a pointer position to a clamped percentage', () => {
  assert.equal(splitSizeAt(250, 1000, limits), 25);
  assert.equal(splitSizeAt(-20, 1000, limits), 15);
  assert.equal(splitSizeAt(990, 1000, limits), 70);
});
