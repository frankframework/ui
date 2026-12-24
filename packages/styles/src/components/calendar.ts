import { tv } from '../tv.js';
import { numberField } from './number-field.js';

/**
 * Calendar: a month of days to pick one from, with buttons to the previous and next month. No design yet:
 * extrapolated from the form controls (#35). The selected day is indigo, today is bold in the link colour.
 */
export const calendar = tv({
  slots: {
    root: 'inline-flex flex-col gap-2',
    header: 'flex items-center justify-between gap-2',
    heading: 'text-body-strong text-primary',
    nav: [
      'flex size-8 cursor-pointer items-center justify-center rounded-md text-secondary outline-none',
      'hover:bg-hover hover:text-primary focus-visible:outline-2 focus-visible:outline-focus [&_svg]:size-icon-md',
    ],
    grid: 'border-collapse',
    weekday: 'size-9 p-0 text-center text-body-small-strong text-muted',
    day: [
      'size-9 cursor-pointer rounded-md p-0 text-center text-body text-primary tabular-nums outline-none',
      'hover:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
      'aria-[current=date]:font-semibold aria-[current=date]:not-aria-selected:text-link',
      'aria-selected:bg-action aria-selected:text-on-action aria-selected:hover:bg-action aria-selected:focus-visible:outline-on-action',
      // The days between the start and end of a range.
      'data-in-range:rounded-none data-in-range:bg-action-subtle',
      'forced-colors:aria-selected:border-2 forced-colors:data-in-range:border-y',
      'aria-disabled:cursor-not-allowed aria-disabled:text-muted aria-disabled:hover:bg-transparent',
    ],
  },
});

/** Date picker field: looks like the number field, with a calendar button in place of − and +. */
export const datePicker = tv({
  extend: numberField,
  slots: {
    root: 'block',
    /** What is wrong with a typed date; like the error of a form field. */
    problem: 'mt-1.5 text-body-small text-error',
    popover: 'rounded-lg border border-default bg-surface p-3 shadow-overlay outline-none',
  },
});

/** Two fields that make one value: a date and a time, or the start and end of a range. No design yet (#35). */
export const dateFields = tv({
  slots: {
    root: 'block',
    row: 'flex items-start gap-2',
    date: 'min-w-0 flex-1',
    /** As wide as the browser needs, with or without seconds and AM/PM. */
    time: 'shrink-0',
    /** Between the start and the end. */
    dash: 'flex h-control-md items-center text-body text-secondary',
    problem: 'mt-1.5 text-body-small text-error',
  },
});

/** Time field: a native time input, styled like the text input. */
export const timeField = tv({
  base: [
    'h-control-md w-full rounded-md border border-control bg-surface px-inset-sm text-body text-primary tabular-nums outline-none',
    'focus:border-action aria-invalid:not-focus:border-error-solid',
    'disabled:cursor-not-allowed disabled:border-default disabled:bg-subtle disabled:text-muted',
  ],
});
