// The classes of the app win from those of the component, on every component that shows an element of its own.
import { render, ui } from './render.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';

test('every component with classes of its own takes `class` as an input', () => {
  // An element with its own look but without the input: there the order of the CSS decides who wins.
  const without = Object.entries(ui)
    .filter(([, type]) => {
      const definition = type?.ɵcmp ?? type?.ɵdir;
      return (
        definition?.hostBindings && /classMap/.test(String(definition.hostBindings)) && !('class' in definition.inputs)
      );
    })
    .map(([name]) => name);
  assert.deepEqual(without, ['FfTooltipPanel']);
});

test('a class of the app replaces the one of the component, also when it changes', async () => {
  const { element, fixture } = await render(
    `<button ff-button class="px-10">Save</button>
     <ff-card class="rounded-none" title="x" />
     <input ff-input [class]="wide() ? 'w-80' : 'w-40'" />`,
    { wide: () => true },
  );
  await fixture.whenStable();
  const classes = (selector) => [...element.querySelector(selector).classList];
  assert.ok(classes('button').includes('px-10') && !classes('button').includes('px-inset-md'));
  assert.ok(
    classes('ff-card').includes('rounded-none') && !classes('ff-card').some((name) => /^rounded-(md|lg)$/.test(name)),
  );
  assert.ok(classes('input').includes('w-80') && !classes('input').includes('w-full'));
});
