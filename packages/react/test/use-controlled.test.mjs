import './dom.mjs';
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { createElement as h, Fragment } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useControlled } from '../dist/use-controlled.js';

afterEach(cleanup);

/** Shows its value; the buttons set it to b, with and without telling the app. */
function Control({ value, defaultValue, onChange }) {
  const [current, set, setSilently] = useControlled(value, defaultValue, onChange);
  return h(
    Fragment,
    null,
    h('p', { role: 'note' }, String(current)),
    h('button', { onClick: () => set('b') }, 'Set'),
    h('button', { onClick: () => setSilently('b') }, 'Set silently'),
  );
}
const shown = () => screen.getByRole('note').textContent;
const press = (name) => fireEvent.click(screen.getByRole('button', { name }));

test('without a value it keeps its own, and tells the app', () => {
  const seen = [];
  const onChange = (value) => seen.push(value);
  const { rerender } = render(h(Control, { defaultValue: 'a', onChange }));
  assert.equal(shown(), 'a');
  press('Set');
  assert.equal(shown(), 'b');
  assert.deepEqual(seen, ['b']);
  rerender(h(Control, { defaultValue: 'c', onChange }));
  assert.equal(shown(), 'b', 'a default is only for the start');
});

test('with a value the app decides', () => {
  const seen = [];
  const props = { value: 'a', onChange: (value) => seen.push(value) };
  const { rerender } = render(h(Control, props));
  press('Set');
  assert.equal(shown(), 'a');
  assert.deepEqual(seen, ['b']);
  rerender(h(Control, { ...props, value: 'b' }));
  assert.equal(shown(), 'b');
});

test('null is a value: the app says it is empty', () => {
  render(h(Control, { value: null, defaultValue: 'a' }));
  assert.equal(shown(), 'null');
});

test('it can be set without telling the app', () => {
  const seen = [];
  render(h(Control, { defaultValue: 'a', onChange: (value) => seen.push(value) }));
  press('Set silently');
  assert.equal(shown(), 'b');
  assert.deepEqual(seen, []);
});
