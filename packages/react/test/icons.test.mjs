// Every icon the design uses (design-system/icons.md) must exist in Lucide under its current name.
// lucide-react's `icons` map holds only current names, no deprecated aliases. @lucide/angular is built
// from the same icon set and has no aliases at all, so a name that passes here works in Angular too.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { icons } from 'lucide-react';

const doc = readFileSync(new URL('../../../design-system/icons.md', import.meta.url), 'utf8');
const list = doc.split('\n').find((line) => line.startsWith('activity,'));
const names = list.split(',').map((name) => name.trim());
const pascal = (name) => name.replace(/(^|-)([a-z0-9])/g, (_, __, char) => char.toUpperCase());

test('every design icon exists in Lucide under its current name', () => {
  const missing = names.filter((name) => !icons[pascal(name)]);
  assert.deepEqual(missing, [], `Renamed or removed in Lucide; update design-system/icons.md: ${missing.join(', ')}`);
});
