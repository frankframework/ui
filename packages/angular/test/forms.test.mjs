// What every form control must do in an Angular form. A new control goes in `controls`; the first test checks that.
import { TestBed, press, render, type, ui } from './render.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { signal } from '@angular/core';
import { FormControl } from '@angular/forms';

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];
const input = (root) => root.querySelector('input');

/** Per control: a template, two values, what the user sees of them, and how it looks when empty. */
const controls = {
  FfCheckbox: ['<ff-checkbox [formControl]="control">c</ff-checkbox>', true, false, (root) => input(root).checked],
  FfToggle: ['<ff-toggle [formControl]="control">t</ff-toggle>', true, false, (root) => input(root).checked],
  FfSearch: ['<ff-search [formControl]="control" />', 'text', 'other', (root) => input(root).value],
  FfPasswordInput: [
    '<ff-password-input aria-label="p" [formControl]="control" />',
    'secret',
    'other',
    (root) => input(root).value,
  ],
  FfNumberField: ['<ff-number-field aria-label="n" [formControl]="control" />', 4, 5, (root) => input(root).value],
  FfSlider: ['<ff-slider aria-label="s" [formControl]="control" />', 40, 50, (root) => input(root).value],
  FfRadioGroup: [
    '<ff-radio-group [options]="options" [formControl]="control" />',
    'b',
    'a',
    (root) => root.querySelector('input:checked')?.value,
  ],
  FfEnvSwitcher: [
    '<ff-env-switcher [formControl]="control" />',
    'test',
    'prod',
    (root) => root.querySelector('input:checked')?.value,
  ],
  FfSegmentedControl: [
    '<ff-segmented-control aria-label="s" [options]="options" [formControl]="control" />',
    'b',
    'a',
    (root) => root.querySelector('input:checked')?.value,
  ],
  FfSelect: [
    '<ff-select aria-label="s" [options]="options" [formControl]="control" />',
    'b',
    'a',
    (root) => root.querySelector('[aria-haspopup]').textContent.trim(),
  ],
  FfMultiSelect: [
    '<ff-multi-select aria-label="m" [options]="options" [formControl]="control" />',
    ['b'],
    ['a'],
    (root) => root.querySelector('[aria-haspopup]').textContent.trim(),
  ],
  FfCombobox: [
    '<ff-combobox aria-label="c" [options]="options" [formControl]="control" />',
    'b',
    'a',
    (root) => input(root).value,
  ],
  FfDatePicker: [
    '<ff-date-picker aria-label="d" [formControl]="control" />',
    '2026-12-21',
    '2026-12-22',
    (root) => input(root).value,
  ],
  FfDateTimePicker: [
    '<ff-date-time-picker aria-label="d" [formControl]="control" />',
    '2026-12-21T14:30',
    '2026-12-22T15:00',
    (root) => [...root.querySelectorAll('input')].map((element) => element.value).join('T'),
  ],
  FfDateRangePicker: [
    '<ff-date-range-picker aria-label="d" [formControl]="control" />',
    { start: '2026-12-07', end: '2026-12-18' },
    { start: '2026-11-01', end: '2026-11-05' },
    (root) => [...root.querySelectorAll('input')].map((element) => element.value).join('/'),
  ],
};

test('every form control of the package is in this file', () => {
  const exported = Object.entries(ui)
    .filter(([, type]) => typeof type === 'function' && type.prototype?.writeValue && type.ɵcmp)
    .map(([name]) => name);
  assert.deepEqual(exported.sort(), Object.keys(controls).sort());
});

for (const [name, [template, first, second, shown]] of Object.entries(controls)) {
  test(`${name}: a value from the form shows, and does not count as a change by the user`, async () => {
    const control = new FormControl(first);
    let changes = 0;
    control.valueChanges.subscribe(() => changes++);
    const { element, fixture } = await render(template, { control, options });
    const before = shown(element);

    control.setValue(second);
    await fixture.whenStable();
    assert.notEqual(shown(element), before, 'shows the new value');
    assert.deepEqual(control.value, second);
    assert.equal(control.dirty, false, 'not dirty after setValue');
    assert.equal(changes, 1, 'one change for one setValue');

    control.reset();
    await fixture.whenStable();
    assert.equal(control.value, null);
    assert.equal(control.dirty, false, 'not dirty after reset');
    assert.equal(changes, 2, 'one change for one reset');

    control.setValue(first);
    await fixture.whenStable();
    assert.equal(shown(element), before, 'shows the first value again');
  });

  test(`${name}: only going through it changes nothing, but it is touched`, async () => {
    const control = new FormControl(first);
    const { element, fixture } = await render(template, { control, options });
    let changes = 0;
    control.valueChanges.subscribe(() => changes++);
    for (const part of element.querySelectorAll('input:not([type=hidden]), [aria-haspopup=listbox]')) {
      part.focus();
      part.blur();
      part.dispatchEvent(new window.FocusEvent('focusout', { bubbles: true }));
    }
    await fixture.whenStable();
    assert.deepEqual(control.value, first);
    assert.equal(control.dirty, false);
    assert.equal(changes, 0);
    assert.ok(control.touched);
  });
}

test('a date outside min and max that is already there stays, with an error, until the user changes it', async () => {
  const cases = [
    ['<ff-date-picker aria-label="d" min="2026-06-01" [formControl]="control" />', '2020-01-05'],
    ['<ff-date-time-picker aria-label="d" min="2026-06-01T00:00" [formControl]="control" />', '2020-01-05T10:00'],
    [
      '<ff-date-range-picker aria-label="d" min="2026-06-01" [formControl]="control" />',
      { start: '2020-01-05', end: '2026-07-01' },
    ],
  ];
  for (const [template, value] of cases) {
    for (const when of ['at first', 'later']) {
      const control = new FormControl(when === 'at first' ? value : null);
      const { element, fixture } = await render(template, { control });
      if (when === 'later') control.setValue(value);
      await fixture.whenStable();
      const [date] = element.querySelectorAll('input');
      date.focus();
      date.blur();
      await fixture.whenStable();
      assert.deepEqual(control.value, value, `${template} ${when}`);
      assert.equal(control.dirty, false);
      assert.equal(control.errors?.ffDate.problem, 'tooEarly', `${template} ${when}`);
      assert.equal(date.getAttribute('aria-invalid'), 'true');
      TestBed.resetTestingModule();
    }
  }
});

test('a wrong date is right again when min or the start of the range changes', async () => {
  const min = signal('2026-06-01');
  const control = new FormControl(null);
  const date = await render('<ff-date-picker aria-label="d" [min]="min()" [formControl]="control" />', {
    control,
    min,
  });
  type(input(date.element), '2026-05-01');
  assert.equal(control.value, null);
  min.set('2026-01-01');
  await date.fixture.whenStable();
  assert.equal(control.value, '2026-05-01');
  assert.ok(control.valid);
  TestBed.resetTestingModule();

  const period = new FormControl({ start: '2026-02-01', end: null });
  const range = await render('<ff-date-range-picker aria-label="p" [formControl]="control" />', { control: period });
  const [start, end] = range.element.querySelectorAll('input');
  type(end, '2026-01-05');
  assert.equal(period.errors.ffDate.problem, 'tooEarly');
  type(start, '2026-01-01');
  await range.fixture.whenStable();
  assert.deepEqual(period.value, { start: '2026-01-01', end: '2026-01-05' });
  assert.ok(period.valid);
  assert.equal(end.getAttribute('aria-invalid'), null);
});

test('an empty text as date is no date', async () => {
  await render('<ff-calendar aria-label="d" [value]="value" />', { value: '' });
  TestBed.resetTestingModule();
  const { element } = await render('<ff-calendar aria-label="d" [value]="value" />', { value: '2026-12-21T10:00' });
  assert.ok(element.querySelector('[data-date][tabindex="0"]'));
});

test('choosing the option that is already chosen keeps it and closes the list', async () => {
  for (const name of ['select', 'combobox']) {
    const control = new FormControl('b');
    const { element, fixture } = await render(
      `<ff-${name} aria-label="x" [options]="options" [formControl]="control" />`,
      { control, options },
    );
    const field = element.querySelector('[role=combobox]');
    for (const how of ['Enter', 'click']) {
      field.focus();
      press(field, 'ArrowDown');
      await fixture.whenStable();
      const chosen = [...document.querySelectorAll('[role=option]')].find((option) => /Beta/.test(option.textContent));
      assert.ok(chosen, `${name} is open`);
      if (how === 'click') chosen.click();
      else press(field, 'Enter');
      await fixture.whenStable();
      assert.equal(control.value, 'b', `${name}, ${how}`);
      assert.equal(control.dirty, false);
      assert.equal(document.querySelector('[role=option]'), null, `${name} is closed, ${how}`);
    }
    TestBed.resetTestingModule();
  }
});

test('an option with an empty value can be chosen', async () => {
  const control = new FormControl('');
  const all = [{ value: '', label: 'All' }, ...options];
  const { element, fixture } = await render(
    '<ff-select aria-label="x" [options]="options" [formControl]="control" />',
    { control, options: all },
  );
  press(element.querySelector('[role=combobox]'), 'ArrowDown');
  await fixture.whenStable();
  assert.equal(document.querySelector('[role=option]').getAttribute('aria-selected'), 'true');
});

test('a range slider stays a range after a reset', async () => {
  const control = new FormControl([10, 20]);
  const { element, fixture } = await render('<ff-slider aria-label="s" [formControl]="control" />', { control });
  control.reset();
  await fixture.whenStable();
  assert.deepEqual(
    [...element.querySelectorAll('input')].map(({ value }) => value),
    ['0', '100'],
  );
  const [first] = element.querySelectorAll('input');
  press(first, 'ArrowRight');
  assert.deepEqual(control.value, [1, 100]);
});

test('a change that the app takes back does not stay on the screen', async () => {
  const cases = [
    ['<ff-toggle [formControl]="control">t</ff-toggle>', false, (root) => input(root).click(), 'checked'],
    ['<ff-checkbox [formControl]="control">c</ff-checkbox>', false, (root) => input(root).click(), 'checked'],
    ['<ff-search [formControl]="control" />', '', (root) => type(input(root), 'x'), 'value'],
    ['<ff-password-input aria-label="p" [formControl]="control" />', '', (root) => type(input(root), 'x'), 'value'],
    ['<ff-number-field aria-label="n" [formControl]="control" />', 5, (root) => type(input(root), '9'), 'value'],
  ];
  for (const [template, value, change, property] of cases) {
    const control = new FormControl(value);
    control.valueChanges.subscribe((next) => next !== value && control.setValue(value));
    const { element, fixture } = await render(template, { control });
    change(element);
    await fixture.whenStable();
    assert.equal(control.value, value);
    assert.equal(String(input(element)[property]), String(value), template);
    TestBed.resetTestingModule();
  }
});

test('new options with the same label leave what is being typed', async () => {
  const list = signal(options);
  const { element, fixture } = await render('<ff-combobox aria-label="c" [options]="list()" value="b" />', { list });
  const field = input(element);
  field.focus();
  field.value = 'Al';
  field.dispatchEvent(new window.Event('input', { bubbles: true }));
  await fixture.whenStable();
  list.set(options.map((option) => ({ ...option })));
  await fixture.whenStable();
  assert.equal(field.value, 'Al');
});

test('a multi-select keeps a chosen value that is not in its options', async () => {
  const control = new FormControl(['old', 'b']);
  const { element, fixture } = await render(
    '<ff-multi-select aria-label="m" [options]="options" [formControl]="control" />',
    { control, options },
  );
  element.querySelector('[role=combobox]').click();
  await fixture.whenStable();
  document.querySelector('[role=option]').click();
  await fixture.whenStable();
  assert.deepEqual(control.value, ['a', 'b', 'old']);
});

test('a checkbox without a name is not in the form data, and passes its name for screen readers on', async () => {
  const { element } = await render(
    `<form><ff-checkbox aria-label="Row 1" [checked]="true" /><ff-toggle aria-label="On" [checked]="true" />
     <ff-checkbox name="kind" value="jar" [checked]="true">JAR</ff-checkbox></form>`,
  );
  assert.deepEqual([...new window.FormData(element.querySelector('form'))], [['kind', 'jar']]);
  assert.deepEqual(
    [...element.querySelectorAll('input')].map((box) => box.getAttribute('aria-label')),
    ['Row 1', 'On', null],
  );
  assert.equal(element.querySelector('ff-checkbox').getAttribute('aria-label'), null);
});

test('every control with a name submits its value with a native form', async () => {
  const { element, fixture } = await render(
    `<form>
      <ff-select name="select" aria-label="x" [options]="options" value="b" />
      <ff-combobox name="combobox" aria-label="x" [options]="options" value="a" />
      <ff-multi-select name="multi" aria-label="x" [options]="options" [value]="['a', 'b']" />
      <ff-number-field name="number" aria-label="x" [value]="1234.5" />
      <ff-search name="search" value="text" />
      <ff-password-input name="password" aria-label="x" value="secret" />
      <ff-toggle name="toggle" [checked]="true">x</ff-toggle>
      <ff-radio-group name="radio" [options]="options" value="b" />
      <ff-env-switcher name="environment" value="test" />
      <ff-slider name="slider" aria-label="x" [value]="40" />
      <ff-date-picker name="date" aria-label="x" value="2026-12-21" />
    </form>`,
    { options },
  );
  await fixture.whenStable();
  assert.deepEqual(
    [...new window.FormData(element.querySelector('form'))].map((entry) => entry.join('=')),
    [
      'select=b',
      'combobox=a',
      'multi=a',
      'multi=b',
      'number=1234.5',
      'search=text',
      'password=secret',
      'toggle=on',
      'radio=b',
      'environment=test',
      'slider=40',
      'date=2026-12-21',
    ],
  );
});
