import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as publicApi from '../dist/index.js';
import { defaultMessages, mergeMessages } from '../dist/index.js';
import { envChipLabel } from '../dist/internal.js';

test('positions count from 1; a field without a name leaves no loose space', () => {
  assert.equal(defaultMessages.reorderPickedUp('Orders', 2, 4), 'Picked up Orders. Position 2 of 4.');
  assert.equal(defaultMessages.decrease(''), 'Decrease');
});

test('overrides replace only what they name, also inside a group', () => {
  const dutch = mergeMessages({ close: 'Sluiten', statuses: { healthy: 'Gezond' } });
  assert.equal(dutch.close, 'Sluiten');
  assert.equal(dutch.loading, 'Loading');
  assert.equal(dutch.statuses.healthy, 'Gezond');
  assert.equal(dutch.statuses.failed, 'Failed');
  assert.equal(defaultMessages.close, 'Close');
});

test('the production chip shows the full name, from the messages', () => {
  assert.equal(envChipLabel('prod', defaultMessages), 'PRODUCTION');
  assert.equal(envChipLabel('test', defaultMessages), 'TEST');
  assert.equal(envChipLabel('prod', mergeMessages({ environments: { prod: 'Productie' } })), 'PRODUCTIE');
});

test('the public entry point holds the API and nothing else', () => {
  assert.deepEqual(Object.keys(publicApi).toSorted(), [
    'announce',
    'chartColors',
    'chartOther',
    'chartScale',
    'clearAnnouncements',
    'createThemeStore',
    'defaultMessages',
    'environmentOrder',
    'environments',
    'mergeMessages',
    'readChartColors',
    'statuses',
    'themeScript',
    'themeScriptHash',
    'themeStore',
  ]);
});
