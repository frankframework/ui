import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDecimal, canStep, clamp, snapValueToStep, stepValue } from '../dist/internal.js';

test('clamp', () => {
  assert.equal(clamp(12, 0, 10), 10);
  assert.equal(clamp(-1, 0), 0);
  assert.equal(clamp(5), 5);
});

test('snapValueToStep: onto the grid from the minimum, within the range', () => {
  assert.equal(snapValueToStep(0.33, 0, 1, 0.05), 0.35);
  assert.equal(snapValueToStep(7.4, 0, 10, 1), 7);
  assert.equal(snapValueToStep(12, 0, 10, 3), 9);
  assert.equal(snapValueToStep(-4, 0, 10, 1), 0);
  assert.equal(snapValueToStep(6, 1, undefined, 2), 7);
});

test('addDecimal has no floating-point noise', () => {
  assert.equal(addDecimal('+', 0.1, 0.2), 0.3);
  assert.equal(addDecimal('-', 0.3, 0.1), 0.2);
});

test('stepValue: onto the grid first, else a whole step; from empty to the limit', () => {
  assert.equal(stepValue(3, '+', 1, 0, 10), 4);
  assert.equal(stepValue(7.6, '+', 1, 0, 10), 8);
  assert.equal(stepValue(7.6, '-', 1, 0, 10), 7);
  assert.equal(stepValue(10, '+', 1, 0, 10), 10);
  assert.equal(stepValue(NaN, '+', 1, 2, 10), 2);
  assert.equal(stepValue(NaN, '-', 1, 2, 10), 10);
  assert.equal(stepValue(NaN, '+', 1, undefined, undefined), 0);
  assert.equal(stepValue(0.25, '+', 0.05, 0, 1), 0.3);
});

test('canStep stops at the limits', () => {
  assert.equal(canStep(10, '+', 1, 0, 10), false);
  assert.equal(canStep(9, '+', 1, 0, 10), true);
  assert.equal(canStep(0, '-', 1, 0, 10), false);
  assert.equal(canStep(NaN, '-', 1, 0, 10), true);
  assert.equal(canStep(2, '-', 1, 5, undefined), false);
});
