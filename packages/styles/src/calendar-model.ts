/**
 * Calendar model, shared by the React and Angular Calendar and DatePicker (ADR 0003). Dates are ISO strings
 * (`2026-12-21`): no time zones, and they are what forms and APIs exchange. Keys follow the WAI-ARIA date picker
 * dialog: arrows by a day and a week, Home and End to the start and end of the week, Page Up and Page Down by a
 * month, with Shift by a year.
 */

export interface CalendarDate {
  year: number;
  /** 1–12. */
  month: number;
  day: number;
}

const pad = (value: number, length = 2) => String(value).padStart(length, '0');

export function toIsoDate({ year, month, day }: CalendarDate): string {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

/** Midnight UTC on a day. Not `Date.UTC`, which reads the years 0 to 99 as 1900 to 1999. */
function utcDate(year: number, month: number, day: number): Date {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

/** The first and last date that an ISO string of this form can hold; the keys and buttons stop there. */
const firstDate = '0001-01-01';
const lastDate = '9999-12-31';

function fromUtc(date: Date): string {
  const year = date.getUTCFullYear();
  if (year < 1) return firstDate;
  if (year > 9999) return lastDate;
  return toIsoDate({ year, month: date.getUTCMonth() + 1, day: date.getUTCDate() });
}

export function daysInMonth(year: number, month: number): number {
  return utcDate(year, month + 1, 0).getUTCDate();
}

/** The date of an ISO string (`YYYY-MM-DD`), or `null` when it is not a real date. */
export function parseIsoDate(text: string | null | undefined): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text?.trim() ?? '');
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

/** `a` before `b`: negative; the same: 0; after: positive. ISO strings sort as dates. */
export function compareIsoDates(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Day of the week, 0 = Sunday … 6 = Saturday. */
export function weekday(date: string): number {
  const { year, month, day } = parseIsoDate(date)!;
  return utcDate(year, month, day).getUTCDay();
}

export function addDays(date: string, days: number): string {
  const { year, month, day } = parseIsoDate(date)!;
  return fromUtc(utcDate(year, month, day + days));
}

/** Months later (or earlier), on the same day or the last day of a shorter month. */
export function addMonths(date: string, months: number): string {
  const { year, month, day } = parseIsoDate(date)!;
  const index = year * 12 + (month - 1) + months;
  const nextYear = Math.floor(index / 12);
  const nextMonth = (((index % 12) + 12) % 12) + 1;
  if (nextYear < 1) return firstDate;
  if (nextYear > 9999) return lastDate;
  return toIsoDate({ year: nextYear, month: nextMonth, day: Math.min(day, daysInMonth(nextYear, nextMonth)) });
}

/** Keeps a date within `min` and `max` (ISO strings, both optional). */
export function clampIsoDate(date: string, min?: string | null, max?: string | null): string {
  if (min && compareIsoDates(date, min) < 0) return min;
  if (max && compareIsoDates(date, max) > 0) return max;
  return date;
}

export function isOutOfRange(date: string, min?: string | null, max?: string | null): boolean {
  return (!!min && compareIsoDates(date, min) < 0) || (!!max && compareIsoDates(date, max) > 0);
}

/**
 * The weeks of the month of `date`, each 7 days from `firstDay` (0 = Sunday, 1 = Monday); days of other months are
 * `null`.
 */
export function monthGrid(date: string, firstDay = 1): (string | null)[][] {
  const { year, month } = parseIsoDate(date)!;
  const first = toIsoDate({ year, month, day: 1 });
  const lead = (weekday(first) - firstDay + 7) % 7;
  const days: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let day = 1; day <= daysInMonth(year, month); day++) days.push(toIsoDate({ year, month, day }));
  while (days.length % 7) days.push(null);
  const weeks: (string | null)[][] = [];
  for (let index = 0; index < days.length; index += 7) weeks.push(days.slice(index, index + 7));
  return weeks;
}

/** The focused date after a key in the calendar grid, or `undefined` when the key is not the grid's. */
export function calendarKeyAction(key: string, shiftKey: boolean, focused: string, firstDay = 1): string | undefined {
  switch (key) {
    case 'ArrowLeft':
      return addDays(focused, -1);
    case 'ArrowRight':
      return addDays(focused, 1);
    case 'ArrowUp':
      return addDays(focused, -7);
    case 'ArrowDown':
      return addDays(focused, 7);
    case 'Home':
      return addDays(focused, -((weekday(focused) - firstDay + 7) % 7));
    case 'End':
      return addDays(focused, 6 - ((weekday(focused) - firstDay + 7) % 7));
    case 'PageUp':
      return addMonths(focused, shiftKey ? -12 : -1);
    case 'PageDown':
      return addMonths(focused, shiftKey ? 12 : 1);
    default:
      return undefined;
  }
}

/** Today in the browser's time zone, as an ISO date. */
export function todayIso(now = new Date()): string {
  return toIsoDate({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() });
}

/**
 * The date someone typed, as ISO: `2026-12-21`, or in the order of their language with a year of four digits
 * (`21-12-2026`, `12/21/2026`). `null` when it is not a real date.
 */
export function parseTypedDate(text: string, locale?: string): string | null {
  const typed = text.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(typed)) return parseIsoDate(typed) && typed;
  const numbers = /^(\d{1,4})\D{1,3}(\d{1,2})\D{1,3}(\d{1,4})\D?$/.exec(typed)?.slice(1);
  if (!numbers) return null;
  const order = new Intl.DateTimeFormat(locale, { calendar: 'gregory', dateStyle: 'short', timeZone: 'UTC' })
    .formatToParts(utcDate(2026, 12, 21))
    .map((part) => part.type)
    .filter((type) => type === 'year' || type === 'month' || type === 'day');
  // The year first is the same in every language.
  const parts = numbers[0].length === 4 ? ['year', 'month', 'day'] : order;
  const part = (type: string) => numbers[parts.indexOf(type)] ?? '';
  if (part('year').length !== 4 || part('month').length > 2 || part('day').length > 2) return null;
  const date = toIsoDate({ year: Number(part('year')), month: Number(part('month')), day: Number(part('day')) });
  return parseIsoDate(date) && date;
}

/** Why typed text cannot be chosen: not a date, before the earliest or after the latest. */
export type DateProblem = 'notADate' | 'tooEarly' | 'tooLate';

/** What is wrong with a typed date, or `null` when it can be chosen. */
export function dateProblem(date: string | null, min?: string | null, max?: string | null): DateProblem | null {
  if (date === null) return 'notADate';
  if (min && compareIsoDates(date, min) < 0) return 'tooEarly';
  if (max && compareIsoDates(date, max) > 0) return 'tooLate';
  return null;
}

/** Names for the calendar in a language: the month heading and the weekday column headers. */
export function calendarLabels(locale: string | undefined, date: string, firstDay = 1) {
  const { year, month } = parseIsoDate(date)!;
  const heading = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    utcDate(year, month, 1),
  );
  // 2023-01-01 was a Sunday.
  const days = Array.from({ length: 7 }, (_, index) => utcDate(2023, 1, 1 + ((firstDay + index) % 7)));
  const short = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const long = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
  const full = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' });
  return {
    heading,
    weekdays: days.map((day) => ({ short: short.format(day), long: long.format(day) })),
    /** The full name of a date, for its cell: "Monday, 21 December 2026". */
    dayLabel: (iso: string) => {
      const d = parseIsoDate(iso)!;
      return full.format(utcDate(d.year, d.month, d.day));
    },
  };
}

/** A date and a time as the two fields hold them. */
export interface DateTimeParts {
  date: string | null;
  /** `HH:mm`, or with seconds; empty when there is none. */
  time: string;
}

/** The parts of `2026-12-21T14:30`; empty parts for null or anything else. */
export function splitDateTime(value: string | null | undefined): DateTimeParts {
  const [date, time = ''] = value?.split('T') ?? [];
  return parseIsoDate(date) ? { date, time } : { date: null, time: '' };
}

/** Why a date and time cannot be chosen: only one of the two is filled in, or before `min` or after `max`. */
export type DateTimeProblem = DateProblem | 'incomplete';

export function dateTimeProblem(
  { date, time }: DateTimeParts,
  min?: string | null,
  max?: string | null,
): DateTimeProblem | null {
  if (!date && !time) return null;
  if (!date || !time) return 'incomplete';
  // With seconds everywhere, or 09:00 would sort before 09:00:00.
  const full = (value: string) => (/T\d\d:\d\d$/.test(value) ? `${value}:00` : value);
  return dateProblem(full(`${date}T${time}`), min && full(min), max && full(max));
}

/** A first and last day (ISO), both included. Null while there is none: an open range has only one. */
export interface DateRange {
  start: string | null;
  end: string | null;
}

/** The range with a new start. An end before it goes: the user chooses a new one, instead of an order that is wrong. */
export function withRangeStart(range: DateRange, start: string | null): DateRange {
  return { start, end: start && range.end && compareIsoDates(range.end, start) < 0 ? null : range.end };
}

/** Between the first and last day of a whole range, for the calendar to colour. The ends themselves are not. */
export function isInsideRange(date: string, range: DateRange | undefined): boolean {
  return !!range?.start && !!range.end && date > range.start && date < range.end;
}

/**
 * Focus leaves a group of fields. Not when it goes to the calendar that opened from it: that is a dialog elsewhere in
 * the page.
 */
export function leavesGroup(group: Element, to: EventTarget | null): boolean {
  if (!(to instanceof Element)) return true;
  if (group.contains(to)) return false;
  const dialog = to.closest('[role=dialog]');
  return !dialog || dialog.contains(group);
}
