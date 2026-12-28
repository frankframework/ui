import type { ReactNode } from 'react';
import type { GridColumnWidths, GridSortDirection, TableCellKind } from '@frankframework/ui-styles/internal';
import type { NativeProps } from '../native-props.js';

export type { GridColumnWidths };

export interface DataGridColumn<T> {
  key: keyof T & string;
  label: string;
  /** The header sorts the rows by this column: numbers and `Date`s by value, the rest as text. */
  sortable?: boolean;
  /** The cells can be edited as text: Enter, F2, double-click or typing. */
  editable?: boolean;
  /** Text style of the cells, as in the table. */
  kind?: TableCellKind;
  /** Width in px. Columns without one share the room that is left. Default: as wide as what is in it. */
  width?: number;
  /** Narrowest the user can make it, in px. Default: 64. */
  minWidth?: number;
  /** Custom content, also controls: Tab goes to them, and their keys are theirs. Editing still edits the value. */
  render?: (row: T) => ReactNode;
}

export interface DataGridSort {
  column: string;
  direction: GridSortDirection;
}

export interface DataGridProps<T> extends NativeProps<'div'> {
  'aria-label': string;
  columns: DataGridColumn<T>[];
  rows: readonly T[];
  /** The field that identifies a row. Default: `id`. */
  rowKey?: keyof T & string;
  sort?: DataGridSort | null;
  defaultSort?: DataGridSort | null;
  onSortChange?: (sort: DataGridSort) => void;
  /** The rows are already sorted, by a server for example: the grid only shows and asks for a sort. */
  manualSort?: boolean;
  /** A checkbox column; Space selects the focused row. */
  selectionMode?: 'none' | 'single' | 'multiple';
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (selected: string[]) => void;
  /** Keys of the columns that do not show. For a menu to choose them: MenuGroup with `selectionMode="multiple"`. */
  hiddenColumns?: readonly string[];
  /** The user can change the width of the columns: by dragging, or Shift with Left and Right on a header cell. */
  resizable?: boolean;
  /** Widths in px by column key (controlled), to keep them for the next visit. */
  columnWidths?: GridColumnWidths;
  onColumnWidthsChange?: (widths: GridColumnWidths) => void;
  /**
   * Render only the rows that show, for thousands of rows. The grid gets a height of its own (`className="max-h-…"`)
   * and scrolls below its header. All rows are one line high, and the browser's own search only finds rows that show.
   */
  virtual?: boolean;
  /** Lower rows, for long lists. */
  dense?: boolean;
  /** The rows are on their way: says so when there are none yet, and to screen readers. */
  loading?: boolean;
  /** In place of the rows when there are none. Default: "Nothing to show". */
  emptyText?: string;
  /** An edited cell was committed. The app updates `rows`. */
  onCellChange?: (rowId: string, column: string, value: string) => void;
}
