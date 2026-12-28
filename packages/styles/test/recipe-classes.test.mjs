// Run with `pnpm test` (after `pnpm build`). A class that Tailwind does not know is dropped without a word: the
// component then looks wrong in both frameworks, so the parity tests do not see it.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as internal from '../dist/internal.js';

/** Every class written in a recipe: its base, slots and variants. */
function classesOf(value) {
  if (typeof value === 'string') return value.split(/\s+/).filter(Boolean);
  if (Array.isArray(value)) return value.flatMap(classesOf);
  if (value && typeof value === 'object') return Object.values(value).flatMap(classesOf);
  return [];
}
const recipes = Object.entries(internal).filter(([, value]) => typeof value === 'function' && 'variants' in value);
const classes = new Map(
  recipes.flatMap(([name, recipe]) =>
    classesOf([
      recipe.base,
      recipe.slots,
      recipe.variants,
      recipe.compoundVariants?.map((c) => c.class ?? c.className),
    ]).map((className) => [className, name]),
  ),
);

test('every class in a recipe generates CSS', () => {
  assert.ok(recipes.length > 40 && classes.size > 300, 'the recipes were not found');
  const css = readFileSync(new URL('../dist/ui.css', import.meta.url), 'utf8');
  const generated = new Set(
    [...css.matchAll(/\.((?:\\[0-9a-f]{1,6} ?|\\.|[\w-])+)/gi)].map(([, name]) =>
      name
        .replace(/\\([0-9a-f]{1,6}) ?/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
        .replace(/\\(.)/g, '$1'),
    ),
  );
  // Markers for other classes to look at (`group-hover:`, `peer-checked:`); they have no CSS of their own.
  const marker = /^(group|peer)(\/|$)/;
  const missing = [...classes].filter(([className]) => !marker.test(className) && !generated.has(className));
  assert.deepEqual(missing, [], 'Not in the Tailwind theme (src/theme.css), or misspelled');
});

test('recipes use the theme, not raw sizes and colours', () => {
  const folder = new URL('../src/components/', import.meta.url);
  // An arbitrary value may calculate, or relate to the screen (vh, %); `text-[8px]` or `bg-[#fff]` needs a token.
  const raw = /[\w-]+-\[(?:length:)?(?:#|rgb|hsl|oklch|-?[\d.]+(?:px|r?em)\b)[^\]]*\]/g;
  const found = readdirSync(folder).flatMap((file) =>
    [...readFileSync(new URL(file, folder), 'utf8').matchAll(raw)].map(([match]) => `${file}: ${match}`),
  );
  assert.deepEqual(found, []);
});

test('no recipe turns off the focus ring it asks for', () => {
  // In Tailwind 4 `outline-none` also sets the style that `outline-2` uses, so on one element the ring never shows.
  const off = (classes) => classes.includes('outline-none') && classes.some((name) => /(^|:)outline-2$/.test(name));
  const found = recipes.flatMap(([name, recipe]) =>
    Object.entries({ base: recipe.base, ...recipe.slots })
      .filter(([, value]) => off(classesOf(value)))
      .map(([slot]) => `${name}.${slot}`),
  );
  assert.deepEqual(found, []);
});
