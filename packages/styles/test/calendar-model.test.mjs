import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dateTimeProblem,
  isInsideRange,
  splitDateTime,
  withRangeStart,
  addDays,
  addMonths,
  calendarKeyAction,
  calendarLabels,
  clampIsoDate,
  dateProblem,
  monthGrid,
  parseIsoDate,
  parseTypedDate,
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

test('dates stop at the years 1 and 9999, and early years are not read as 19xx', () => {
  assert.equal(addDays('9999-12-31', 1), '9999-12-31');
  assert.equal(addMonths('9999-12-31', 1), '9999-12-31');
  assert.equal(addMonths('9999-01-31', 12), '9999-12-31');
  assert.equal(addDays('0001-01-01', -7), '0001-01-01');
  assert.equal(addMonths('0001-01-15', -1), '0001-01-01');
  assert.equal(addDays('0050-12-31', 1), '0051-01-01');
  assert.equal(parseIsoDate('0000-01-01'), null);
  for (const key of ['ArrowRight', 'ArrowDown', 'End', 'PageDown'])
    assert.equal(calendarKeyAction(key, true, '9999-12-31'), '9999-12-31');
  assert.equal(monthGrid('9999-12-31').flat().filter(Boolean).length, 31);
});

test('a date can be typed as ISO or in the order of the language', () => {
  assert.equal(parseTypedDate(' 2026-12-21 ', 'nl-NL'), '2026-12-21');
  assert.equal(parseTypedDate('21-12-2026', 'nl-NL'), '2026-12-21');
  assert.equal(parseTypedDate('1.2.2026', 'de-DE'), '2026-02-01');
  assert.equal(parseTypedDate('12/21/2026', 'en-US'), '2026-12-21');
  assert.equal(parseTypedDate('2026/12/1', 'en-US'), '2026-12-01');
  // Never a guess: not a real date, a short year, or not a date at all.
  for (const text of ['21/12/2026', '1/2/26', '2026-02-30', 'tomorrow', ''])
    assert.equal(parseTypedDate(text, 'en-US'), null, text);
});

test('says why a date cannot be chosen', () => {
  assert.equal(dateProblem(null), 'notADate');
  assert.equal(dateProblem('2026-01-01', '2026-02-01'), 'tooEarly');
  assert.equal(dateProblem('2026-03-01', null, '2026-02-01'), 'tooLate');
  assert.equal(dateProblem('2026-02-01', '2026-02-01', '2026-02-01'), null);
});

test('a date and time are one value, or say why not', () => {
  assert.deepEqual(splitDateTime('2026-12-21T14:30'), { date: '2026-12-21', time: '14:30' });
  for (const none of [null, undefined, '', 'soon', '2026-02-30T10:00'])
    assert.deepEqual(splitDateTime(none), { date: null, time: '' });
  assert.equal(dateTimeProblem({ date: null, time: '' }), null);
  assert.equal(dateTimeProblem({ date: '2026-12-21', time: '' }), 'incomplete');
  assert.equal(dateTimeProblem({ date: null, time: '10:00' }), 'incomplete');
  const nine = { date: '2026-12-21', time: '09:00' };
  assert.equal(dateTimeProblem(nine, '2026-12-21T09:00:00', '2026-12-21T09:00:00'), null);
  assert.equal(dateTimeProblem(nine, '2026-12-21T09:00:01'), 'tooEarly');
  assert.equal(dateTimeProblem(nine, null, '2026-12-21T08:59'), 'tooLate');
});

test('a range never ends before it starts', () => {
  const range = { start: '2026-12-07', end: '2026-12-18' };
  assert.deepEqual(withRangeStart(range, '2026-12-18'), { start: '2026-12-18', end: '2026-12-18' });
  assert.deepEqual(withRangeStart(range, '2026-12-19'), { start: '2026-12-19', end: null });
  assert.deepEqual(withRangeStart(range, null), { start: null, end: '2026-12-18' });
  assert.equal(isInsideRange('2026-12-08', range), true);
  assert.equal(isInsideRange('2026-12-07', range), false);
  assert.equal(isInsideRange('2026-12-08', { ...range, end: null }), false);
});
