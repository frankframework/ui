'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  addMonths,
  calendar,
  calendarKeyAction,
  calendarLabels,
  clampIsoDate,
  hasModifier,
  isInsideRange,
  isOutOfRange,
  monthGrid,
  parseIsoDate,
  todayIso,
  type DateRange,
} from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';
import { useLocale } from 'react-aria-components';
import { useControlled } from '../use-controlled.js';

export interface CalendarProps extends NativeProps<'div', 'onChange' | 'defaultValue' | 'autoFocus'> {
  /** The chosen date, as ISO (`2026-12-21`), or null. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (date: string) => void;
  /** Earliest date that can be chosen (ISO). */
  min?: string;
  /** Latest date that can be chosen (ISO). */
  max?: string;
  /** First day of the week: 0 Sunday, 1 Monday. Default: 1. */
  firstDay?: number;
  /** Colours the days between these two: set by DateRangePicker. */
  range?: DateRange;
  /** Name of the calendar on its own; in a DatePicker the popover has one. */
  'aria-label'?: string;
  /** Focus the focused day on mount: in a popover. */
  autoFocus?: boolean;
}

/**
 * A month to choose a day from: the WAI-ARIA date picker grid. One Tab stop in the grid; arrows move by a day and
 * a week, Home and End to the start and end of the week, Page Up and Page Down by a month (with Shift a year),
 * Enter or Space chooses. Dates are ISO strings. Our own code in both frameworks on the shared model in
 * @frankframework/ui-styles (ADR 0003).
 */
export function Calendar({
  value: valueProp,
  defaultValue = null,
  onChange,
  min,
  max,
  firstDay = 1,
  range,
  autoFocus,
  className,
  ...props
}: CalendarProps) {
  const id = useId();
  const messages = useMessages();
  const { locale } = useLocale();
  const [given, setValue] = useControlled(valueProp, defaultValue, onChange);
  // Anything else than a date is no date: the calendar then opens at today.
  const value = parseIsoDate(given) ? given : null;
  const [focused, setFocused] = useState(() => clampIsoDate(value ?? todayIso(), min, max));
  // A new value from outside shows its month (set while rendering, React's way to follow a prop).
  const [shownValue, setShownValue] = useState(value);
  if (shownValue !== value) {
    setShownValue(value);
    if (value) setFocused(clampIsoDate(value, min, max));
  }
  const grid = useRef<HTMLTableElement>(null);
  const moved = useRef(!!autoFocus);
  const labels = calendarLabels(locale, focused, firstDay);
  const today = todayIso();
  const styles = calendar();

  // After a key or a month button, focus follows the focused day into its (new) month.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-date="${focused}"]`)?.focus();
  }, [focused]);

  const choose = (date: string) => {
    if (isOutOfRange(date, min, max)) return;
    setFocused(date);
    setValue(date);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (hasModifier(event)) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(focused);
      return;
    }
    const next = calendarKeyAction(event.key, event.shiftKey, focused, firstDay);
    if (!next) return;
    event.preventDefault();
    const date = clampIsoDate(next, min, max);
    // At a limit the day stays: nothing to move focus to.
    if (date === focused) return;
    moved.current = true;
    setFocused(date);
  };

  const month = (by: number) => setFocused(clampIsoDate(addMonths(focused, by), min, max));

  return (
    <div {...props} role={props['aria-label'] ? 'group' : props.role} className={styles.root({ class: className })}>
      <div className={styles.header()}>
        <button type="button" aria-label={messages.previousMonth} className={styles.nav()} onClick={() => month(-1)}>
          <ChevronLeft aria-hidden="true" />
        </button>
        <h2 id={`${id}-heading`} aria-live="polite" className={styles.heading()}>
          {labels.heading}
        </h2>
        <button type="button" aria-label={messages.nextMonth} className={styles.nav()} onClick={() => month(1)}>
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <table ref={grid} role="grid" aria-labelledby={`${id}-heading`} className={styles.grid()} onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {labels.weekdays.map((day) => (
              <th key={day.long} scope="col" abbr={day.long} className={styles.weekday()}>
                {day.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthGrid(focused, firstDay).map((week, index) => (
            <tr key={index}>
              {week.map((date, day) =>
                date ? (
                  <td
                    key={date}
                    data-date={date}
                    tabIndex={date === focused ? 0 : -1}
                    aria-label={labels.dayLabel(date)}
                    aria-selected={date === value || undefined}
                    aria-current={date === today ? 'date' : undefined}
                    aria-disabled={isOutOfRange(date, min, max) || undefined}
                    data-in-range={isInsideRange(date, range) || undefined}
                    className={styles.day()}
                    onFocus={() => setFocused(date)}
                    onClick={() => choose(date)}
                  >
                    {Number(date.slice(8))}
                  </td>
                ) : (
                  <td key={`empty-${day}`} className={styles.weekday()} />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
