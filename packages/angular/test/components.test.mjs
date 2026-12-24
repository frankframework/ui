// What the browser tests (tests/parity) do not cover: Angular forms, inputs and providers.
import '@angular/compiler';
import './dom.mjs';
import assert from 'node:assert/strict';
import { afterEach, before, test } from 'node:test';
import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import * as ui from '../dist/fesm2022/frankframework-ui-angular.mjs';

before(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
afterEach(() => TestBed.resetTestingModule());

/** Renders a template with some state; returns the element and the state. */
async function render(template, state = {}, providers = []) {
  class Host {
    constructor() {
      Object.assign(this, state);
    }
  }
  // Every component and directive of the package, without the base classes that have no selector.
  const declarations = Object.values(ui).filter((type) => (type?.ɵcmp ?? type?.ɵdir)?.selectors.length);
  const Test = Component({
    selector: 'app-test',
    template,
    imports: [...declarations, FormsModule, ReactiveFormsModule],
  })(Host);
  TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), ...providers] });
  const fixture = TestBed.createComponent(Test);
  await fixture.whenStable();
  return { element: fixture.nativeElement, fixture, state: fixture.componentInstance };
}

function type(input, text) {
  input.value = text;
  input.dispatchEvent(new window.Event('input', { bubbles: true }));
  input.dispatchEvent(new window.Event('blur'));
}

test('every control shows the value of its form control, and follows disable()', async () => {
  const options = [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta' },
  ];
  const cases = [
    ['<ff-search [formControl]="control" />', 'text', (root) => root.querySelector('input').value],
    [
      '<ff-multi-select aria-label="m" [options]="options" [formControl]="control" />',
      ['b'],
      (root) => root.querySelector('[aria-haspopup]').textContent.trim(),
    ],
    [
      '<ff-date-time-picker aria-label="d" [formControl]="control" />',
      '2026-12-21T14:30',
      (root) => [...root.querySelectorAll('input')].map((input) => input.value).join('T'),
    ],
    [
      '<ff-password-input aria-label="p" [formControl]="control" />',
      'secret',
      (root) => root.querySelector('input').value,
    ],
    ['<ff-number-field aria-label="n" [formControl]="control" />', 4, (root) => +root.querySelector('input').value],
    ['<ff-slider aria-label="s" [formControl]="control" />', 40, (root) => +root.querySelector('input').value],
    [
      '<ff-date-picker aria-label="d" [formControl]="control" />',
      '2026-12-21',
      (root) => root.querySelector('input').value,
    ],
    [
      '<ff-radio-group [options]="options" [formControl]="control" />',
      'b',
      (root) => root.querySelector('input:checked').value,
    ],
    ['<ff-checkbox [formControl]="control">c</ff-checkbox>', true, (root) => root.querySelector('input').checked],
    ['<ff-toggle [formControl]="control">t</ff-toggle>', true, (root) => root.querySelector('input').checked],
    ['<ff-combobox [options]="options" [formControl]="control" />', 'b', (root) => root.querySelector('input').value],
    [
      '<ff-select [options]="options" [formControl]="control" />',
      'b',
      (root) => root.querySelector('[aria-haspopup]').textContent.trim(),
    ],
  ];
  for (const [template, value, shown] of cases) {
    const control = new FormControl(value);
    const { element, fixture } = await render(template, { control, options });
    const expected = /combobox|select/.test(template) ? 'Beta' : value;
    assert.equal(shown(element), expected, template);
    control.disable();
    await fixture.whenStable();
    const target = element.querySelector('input, [aria-haspopup]');
    assert.ok(target.disabled || target.getAttribute('aria-disabled') === 'true', `${template} is disabled`);
    TestBed.resetTestingModule();
  }
});

test('a wrong date makes the form control invalid and null; a reset clears it', async () => {
  const control = new FormControl('2026-12-21');
  const { element, fixture } = await render(
    '<ff-date-picker aria-label="Date" max="2027-12-31" [formControl]="control" />',
    { control },
  );
  const input = element.querySelector('input');
  type(input, '2026-02-30');
  assert.equal(control.value, null);
  assert.deepEqual(control.errors, { ffDate: { text: '2026-02-30', problem: 'notADate' } });
  type(input, 'never');
  assert.deepEqual(control.errors, { ffDate: { text: 'never', problem: 'notADate' } });

  control.reset();
  await fixture.whenStable();
  assert.equal(input.value, '');
  assert.ok(control.valid);

  type(input, 'never');
  type(input, '2027-01-02');
  assert.equal(control.value, '2027-01-02');
  assert.ok(control.valid);
});

test('a required date works with the validators of the app', async () => {
  const control = new FormControl('2026-12-21', Validators.required);
  const { element } = await render('<ff-date-picker aria-label="Date" [formControl]="control" />', { control });
  type(element.querySelector('input'), '');
  assert.deepEqual(control.errors, { required: true });
});

test('messages: the app replaces texts, also while it runs; an input wins', async () => {
  const messages = signal({ pagination: 'Paginering' });
  const { element, fixture } = await render(
    `<ff-pagination [pageSize]="10" [total]="25" /><ff-pagination label="Orders" [pageSize]="10" [total]="25" />`,
    {},
    [ui.provideFfMessages(messages)],
  );
  const names = () => [...element.querySelectorAll('ff-pagination')].map((nav) => nav.getAttribute('aria-label'));
  assert.deepEqual(names(), ['Paginering', 'Orders']);
  messages.set({ pagination: 'Seiten' });
  await fixture.whenStable();
  assert.deepEqual(names(), ['Seiten', 'Orders']);
});

test('boolean inputs work as plain attributes', async () => {
  const { element } = await render('<ff-tag-group label="Tags" [items]="items" removable />', {
    items: [{ id: 'a', label: 'A' }],
  });
  assert.ok(element.querySelector('button[aria-label=Remove]'));
});

test('a drag that is still going when its component goes away leaves no listeners', async () => {
  const added = [];
  const original = window.addEventListener;
  window.addEventListener = (event, listener, options) => {
    if (event.startsWith('pointer')) added.push(options?.signal);
    return original.call(window, event, listener, options);
  };
  try {
    const down = (element) => {
      const event = new window.MouseEvent('pointerdown', { bubbles: true, cancelable: true, button: 0 });
      element.dispatchEvent(event);
    };
    const { element, fixture } = await render(
      `<ff-reorder-list aria-label="List" [items]="items" /><ff-slider aria-label="Slider" />
       <ff-document-tabs label="Files" [tabs]="items" reorderable />`,
      {
        items: [
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B' },
        ],
      },
    );
    down(element.querySelector('ff-reorder-list button'));
    down(element.querySelector('ff-slider [data-orientation]'));
    down(element.querySelector('[role=tab]'));
    assert.equal(added.length, 9);
    fixture.destroy();
    assert.ok(added.every((signal) => signal?.aborted));
  } finally {
    window.addEventListener = original;
  }
});

test('a grid with manualSort leaves the order of the rows to the app', async () => {
  const manual = signal(false);
  const { element, fixture } = await render(
    '<ff-data-grid aria-label="Grid" [columns]="columns" [rows]="rows" [sort]="sort" [manualSort]="manual()" />',
    {
      manual,
      columns: [{ key: 'id', label: 'Id', sortable: true }],
      rows: [{ id: 'b' }, { id: 'a' }],
      sort: { column: 'id', direction: 'ascending' },
    },
  );
  const order = () => [...element.querySelectorAll('tbody td')].map((cell) => cell.textContent.trim());
  assert.deepEqual(order(), ['a', 'b']);
  manual.set(true);
  await fixture.whenStable();
  assert.deepEqual(order(), ['b', 'a']);
});

test('a pane remembers only what the user changed', async () => {
  const { element, fixture } = await render(
    `<ff-pane-layout storageKey="test"><ff-pane side="start" label="Files" /><ff-pane-main /></ff-pane-layout>`,
  );
  assert.equal(localStorage.getItem('ff-pane:test:start'), null);
  const event = new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true });
  element.querySelector('[role=separator]').dispatchEvent(event);
  await fixture.whenStable();
  assert.equal(JSON.parse(localStorage.getItem('ff-pane:test:start')).open, true);
});

test('half a date and time, or a wrong date in a range, makes the form control invalid; a reset clears it', async () => {
  const at = new FormControl('2026-12-21T14:30');
  const { element, fixture } = await render('<ff-date-time-picker aria-label="At" [formControl]="control" />', {
    control: at,
  });
  const [date, time] = element.querySelectorAll('input');
  type(date, '');
  assert.equal(at.value, null);
  assert.deepEqual(at.errors, { ffDate: { text: '14:30', problem: 'incomplete' } });
  at.reset();
  await fixture.whenStable();
  assert.equal(time.value, '');
  assert.ok(at.valid);
  TestBed.resetTestingModule();

  const period = new FormControl({ start: '2026-12-07', end: '2026-12-18' });
  const range = await render('<ff-date-range-picker aria-label="Period" [formControl]="control" />', {
    control: period,
  });
  const [start, end] = range.element.querySelectorAll('input');
  type(end, '2026-12-01');
  assert.deepEqual(period.value, { start: '2026-12-07', end: null });
  assert.deepEqual(period.errors, { ffDate: { text: '2026-12-01', problem: 'tooEarly' } });
  period.reset();
  await range.fixture.whenStable();
  assert.deepEqual([start.value, end.value], ['', '']);
  assert.ok(period.valid);
});
