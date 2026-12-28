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
  /** Whether Shift with Left or Right on the header cell of a column changes its width. */
  resizable?: (col: number) => boolean;
}

export type GridAction =
  | { type: 'focus'; row: number; col: number }
  /** Start editing the focused cell; `initial` replaces its text when editing started by typing. */
  | { type: 'edit'; initial?: string }
  | { type: 'select' }
  | { type: 'selectAll' }
  | { type: 'sort' }
  /** Make the column this many px wider. */
  | { type: 'resize'; by: number };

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

/** Px per key press on a column. */
const resizeStep = 16;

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
  if (header && event.shiftKey && !command && shape.resizable?.(at.col)) {
    if (event.key === 'ArrowLeft') return { type: 'resize', by: -resizeStep };
    if (event.key === 'ArrowRight') return { type: 'resize', by: resizeStep };
  }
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
      if (header) {
        if (shape.sortable(at.col)) return { type: 'sort' };
        // The first cell is the "select all" checkbox: Space on the cell does what it does on the checkbox.
        return shape.selectionMode === 'multiple' && at.col === 0 ? { type: 'selectAll' } : undefined;
      }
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

/**
 * The id of a row. A row without one is a mistake in the app: every row would be "undefined", and selecting or editing
 * one would do it to all of them.
 */
export function gridRowId<T extends object>(row: T, key?: keyof T): string {
  const id = row[key ?? ('id' as keyof T)];
  if (id === undefined || id === null)
    throw new Error(`DataGrid: a row has no "${String(key ?? 'id')}". Set rowKey to the field that identifies a row.`);
  return String(id);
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

/** Narrowest a column can be dragged, unless it has a `minWidth`. */
const smallestColumn = 64;
/** The room a column without a width asks for, when the columns together do not fit. */
const defaultColumn = 128;
/** The column with the checkboxes (`w-10`). */
const selectColumn = 40;

export interface GridColumnWidth {
  key: string;
  width?: number;
  minWidth?: number;
}

/** Widths in px that the user gave the columns, by key. */
export type GridColumnWidths = Readonly<Record<string, number>>;

/**
 * The widths of the columns for a fixed table layout, and the style of the table. Columns without a width share the room
 * that is left. When all have one, the table is as wide as they are together, so that a column gets the width it was
 * dragged to.
 */
export function gridLayout(columns: readonly GridColumnWidth[], widths: GridColumnWidths, selectable: boolean) {
  const given = columns.map(({ key, width }) => widths[key] ?? width);
  const sum = given.reduce<number>(
    (total, width, index) => total + (width ?? Math.max(columns[index].minWidth ?? 0, defaultColumn)),
    selectable ? selectColumn : 0,
  );
  const all = given.every((width) => width !== undefined);
  return { widths: given, width: all ? `${sum}px` : null, minWidth: all ? null : `${sum}px` };
}

/** The widths with one column made wider or narrower. The others keep the width they have on the screen. */
export function resizeGridColumn(
  widths: GridColumnWidths,
  { key, minWidth = smallestColumn }: GridColumnWidth,
  width: number,
): GridColumnWidths {
  return { ...widths, [key]: Math.max(Math.round(width), minWidth) };
}

/** What the header cells (`data-column`) measure on the screen, over the widths known so far. */
export function measureGridColumns(table: Element, widths: GridColumnWidths): GridColumnWidths {
  const cells = [...table.querySelectorAll<HTMLElement>('th[data-column]')];
  const measured: Record<string, number> = {};
  for (const cell of cells) measured[cell.dataset['column'] ?? ''] = Math.round(cell.getBoundingClientRect().width);
  return { ...widths, ...measured };
}

/** What shows of a grid with virtual rows: the first row on the screen, how many fit, and how high a row is in px. */
export interface GridView {
  first: number;
  fits: number;
  rowHeight: number;
}

/** Before anything is measured. */
export const initialGridView: GridView = { first: 0, fits: 12, rowHeight: 52 };

/** Rows rendered above and below what shows, so that scrolling a little shows no gap. */
const overscan = 8;

export function measureGridView(scroller: Element, view: GridView): GridView {
  const row = scroller.querySelector('tr[data-grid-row]');
  const rowHeight = row?.getBoundingClientRect().height || view.rowHeight;
  const next = {
    first: Math.floor(scroller.scrollTop / rowHeight),
    fits: Math.ceil(scroller.clientHeight / rowHeight) + 1,
    rowHeight,
  };
  // The same object when nothing changed, so that scrolling within a row renders nothing.
  return next.first === view.first && next.fits === view.fits && next.rowHeight === view.rowHeight ? view : next;
}

/** A row to render, or empty room in place of rows that do not show. */
export type GridSegment = { row: number } | { gap: number; height: number };

/**
 * The rows to render of `count`, with gaps between them. The focused row (`keep`, −1 for none) is always there, also
 * far off the screen: focus and the text being edited would be lost with it.
 */
export function gridSegments(count: number, view: GridView, keep: number): GridSegment[] {
  const last = Math.max(count - 1, 0);
  const from = Math.min(Math.max(view.first - overscan, 0), last);
  const to = Math.min(view.first + view.fits + overscan, count);
  const rows = Array.from({ length: Math.max(to - from, 0) }, (_, index) => from + index);
  if (keep >= 0 && keep < from) rows.unshift(keep);
  if (keep >= to && keep < count) rows.push(keep);
  const segments: GridSegment[] = [];
  let next = 0;
  const gapTo = (row: number) => {
    if (row > next) segments.push({ gap: next, height: (row - next) * view.rowHeight });
  };
  for (const row of rows) {
    gapTo(row);
    segments.push({ row });
    next = row + 1;
  }
  gapTo(count);
  return segments;
}
