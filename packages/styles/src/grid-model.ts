/**
 * Data grid keyboard model, shared by the React and Angular DataGrid so every key does the same in both
 * (ADR 0003). Follows the WAI-ARIA data grid pattern: one Tab stop, then cell by cell. Row 0 is the header row.
 */

export interface GridPosition {
  row: number;
  col: number;
}

export interface GridKey {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
}

export interface GridShape {
  /** Rows including the header row. */
  rows: number;
  cols: number;
  /** Rows per Page Up or Page Down. */
  pageSize: number;
  /** Whether the cell at a data row (1…) and column can be edited. */
  editable: (row: number, col: number) => boolean;
  /** Whether the header cell of a column sorts. */
  sortable: (col: number) => boolean;
  selectionMode: 'none' | 'single' | 'multiple';
}

export type GridAction =
  | { type: 'focus'; row: number; col: number }
  /** Start editing the focused cell; `initial` replaces its text when editing started by typing. */
  | { type: 'edit'; initial?: string }
  | { type: 'select' }
  | { type: 'selectAll' }
  | { type: 'sort' };

/**
 * Whether a key was pressed on a cell of `grid` itself. Pressed in something inside the cell (a button, a menu it
 * opened, an input), the key belongs to that: Space on a button presses it and does not select the row.
 * The grid's own checkbox (in a `data-select-cell`) counts as its cell: WebKit moves focus into it on a click.
 */
export function isOnGridCell(target: EventTarget | null, grid: Element | null | undefined): boolean {
  return (
    target instanceof Element &&
    target.matches('[data-row], [data-select-cell] input') &&
    target.closest('[role="grid"]') === grid
  );
}

/**
 * The selection after "select all" on the rows that show: they are added, or removed when all of them were already
 * selected. Selected rows that do not show (filtered out, on another page) stay as they are.
 */
export function toggleAllRows(selected: readonly string[], shown: readonly string[]): string[] {
  const visible = new Set(shown);
  const others = selected.filter((id) => !visible.has(id));
  const current = new Set(selected);
  return shown.every((id) => current.has(id)) ? others : [...others, ...shown];
}

/** What a key on the focused cell does, or `undefined` when the grid leaves the key alone. */
export function gridKeyAction(event: GridKey, at: GridPosition, shape: GridShape): GridAction | undefined {
  // Ctrl and Cmd only with Home, End and A; Alt never: the rest are browser shortcuts (Alt+Left is Back).
  const command = event.ctrlKey || event.metaKey;
  if (event.altKey || (command && !['Home', 'End', 'a', 'A'].includes(event.key))) return undefined;
  const lastRow = shape.rows - 1;
  const lastCol = shape.cols - 1;
  const focus = (row: number, col: number): GridAction => ({
    type: 'focus',
    row: Math.min(Math.max(row, 0), lastRow),
    col: Math.min(Math.max(col, 0), lastCol),
  });
  const header = at.row === 0;
  switch (event.key) {
    case 'ArrowUp':
      return focus(at.row - 1, at.col);
    case 'ArrowDown':
      return focus(at.row + 1, at.col);
    case 'ArrowLeft':
      return focus(at.row, at.col - 1);
    case 'ArrowRight':
      return focus(at.row, at.col + 1);
    case 'Home':
      return command ? focus(0, 0) : focus(at.row, 0);
    case 'End':
      return command ? focus(lastRow, lastCol) : focus(at.row, lastCol);
    case 'PageUp':
      return focus(header ? 0 : Math.max(at.row - shape.pageSize, 1), at.col);
    case 'PageDown':
      return focus(header ? Math.min(shape.pageSize, lastRow) : at.row + shape.pageSize, at.col);
    case 'Enter':
    case 'F2':
      if (header) return shape.sortable(at.col) && event.key === 'Enter' ? { type: 'sort' } : undefined;
      return shape.editable(at.row, at.col) ? { type: 'edit' } : undefined;
    case ' ':
      if (header) return shape.sortable(at.col) ? { type: 'sort' } : undefined;
      return shape.selectionMode !== 'none' ? { type: 'select' } : undefined;
    case 'a':
    case 'A':
      if (command && shape.selectionMode === 'multiple') return { type: 'selectAll' };
      break;
  }
  // Typing a character into an editable cell starts editing with it, as in a spreadsheet.
  if (!header && event.key.length === 1 && !command && shape.editable(at.row, at.col))
    return { type: 'edit', initial: event.key };
  return undefined;
}

export type GridSortDirection = 'ascending' | 'descending';

/**
 * A sorted copy of `rows` by the value under `key`: numbers and dates (`Date`) by value, text in the language's order.
 * Rows without a value come last.
 */
export function sortGridRows<T>(rows: readonly T[], key: keyof T, direction: GridSortDirection, locale?: string): T[] {
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
  const sign = direction === 'ascending' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = sortValue(a[key]);
    const y = sortValue(b[key]);
    if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1;
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign;
    return collator.compare(String(x), String(y)) * sign;
  });
}

function sortValue<T>(value: T): T | number | null {
  if (!(value instanceof Date)) return value;
  const time = value.getTime();
  return isNaN(time) ? null : time;
}
