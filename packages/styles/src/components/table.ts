import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

/**
 * Table: building blocks on a native `<table>`, not a data grid.
 * Spec: design-system/components/table-row.md and table-cell.md
 *
 * Rows can have details: a button in the first column opens a row below it with any content,
 * like another table. Sorting is a button in the header cell; the app sorts the data.
 */
export const table = tv({
  slots: {
    root: 'w-full border-collapse text-left',
    headerRow: 'bg-table-header',
    headerCell: 'h-10 px-4 text-left align-middle text-body-small-strong text-secondary',
    sortButton: [
      'relative -mx-1 inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-1 hover:text-primary',
      // More than the text to click on: at least 24 high (WCAG 2.5.8).
      'after:absolute after:inset-x-0 after:-inset-y-1',
      'focus-visible:outline-2 focus-visible:outline-focus',
      '[&_svg]:size-icon-sm',
    ],
    sortIcon: '',
    row: 'border-t border-default hover:bg-canvas',
    cell: 'h-[var(--ff-table-row,--spacing(13))] px-4 align-middle text-body text-primary',
    // 40 wide, the chevron 16 from the left edge.
    expandCell: 'w-10 py-0 pr-0 pl-3 align-middle',
    expandButton: [
      'flex size-6 cursor-pointer items-center justify-center rounded-sm text-secondary hover:text-primary',
      'focus-visible:outline-2 focus-visible:outline-focus',
      '[&_svg]:size-icon-md',
    ],
    expandIcon: '',
    detailsRow: 'border-t border-default bg-canvas',
    details: 'px-6 py-4',
    container: [
      'overflow-x-auto rounded-md border border-default bg-surface',
      // A browser can put what scrolls in the Tab order.
      'focus-visible:outline-2 focus-visible:outline-focus',
    ],
  },
  variants: {
    /** Lower rows (36 instead of 52), for long lists. Not in the design yet: extrapolated (#35). */
    dense: { true: { root: '[--ff-table-row:--spacing(9)]' } },
    kind: {
      text: {},
      strong: { cell: 'text-body-strong' },
      mono: { cell: 'font-mono text-mono' },
      muted: { cell: 'text-muted' },
      /** Buttons at the end of the row, right-aligned. */
      actions: { cell: 'w-px text-right whitespace-nowrap [&>*]:align-middle [&>*+*]:ml-2' },
    },
    expanded: { true: { expandIcon: 'rotate-90' } },
    sorted: { true: { sortIcon: 'text-primary' }, false: { sortIcon: 'text-muted' } },
  },
  defaultVariants: { kind: 'text' },
});

export type TableVariants = VariantProps<typeof table>;
export type TableCellKind = NonNullable<TableVariants['kind']>;
/** Sort order of a column; `none` is sortable but not sorted. */
export type SortDirection = 'ascending' | 'descending' | 'none';

/** The direction a sort button switches to: ascending first, then back and forth. */
export function nextSortDirection(current: SortDirection): SortDirection {
  return current === 'ascending' ? 'descending' : 'ascending';
}

/**
 * Yes, no or not set in a table cell: a green check, a red cross or a dash.
 * The icon is decoration; screen readers hear the word.
 */
export const checkMark = tv({
  base: 'inline-flex size-icon-md items-center justify-center align-middle [&_svg]:size-icon-md',
  variants: {
    value: {
      yes: 'text-success-solid',
      no: 'text-error-solid',
      unset: 'text-body text-muted',
    },
  },
});

export type CheckMarkValue = 'yes' | 'no' | 'unset';

/** `true` → yes, `false` → no, anything else → not set. */
export function checkMarkValue(value: boolean | null | undefined): CheckMarkValue {
  return value === true ? 'yes' : value === false ? 'no' : 'unset';
}
