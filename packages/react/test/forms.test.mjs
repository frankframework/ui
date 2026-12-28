// Form controls: their names and descriptions, native forms, and values that do not fit.
import './dom.mjs';
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { createElement as h, Fragment } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import * as ui from '../dist/index.js';

afterEach(cleanup);
const options = [
  { value: 'test', label: 'Test' },
  { value: 'prod', label: 'Production' },
];

/** The controls that React Aria or a group of our own names, and the role that gets the name. */
const named = [
  [ui.Select, 'button', { options }],
  [ui.MultiSelect, 'button', { options }],
  [ui.NumberField, 'textbox', {}],
  [ui.ComboBox, 'combobox', { options }],
  [ui.Slider, 'slider', {}],
  [ui.DateRangePicker, 'group', {}],
  [ui.DateTimePicker, 'group', {}],
];
const texts = [
  h('span', { key: 1, id: 'own-label' }, 'Region'),
  h('span', { key: 2, id: 'own-help' }, 'Where it runs.'),
];
const own = { key: 3, 'aria-labelledby': 'own-label', 'aria-describedby': 'own-help' };
const describedBy = (element) =>
  (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ');

test("the app's aria-labelledby and aria-describedby name and describe a control", () => {
  for (const [Control, role, props] of named) {
    render(h(Fragment, null, [...texts, h(Control, { ...own, ...props })]));
    const control = screen.getByRole(role, { name: /\bRegion\b/ });
    assert.match(describedBy(control), /Where it runs\./, Control.name);
    cleanup();
  }
});

test('in a FormField they come after the label and the help of the field', () => {
  for (const [Control, role, props] of named) {
    const control = h(Control, { ...own, ...props });
    render(h(Fragment, null, [...texts, h(ui.FormField, { key: 3, label: 'Zone', help: 'Pick one.' }, control)]));
    const element = screen.getByRole(role, { name: /\bZone\b.*\bRegion\b/ });
    // A date and a time (or a start and an end) each say the help of the field themselves.
    const help = role === 'group' ? /Where it runs\./ : /Pick one\. Where it runs\./;
    assert.match(describedBy(element), help, Control.name);
    cleanup();
  }
});

const type = (input, value) => {
  fireEvent.change(input, { target: { value } });
  fireEvent.blur(input);
};
const problems = () => [...document.querySelectorAll('p')].map((element) => element.textContent);

test('a stored date out of range shows the problem and stays, also when the field is only passed', () => {
  const changes = [];
  const onChange = (date) => changes.push(date);
  const props = { 'aria-label': 'Date', name: 'date', min: '2026-01-01', onChange, onInvalidDate: onChange };
  const { container } = render(h('form', null, h(ui.DatePicker, { ...props, defaultValue: '2020-05-05' })));
  const input = screen.getByRole('textbox');
  assert.deepEqual(problems(), ['Choose 2026-01-01 or later.']);
  assert.equal(input.getAttribute('aria-invalid'), 'true');
  fireEvent.blur(input);
  fireEvent.keyDown(input, { key: 'Enter' });
  assert.deepEqual(changes, []);
  assert.equal(new FormData(container.firstChild).get('date'), '2020-05-05');
  // Typed text that cannot be chosen still empties the value, and says it once.
  type(input, 'tomorrow');
  fireEvent.blur(input);
  assert.deepEqual(changes, ['tomorrow', null]);
  type(input, '2026-05-05');
  assert.deepEqual(changes, ['tomorrow', null, '2026-05-05']);
  assert.deepEqual(problems(), []);
});

test('a date is checked again when min or max changes', () => {
  const changes = [];
  const field = (max) => h(ui.DatePicker, { 'aria-label': 'Date', max, onChange: (date) => changes.push(date) });
  const { rerender } = render(field('2026-06-30'));
  type(screen.getByRole('textbox'), '2026-07-01');
  assert.deepEqual(problems(), ['Choose 2026-06-30 or earlier.']);
  rerender(field('2026-12-31'));
  assert.deepEqual(problems(), []);
  assert.deepEqual(changes, ['2026-07-01']);
  rerender(field('2026-01-31'));
  assert.deepEqual(problems(), ['Choose 2026-01-31 or earlier.']);
  assert.deepEqual(changes, ['2026-07-01']);
});

test('an end before the start becomes the end once the start is earlier', () => {
  const ranges = [];
  render(
    h(ui.DateRangePicker, {
      'aria-label': 'Period',
      defaultValue: { start: '2026-06-10', end: null },
      onChange: (range) => ranges.push(range),
    }),
  );
  const [start, end] = screen.getAllByRole('textbox');
  type(end, '2026-06-05');
  assert.equal(problems().length, 1);
  type(start, '2026-06-01');
  assert.deepEqual(problems(), []);
  assert.deepEqual(ranges.at(-1), { start: '2026-06-01', end: '2026-06-05' });
});

test('a stored date and time out of range shows the problem and stays; a half-filled one waits until it is left', () => {
  const changes = [];
  const onChange = (value) => changes.push(value);
  const props = { 'aria-label': 'At', onChange };
  const picker = (more) => h(ui.DateTimePicker, { ...props, ...more });
  const { rerender } = render(picker({ defaultValue: '2026-06-01T08:00', min: '2026-06-01T09:00' }));
  assert.deepEqual(problems(), ['Choose 2026-06-01 09:00 or later.']);
  fireEvent.blur(screen.getByRole('textbox'));
  fireEvent.blur(screen.getByLabelText('At, time'));
  assert.deepEqual(changes, []);
  rerender(picker({ min: '2026-06-01T07:00' }));
  assert.deepEqual(problems(), []);
  fireEvent.change(screen.getByLabelText('At, time'), { target: { value: '06:00' } });
  fireEvent.blur(screen.getByLabelText('At, time'));
  assert.deepEqual(problems(), ['Choose 2026-06-01 07:00 or later.']);
  rerender(picker({ min: '2026-06-01T05:00' }));
  assert.deepEqual(problems(), []);
  assert.deepEqual(changes, [null, '2026-06-01T06:00']);
  fireEvent.change(screen.getByLabelText('At, time'), { target: { value: '' } });
  assert.deepEqual(problems(), []);
  fireEvent.blur(screen.getByLabelText('At, time'));
  assert.equal(problems().length, 1);
});

test('an empty string is no date: nothing changes on blur, and a calendar opens at today', () => {
  const changes = [];
  render(h(ui.DatePicker, { 'aria-label': 'Date', value: '', onChange: (date) => changes.push(date) }));
  fireEvent.blur(screen.getByRole('textbox'));
  assert.deepEqual(changes, []);
  cleanup();
  for (const value of ['', '2026-12-21T14:30', 'soon']) {
    const { container } = render(h(ui.Calendar, { 'aria-label': 'Date', value }));
    assert.ok(container.querySelector('[aria-current=date]'), value);
    assert.ok(!container.querySelector('[aria-selected=true]'));
    cleanup();
  }
});

test('onChange gives the value, not the event', () => {
  const seen = [];
  const onChange = (...values) => seen.push(values);
  const props = { 'aria-label': 'Control', onChange };
  const text = (value) => (input) => fireEvent.change(input, { target: { value } });
  const typed = (value) => (input) => type(input, value);
  for (const [Control, given, act, value] of [
    [ui.TextInput, { defaultValue: 'a' }, text('b'), 'b'],
    [ui.TextInput, { defaultValue: 'a' }, text(''), ''],
    [ui.Textarea, { defaultValue: 'a' }, text('b'), 'b'],
    [ui.PasswordInput, { defaultValue: 'a' }, text('b'), 'b'],
    [ui.TimeField, { defaultValue: '14:30' }, text('15:00'), '15:00'],
    [ui.TimeField, { defaultValue: '14:30' }, text(''), ''],
    [ui.Search, { defaultValue: 'a' }, text('b'), 'b'],
    [ui.Checkbox, {}, fireEvent.click, true],
    [ui.Toggle, { defaultChecked: true }, fireEvent.click, false],
    [ui.NumberField, { defaultValue: 4 }, typed('5'), 5],
    [ui.NumberField, { defaultValue: 4 }, typed(''), null],
    [ui.DatePicker, { defaultValue: '2026-12-21' }, typed(''), null],
  ]) {
    const { container } = render(h(Control, { ...props, ...given }));
    act(container.querySelector('input, textarea'));
    assert.deepEqual(seen.pop(), [value], Control.name);
    cleanup();
  }
});

test('a number that the app sets to null empties the field', () => {
  const field = (value) => h(ui.NumberField, { 'aria-label': 'Number', name: 'n', value });
  const { rerender } = render(h('form', null, field(4)));
  assert.equal(screen.getByRole('textbox').value, '4');
  rerender(h('form', null, field(null)));
  assert.equal(screen.getByRole('textbox').value, '');
  assert.equal(new FormData(document.querySelector('form')).get('n'), '');
});
