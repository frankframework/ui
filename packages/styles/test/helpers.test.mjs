import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acceptsFile, domId } from '../dist/internal.js';

test('dropped files are checked against accept, as the file picker does', () => {
  const jar = { name: 'App-1.0.JAR', type: 'application/java-archive' };
  const image = { name: 'logo.png', type: 'image/png' };
  assert.ok(acceptsFile(jar, undefined));
  assert.ok(acceptsFile(jar, '.zip, .jar'));
  assert.ok(acceptsFile(jar, 'application/java-archive'));
  assert.ok(!acceptsFile(image, '.jar'));
  assert.ok(acceptsFile(image, 'image/*'));
  assert.ok(!acceptsFile(jar, 'image/*'));
});

test('an id with spaces becomes one word', () => {
  assert.doesNotMatch(domId('My Adapter/a b'), /\s/);
  assert.notEqual(domId('a b'), domId('a-b'));
});
