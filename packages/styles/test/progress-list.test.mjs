import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stepStates } from '../dist/internal.js';

test('steps before the current one are done, and none is current at the end', () => {
  const steps = [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B' },
    { id: 'c', label: 'C' },
  ];
  assert.deepEqual(stepStates(steps, 'b'), ['complete', 'current', 'upcoming']);
  assert.deepEqual(stepStates(steps, null), ['complete', 'complete', 'complete']);
  assert.deepEqual(stepStates(steps, 'gone'), ['upcoming', 'upcoming', 'upcoming']);
  assert.deepEqual(stepStates([{ ...steps[0], error: true }, steps[1]], 'b'), ['error', 'current']);
});
