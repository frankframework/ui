import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addMonths,
  calendarKeyAction,
  calendarLabels,
  clampIsoDate,
  monthGrid,
  parseIsoDate,
  weekday,
} from '../dist/internal.js';

test('parseIsoDate accepts real dates only', () => {
  assert.deepEqual(parseIsoDate('2026-12-21'), { year: 2026, month: 12, day: 21 });
  assert.deepEqual(parseIsoDate(' 2024-02-29 '), { year: 2024, month: 2, day: 29 });
  assert.equal(parseIsoDate('2026-02-29'), null);
  assert.equal(parseIsoDate('21-12-2026'), null);
  assert.equal(parseIsoDate(''), null);
});

test('addMonths keeps the day, or the last day of a shorter month', () => {
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2026-12-15', 1), '2027-01-15');
  assert.equal(addMonths('2026-01-15', -13), '2024-12-15');
});

test('monthGrid: weeks from Monday, other months empty', () => {
  const weeks = monthGrid('2026-12-21', 1);
  assert.equal(weekday('2026-12-01'), 2); // a Tuesday
  assert.deepEqual(weeks[0], [
    null,
    '2026-12-01',
    '2026-12-02',
    '2026-12-03',
    '2026-12-04',
    '2026-12-05',
    '2026-12-06',
  ]);
  assert.equal(weeks.length, 5);
  assert.equal(weeks.at(-1).filter(Boolean).at(-1), '2026-12-31');
  assert.equal(monthGrid('2026-12-21', 0)[0][2], '2026-12-01');
});

test('keys: days, weeks, week start and end, months and years', () => {
  assert.equal(calendarKeyAction('ArrowRight', false, '2026-12-31'), '2027-01-01');
  assert.equal(calendarKeyAction('ArrowUp', false, '2026-12-03'), '2026-11-26');
  assert.equal(calendarKeyAction('Home', false, '2026-12-24'), '2026-12-21');
  assert.equal(calendarKeyAction('End', false, '2026-12-21'), '2026-12-27');
  assert.equal(calendarKeyAction('Home', false, '2026-12-24', 0), '2026-12-20');
  assert.equal(calendarKeyAction('PageDown', false, '2026-12-21'), '2027-01-21');
  assert.equal(calendarKeyAction('PageUp', true, '2026-12-21'), '2025-12-21');
  assert.equal(calendarKeyAction('Enter', false, '2026-12-21'), undefined);
});

test('clampIsoDate and labels', () => {
  assert.equal(clampIsoDate('2026-12-01', '2026-12-10', '2026-12-20'), '2026-12-10');
  assert.equal(clampIsoDate('2026-12-30', null, '2026-12-20'), '2026-12-20');
  const labels = calendarLabels('en-GB', '2026-12-21', 1);
  assert.equal(labels.heading, 'December 2026');
  assert.equal(labels.weekdays[0].long, 'Monday');
  assert.equal(labels.dayLabel('2026-12-21'), 'Monday, 21 December 2026');
});
