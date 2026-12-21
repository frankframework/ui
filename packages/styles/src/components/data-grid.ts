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
    root: 'select-none',
    headerCell: 'outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
    headerContent: 'inline-flex items-center gap-1.5 [&_svg]:size-icon-sm',
    cell: 'outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
    selectCell: 'w-10 pr-0',
    editor: [
      '-mx-2 h-8 w-[calc(100%+1rem)] rounded-sm border border-action bg-surface px-2 text-body text-primary outline-none',
    ],
  },
  variants: {
    selected: { true: { row: 'bg-action-subtle hover:bg-action-subtle' } },
    sortable: { true: { headerCell: 'cursor-pointer hover:text-primary' } },
    editable: { true: { cell: 'cursor-text' } },
  },
});
