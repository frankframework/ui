import { tv } from '../tv.js';
import { table } from './table.js';

/**
 * Data grid: the table's look (rows, header, cells, container) with what a grid adds: a focus ring on cells, a
 * selected row, sortable header cells and a cell editor. Not in the design yet: extrapolated from the table (#35).
 * The table building blocks stay for display; the grid is for data that is navigated, selected or edited, like a
 * property page.
 */
export const dataGrid = tv({
  extend: table,
  slots: {
    headerCell: 'select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
    headerContent: 'inline-flex items-center gap-1.5 [&_svg]:size-icon-sm',
    cell: 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
    // A block: as text the checkbox would sit on the baseline, above the middle of the row.
    selectCell: 'w-10 pr-0 [&>label]:flex',
    /** At the end of a header cell, over the edge with the next column. */
    resizeHandle: [
      'absolute inset-y-0 right-0 w-2 cursor-col-resize touch-none',
      'after:absolute after:inset-y-2 after:right-0 after:w-px after:bg-track hover:after:bg-action active:after:bg-action',
    ],
    /** Room in place of rows that do not show. */
    gap: 'p-0',
    /** The one cell that shows when there are no rows: nothing found, or still loading. */
    empty: 'px-4 py-8 text-center text-body text-muted',
    editor: [
      '-mx-2 h-8 w-[calc(100%+1rem)] rounded-sm border border-action bg-surface px-2 text-body text-primary',
      'focus-visible:outline-2 focus-visible:outline-focus',
    ],
  },
  variants: {
    selected: { true: { row: 'bg-action-subtle hover:bg-action-subtle' } },
    sortable: { true: { headerCell: 'cursor-pointer hover:text-primary' } },
    resizable: { true: { headerCell: 'relative' } },
    /** The widths come from the columns, not from what is in them: text that does not fit is cut off. */
    fixed: { true: { root: 'table-fixed', headerCell: 'truncate', cell: 'truncate' } },
    /** Only the rows that show are rendered. The grid itself scrolls, below its header. */
    virtual: {
      true: {
        // Room for the header, or a cell that gets focus could scroll to below it.
        container: 'max-h-120 scroll-pt-10 overflow-y-auto',
        headerCell: 'sticky top-0 z-10 bg-table-header',
      },
    },
    editable: { true: { cell: 'cursor-text' } },
  },
});
