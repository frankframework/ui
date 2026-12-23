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

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** The date of an ISO string (`YYYY-MM-DD`), or `null` when it is not a real date. */
export function parseIsoDate(text: string | null | undefined): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text?.trim() ?? '');
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

/** `a` before `b`: negative; the same: 0; after: positive. ISO strings sort as dates. */
export function compareIsoDates(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Day of the week, 0 = Sunday … 6 = Saturday. */
export function weekday(date: string): number {
  const { year, month, day } = parseIsoDate(date)!;
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function addDays(date: string, days: number): string {
  const { year, month, day } = parseIsoDate(date)!;
  const result = new Date(Date.UTC(year, month - 1, day + days));
  return toIsoDate({ year: result.getUTCFullYear(), month: result.getUTCMonth() + 1, day: result.getUTCDate() });
}

/** Months later (or earlier), on the same day or the last day of a shorter month. */
export function addMonths(date: string, months: number): string {
  const { year, month, day } = parseIsoDate(date)!;
  const index = year * 12 + (month - 1) + months;
  const nextYear = Math.floor(index / 12);
  const nextMonth = (index % 12) + 1;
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

/** Whether typed text is a date (`YYYY-MM-DD`) within `min` and `max`. */
export function isValidDate(text: string, min?: string | null, max?: string | null): boolean {
  return parseIsoDate(text) !== null && !isOutOfRange(text, min, max);
}

/** Names for the calendar in a language: the month heading and the weekday column headers. */
export function calendarLabels(locale: string | undefined, date: string, firstDay = 1) {
  const { year, month } = parseIsoDate(date)!;
  const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
  const heading = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    utc(year, month, 1),
  );
  // 2023-01-01 was a Sunday.
  const days = Array.from({ length: 7 }, (_, index) => utc(2023, 1, 1 + ((firstDay + index) % 7)));
  const short = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const long = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
  const full = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' });
  return {
    heading,
    weekdays: days.map((day) => ({ short: short.format(day), long: long.format(day) })),
    /** The full name of a date, for its cell: "Monday, 21 December 2026". */
    dayLabel: (iso: string) => {
      const d = parseIsoDate(iso)!;
      return full.format(utc(d.year, d.month, d.day));
    },
  };
}
