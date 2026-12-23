// In a React Server Components app (Next.js), a module with hooks, context or React Aria needs 'use client'.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dist = new URL('../dist/', import.meta.url);
const files = readdirSync(dist, { recursive: true }).filter((file) => file.endsWith('.js') && file !== 'index.js');

test("built modules that only work in the browser start with 'use client'", () => {
  assert.ok(files.length > 30, 'run `pnpm build` first');
  const missing = files.filter((file) => {
    const code = readFileSync(new URL(file, dist), 'utf8');
    const browserOnly =
      /import .*(\buse[A-Z]?\w*\b|\bcreateContext\b).* from ["']react["']|from ["']react-aria-components["']/;
    // A handler of our own on an element cannot be sent from a server component.
    const hasHandler = /\bon[A-Z]\w*: (loading|\(|\w+ \?)/;
    const usesClientModule = /\buse(Messages|FormField|FieldControlProps)\(/;
    return (
      (browserOnly.test(code) || hasHandler.test(code) || usesClientModule.test(code)) &&
      !/^['"]use client['"];/.test(code)
    );
  });
  assert.deepEqual(missing, []);
});
