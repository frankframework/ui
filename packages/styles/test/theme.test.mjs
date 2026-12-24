// Run with `pnpm test` (after `pnpm build`). The theme store, on a fake window.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createThemeStore, themeStore } from '../dist/internal.js';

function fakeWindow({ dark = false, stored = {}, density, storageThrows = false } = {}) {
  const listeners = [];
  const items = new Map(Object.entries(stored));
  const media = {
    matches: dark,
    addEventListener: (_type, listener) => listeners.push(listener),
  };
  const fail = () => {
    throw new Error('blocked');
  };
  return {
    document: { documentElement: { dataset: density ? { density } : {} } },
    matchMedia: () => media,
    localStorage: storageThrows
      ? { getItem: fail, setItem: fail, removeItem: fail }
      : {
          getItem: (key) => items.get(key) ?? null,
          setItem: (key, value) => items.set(key, value),
          removeItem: (key) => items.delete(key),
        },
    items,
    /** The OS switches between light and dark. */
    setOsDark(value) {
      media.matches = value;
      for (const listener of listeners) listener();
    },
  };
}

test('follows the OS until the user chooses', () => {
  const window = fakeWindow({ dark: true });
  const store = createThemeStore(window);
  const root = window.document.documentElement;
  assert.deepEqual(store.get(), { preference: 'system', theme: 'dark', density: 'compact' });
  assert.equal(root.dataset.theme, 'dark');

  window.setOsDark(false);
  assert.equal(store.get().theme, 'light');
  assert.equal(root.dataset.theme, 'light');

  store.setPreference('dark');
  window.setOsDark(false);
  assert.equal(store.get().theme, 'dark');
  assert.equal(window.items.get('ff-theme'), 'dark');
});

test('remembers the choice; system forgets it', () => {
  const window = fakeWindow({ stored: { 'ff-theme': 'dark', 'ff-density': 'comfortable' } });
  const store = createThemeStore(window);
  assert.deepEqual(store.get(), { preference: 'dark', theme: 'dark', density: 'comfortable' });
  store.setPreference('system');
  assert.equal(window.items.has('ff-theme'), false);
  assert.equal(store.get().theme, 'light');
});

test("starts from the app's density and tells listeners about changes", () => {
  const window = fakeWindow({ density: 'comfortable' });
  const store = createThemeStore(window);
  assert.equal(store.get().density, 'comfortable');
  let calls = 0;
  const stop = store.subscribe(() => calls++);
  store.setDensity('compact');
  assert.equal(window.document.documentElement.dataset.density, 'compact');
  stop();
  store.setDensity('comfortable');
  assert.equal(calls, 1);
});

test('works when localStorage is blocked', () => {
  const store = createThemeStore(fakeWindow({ storageThrows: true }));
  store.setPreference('dark');
  assert.equal(store.get().theme, 'dark');
});

test('outside the browser it changes nothing', () => {
  const store = themeStore();
  store.setPreference('dark');
  assert.deepEqual(store.get(), { preference: 'system', theme: 'light', density: 'compact' });
});

test('the Theming docs page shows the current script', async () => {
  const { readFileSync } = await import('node:fs');
  const { themeScript, themeScriptHash } = await import('../dist/internal.js');
  const page = readFileSync(new URL('../../../apps/storybook-react/src/docs/Theming.mdx', import.meta.url), 'utf8');
  assert.ok(page.includes(`<script>${themeScript}</script>`), 'Copy themeScript into Theming.mdx');
  assert.ok(page.includes(themeScriptHash), 'Copy themeScriptHash into Theming.mdx');
});

test('the published hash is that of the script', async () => {
  const { createHash } = await import('node:crypto');
  const { themeScript, themeScriptHash } = await import('../dist/index.js');
  const hash = createHash('sha256').update(themeScript).digest('base64');
  assert.equal(themeScriptHash, `'sha256-${hash}'`);
});
