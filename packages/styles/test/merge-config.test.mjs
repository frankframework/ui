// Run with `pnpm test` (after `pnpm build`). Guards the merger config in src/tv.ts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { button, select, themeNames } from '../dist/internal.js';

const css = readFileSync(new URL('../src/theme.css', import.meta.url), 'utf8');
const defined = (namespace) => [
  ...new Set(
    [...css.matchAll(new RegExp(`^\\s*--${namespace}-([a-z0-9-]+?)(?:--[a-z-]+)?:`, 'gm'))]
      .map((m) => m[1])
      .filter((name) => !name.startsWith('color-')), // --text-color-* are colours, not typography
  ),
];

test('every theme name in theme.css is known to the merger', () => {
  assert.deepEqual(themeNames.text.toSorted(), defined('text').toSorted());
  assert.deepEqual(themeNames.spacing.toSorted(), defined('spacing').toSorted());
  assert.deepEqual(themeNames.shadow.toSorted(), defined('shadow').toSorted());
  assert.deepEqual(themeNames.radius.toSorted(), defined('radius').toSorted());
  assert.deepEqual(themeNames.font.toSorted(), defined('font').toSorted());
});

test('only tailwind.css removes the default names of Tailwind', () => {
  const read = (file) => readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8');
  assert.match(read('tailwind.css'), /@import '\.\/theme-reset\.css';\n@import '\.\/theme\.css';/);
  assert.doesNotMatch(read('tailwind-additive.css').replace(/\/\*.*?\*\//gs, ''), /reset/);
  assert.doesNotMatch(css, /: initial;/);
});

test('typography and colour classes survive merging', () => {
  const classes = button({ variant: 'primary' }).split(' ');
  assert.ok(classes.includes('text-body-strong'));
  assert.ok(classes.includes('text-on-action'));

  const option = select().option({ selected: true }).split(' ');
  assert.ok(option.includes('text-body-strong'));
  assert.ok(option.includes('text-primary'));
  assert.ok(!option.includes('text-body'), 'selected replaces the regular body text style');
});

test('a consumer class still overrides a recipe class', () => {
  const classes = button({ size: 'md', class: 'h-control-lg' }).split(' ');
  assert.ok(classes.includes('h-control-lg'));
  assert.ok(!classes.includes('h-control-md'));
});
