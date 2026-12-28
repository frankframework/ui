// What every form control does in a native form. A new control gets a row in `controls`: the last test says so.
import './dom.mjs';
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { createElement as h, Fragment } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import * as ui from '../dist/index.js';
import { components, renderSample, samples } from './samples.mjs';

afterEach(cleanup);
const options = [
  { value: 'test', label: 'Test' },
  { value: 'prod', label: 'Production' },
];
const type = (role, value) => () => {
  const input = role ? screen.getByRole(role) : document.querySelector('input:not([type=hidden])');
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value } });
  fireEvent.blur(input);
};
const click = (role, name) => () => fireEvent.click(screen.getByRole(role, { name }));
const pick = (name) => () => {
  // The list of a MultiSelect stays open.
  if (!screen.queryByRole('option', { name })) fireEvent.click(screen.getByRole('button'));
  fireEvent.click(screen.getByRole('option', { name }));
};

/** `props` give it a value, which it submits as `value`; `change` is what a user does, and gives `changed`. */
const controls = {
  Checkbox: { props: { defaultChecked: true, value: 'yes' }, value: ['yes'], change: click('checkbox'), changed: [] },
  ComboBox: {
    props: { options, defaultValue: 'prod' },
    value: ['prod'],
    change: async () => {
      const input = screen.getByRole('combobox');
      act(() => input.focus());
      fireEvent.change(input, { target: { value: 'Tes' } });
      // The first option is highlighted a moment after typing.
      await act(async () => undefined);
      fireEvent.keyDown(input, { key: 'Enter' });
    },
    changed: ['test'],
  },
  DatePicker: {
    props: { defaultValue: '2026-12-21' },
    value: ['2026-12-21'],
    change: type('textbox', '2026-12-22'),
    changed: ['2026-12-22'],
  },
  DateRangePicker: {
    // Two names, for the start and the end: `name` below is that of the start.
    props: { defaultValue: { start: '2026-12-07', end: '2026-12-09' }, startName: 'control' },
    value: ['2026-12-07'],
    change: () => {
      const [start] = screen.getAllByRole('textbox');
      fireEvent.change(start, { target: { value: '2026-12-10' } });
      fireEvent.blur(start);
    },
    changed: ['2026-12-10'],
  },
  DateTimePicker: {
    props: { defaultValue: '2026-12-21T14:30' },
    value: ['2026-12-21T14:30'],
    change: type('textbox', '2026-12-22'),
    changed: ['2026-12-22T14:30'],
  },
  InputGroup: {
    props: { defaultValue: 'a' },
    value: ['a'],
    change: type('textbox', 'b'),
    changed: ['b'],
    render: ({ 'aria-label': label, ...props }) =>
      h(ui.InputGroup, null, h(ui.TextInput, { 'aria-label': label, ...props })),
  },
  MultiSelect: {
    props: { options, defaultValue: ['test'] },
    value: ['test'],
    change: pick('Production'),
    changed: ['test', 'prod'],
  },
  NumberField: { props: { defaultValue: 4 }, value: ['4'], change: type('textbox', '5'), changed: ['5'] },
  PasswordInput: { props: { defaultValue: 'a' }, value: ['a'], change: type(null, 'b'), changed: ['b'] },
  RadioGroup: {
    props: { options, defaultValue: 'test' },
    value: ['test'],
    change: click('radio', 'Production'),
    changed: ['prod'],
  },
  Search: { props: { defaultValue: 'a' }, value: ['a'], change: type('searchbox', 'b'), changed: ['b'] },
  SegmentedControl: {
    props: { options, defaultValue: 'test' },
    value: ['test'],
    change: click('radio', 'Production'),
    changed: ['prod'],
  },
  Select: { props: { options, defaultValue: 'test' }, value: ['test'], change: pick('Production'), changed: ['prod'] },
  Slider: {
    props: { defaultValue: 20 },
    value: ['20'],
    change: () => fireEvent.change(screen.getByRole('slider'), { target: { value: '30' } }),
    changed: ['30'],
  },
  Textarea: { props: { defaultValue: 'a' }, value: ['a'], change: type('textbox', 'b'), changed: ['b'] },
  TextInput: { props: { defaultValue: 'a' }, value: ['a'], change: type('textbox', 'b'), changed: ['b'] },
  TimeField: { props: { defaultValue: '14:30' }, value: ['14:30'], change: type(null, '15:00'), changed: ['15:00'] },
  Toggle: { props: { defaultChecked: true, value: 'yes' }, value: ['yes'], change: click('switch'), changed: [] },
};

/** Components with an input that is not for a form. */
const noFormControl = {
  AppLayout: 'layout around the app, with the search of its sidebar',
  CommandPalette: 'its search field is in a dialog of its own',
  DataGrid: 'the checkboxes select rows',
  EnvSwitcher: 'switches the view; it has no name to submit',
  FileDropArea: 'gives the files to the app: a browser does not let it put dropped files in an input',
  FormField: 'goes around a control',
  Pagination: 'the page size',
};

const element = (name, props) => {
  const { props: own, render: draw } = controls[name];
  const all = { 'aria-label': 'Control', name: 'control', ...own, ...props };
  if (name === 'DateRangePicker') delete all.name;
  return draw ? draw(all) : h(ui[name], all);
};
const submitted = () => new FormData(document.querySelector('form')).getAll('control');
/** `form.reset()`, and the moment after it in which React Aria and the controls put things right. */
const reset = () =>
  act(async () => {
    document.querySelector('form').reset();
    await new Promise((resolve) => setTimeout(resolve, 5));
  });

for (const [name, { value, change, changed }] of Object.entries(controls)) {
  test(`${name} submits its value, and a reset puts back the first one`, async () => {
    render(h('form', null, element(name)));
    assert.deepEqual(submitted(), value, 'the value it starts with');
    await reset();
    assert.deepEqual(submitted(), value, 'after a reset without a change');
    await change();
    assert.deepEqual(submitted(), changed, 'after a change');
    await reset();
    assert.deepEqual(submitted(), value, 'after a reset');
    await change();
    assert.deepEqual(submitted(), changed, 'after another change');
  });

  test(`${name} belongs to the form named by its form attribute`, () => {
    render(
      h(Fragment, null, [
        h('form', { key: 1, id: 'elsewhere' }),
        h(Fragment, { key: 2 }, element(name, { form: 'elsewhere' })),
      ]),
    );
    assert.deepEqual(submitted(), value);
  });

  test(`${name} tells when the focus comes in and leaves, not when it moves inside`, () => {
    const seen = [];
    const { container } = render(
      h(Fragment, null, [
        element(name, { key: 1, onFocus: () => seen.push('in'), onBlur: () => seen.push('out') }),
        h('button', { key: 2, id: 'elsewhere' }),
      ]),
    );
    const stops = [...container.querySelectorAll('input:not([type=hidden]), textarea, button')].filter(
      (stop) => stop.id !== 'elsewhere' && !stop.closest('[aria-hidden=true]') && !stop.hidden,
    );
    // React Aria's own buttons in a field do not take the focus.
    for (const stop of stops.filter((one) => !one.closest('[data-rac]') || one === stops[0] || name.startsWith('Date')))
      act(() => stop.focus());
    assert.deepEqual(seen, ['in']);
    act(() => document.getElementById('elsewhere').focus());
    assert.deepEqual(seen, ['in', 'out']);
  });

  test(`${name} submits nothing while disabled`, () => {
    render(h('form', null, element(name, { disabled: true })));
    assert.deepEqual(submitted(), []);
  });
}

test('opening the list or the calendar of a control does not leave it', async () => {
  for (const name of ['Select', 'MultiSelect', 'DatePicker', 'DateTimePicker']) {
    const seen = [];
    render(element(name, { onFocus: () => seen.push('in'), onBlur: () => seen.push('out') }));
    const button = screen.getByRole('button');
    act(() => button.focus());
    fireEvent.click(button);
    await act(async () => new Promise((resolve) => setTimeout(resolve, 30)));
    assert.ok(!button.contains(document.activeElement), `${name}: the focus is in the popup`);
    assert.deepEqual(seen, ['in'], name);
    cleanup();
  }
});

test('a reset takes away wrong text, and leaves a value of the app to the app', async () => {
  const changes = [];
  const onChange = (value) => changes.push(value);
  const period = { start: '2026-12-07', end: null };
  render(
    h('form', null, [
      h(ui.DatePicker, { key: 1, 'aria-label': 'Date', value: null, onChange }),
      h(ui.DateRangePicker, { key: 2, 'aria-label': 'Period', value: period, onChange }),
      h(ui.DateTimePicker, { key: 3, 'aria-label': 'At', value: null, onChange }),
      h(ui.RadioGroup, { key: 4, name: 'control', 'aria-label': 'Env', options, value: 'prod', onChange }),
    ]),
  );
  const inputs = screen.getAllByRole('textbox');
  for (const input of [inputs[0], inputs[2], inputs[3]]) {
    fireEvent.change(input, { target: { value: 'soon' } });
    fireEvent.blur(input);
  }
  assert.equal(document.querySelectorAll('p').length, 3);
  await reset();
  assert.deepEqual(
    screen.getAllByRole('textbox').map((input) => input.value),
    ['', '2026-12-07', '', ''],
  );
  assert.equal(document.querySelectorAll('p').length, 0);
  assert.deepEqual(submitted(), ['prod']);
  assert.deepEqual(changes, []);
});

test('an EnvSwitcher goes back with the form, and tells the app', async () => {
  const changes = [];
  const onChange = (environment) => changes.push(environment);
  render(h('form', null, h(ui.EnvSwitcher, { defaultValue: 'dev', onChange })));
  const [first, second] = screen.getAllByRole('radio');
  const start = [first, second].findIndex((radio) => radio.checked);
  fireEvent.click(screen.getAllByRole('radio')[2]);
  await reset();
  assert.ok([first, second][start].checked);
  assert.equal(changes.length, 2);
});

test('a read-only control cannot be changed', () => {
  render(
    h(Fragment, null, [
      h(ui.Search, { key: 1, defaultValue: 'frank', readOnly: true }),
      h(ui.DatePicker, { key: 2, 'aria-label': 'Date', defaultValue: '2026-12-21', readOnly: true }),
    ]),
  );
  assert.ok(!screen.queryByRole('button', { name: 'Clear search', hidden: true }));
  fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Escape' });
  assert.equal(screen.getByRole('searchbox').value, 'frank');
  assert.ok(screen.getByRole('button', { name: 'Choose date: Date' }).disabled);
});

test('every exported component has an example in samples.mjs', () => {
  assert.deepEqual(Object.keys(samples).sort(), components.sort());
});

test('every exported component with an input is in the list above', () => {
  for (const name of Object.keys(samples)) {
    if (!renderSample(name).querySelector('input, select, textarea'))
      assert.ok(!controls[name], `${name} has no input`);
    else assert.ok(controls[name] ?? noFormControl[name], `${name} is a form control: add it to controls`);
    cleanup();
  }
});
