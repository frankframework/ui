'use client';

import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type UIEvent,
} from 'react';
import { flushSync } from 'react-dom';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import {
  announce,
  dataGrid,
  gridKeyAction,
  gridLayout,
  gridSegments,
  initialGridView,
  isComposing,
  isOnGridCell,
  measureGridColumns,
  measureGridView,
  resizeGridColumn,
  sortGridRows,
  toggleAllRows,
  type GridColumnWidths,
  type GridSortDirection,
  type TableCellKind,
} from '@frankframework/ui-styles/internal';
import { Checkbox } from '../choice/Checkbox.js';
import { useMessages } from '../messages/Messages.js';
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
  /** An edited cell was committed. The app updates `rows`. */
  onCellChange?: (rowId: string, column: string, value: string) => void;
}

interface Focus {
  /** Row id, or null for the header. */
  row: string | null;
  col: number;
}

interface Editing {
  row: string;
  col: number;
  draft: string;
}

const PAGE_SIZE = 10;

/**
 * A table you work in: one Tab stop, then the arrow keys move cell by cell (Home and End, Ctrl+Home and Ctrl+End,
 * Page Up and Page Down); sortable header cells sort with Enter, Space or a click; Space or the checkbox selects a
 * row, Ctrl+A all; editable cells edit with Enter, F2, a double-click or by typing, Enter commits and Escape
 * cancels. The WAI-ARIA data grid, our own code in both frameworks on the shared model in @frankframework/ui-styles
 * (ADR 0003). For tables that only show data, use the Table building blocks.
 *
 * Every row is rendered, which is fine up to about 500 rows. For more, page them (`Pagination`) or turn on `virtual`, good
 * for up to about 100,000. Not for logs.
 *
 * ```tsx
 * <DataGrid aria-label="Properties" columns={columns} rows={properties} onCellChange={save} />
 * ```
 */
export function DataGrid<T extends object>({
  columns: allColumns,
  rows,
  rowKey = 'id' as keyof T & string,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  manualSort = false,
  selectionMode = 'none',
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  hiddenColumns,
  resizable = false,
  columnWidths,
  onColumnWidthsChange,
  virtual = false,
  onCellChange,
  onScroll,
  className,
  'aria-label': ariaLabel,
  ...props
}: DataGridProps<T>) {
  const messages = useMessages();
  const [ownSort, setOwnSort] = useState(defaultSort);
  const sort = sortProp === undefined ? ownSort : sortProp;
  const [ownSelected, setOwnSelected] = useState(defaultSelected);
  const selected = selectedProp ?? ownSelected;
  const selectedIds = useMemo(() => new Set(selected), [selected]);
  const [focus, setFocus] = useState<Focus>({ row: null, col: 0 });
  const [editing, setEditing] = useState<Editing | null>(null);
  const table = useRef<HTMLTableElement>(null);

  const columns = useMemo(
    () => (hiddenColumns?.length ? allColumns.filter(({ key }) => !hiddenColumns.includes(key)) : allColumns),
    [allColumns, hiddenColumns],
  );
  const [ownWidths, setOwnWidths] = useState<GridColumnWidths>({});
  const widths = columnWidths ?? ownWidths;
  const drag = useRef<{ x: number; width: number; widths: GridColumnWidths } | null>(null);
  const [view, setView] = useState(initialGridView);

  const selectable = selectionMode !== 'none';
  const offset = selectable ? 1 : 0;
  const cols = columns.length + offset;
  const id = (row: T) => String(row[rowKey]);
  const shown = useMemo(
    () => (sort && !manualSort ? sortGridRows(rows, sort.column as keyof T, sort.direction) : [...rows]),
    [rows, sort, manualSort],
  );
  const column = (col: number) => columns[col - offset];
  const editable = (col: number) => col >= offset && !!column(col)?.editable;
  const layout = gridLayout(columns, widths, selectable);
  const fixed = virtual || layout.widths.some((width) => width !== undefined);
  const styles = dataGrid({ fixed, virtual, resizable });
  // Once per grid and per column, not per cell.
  const rowClass = { plain: styles.row(), selected: dataGrid({ selected: true }).row() };
  const cellClasses = columns.map((c) => dataGrid({ kind: c.kind, editable: c.editable, fixed }).cell());
  const selectCellClass = dataGrid().cell({ class: styles.selectCell() });
  const anyEditable = columns.some((c) => c.editable);

  /** The row index (0 = header) of the focused cell; the header when its row is gone. */
  const rowIndex = (row: string | null) => (row === null ? 0 : shown.findIndex((r) => id(r) === row) + 1);
  const focusedRow = rowIndex(focus.row);
  const focusedCol = Math.min(focus.col, cols - 1);

  const moveFocus = (row: number, col: number) => {
    const target = { row: row === 0 ? null : id(shown[row - 1]), col };
    const cell = () => table.current?.querySelector<HTMLElement>(`[data-row="${row}"][data-col="${col}"]`);
    // A virtual row that does not show is not there yet: render it first.
    if (cell()) setFocus(target);
    else flushSync(() => setFocus(target));
    cell()?.focus();
  };

  const setWidths = (next: GridColumnWidths) => {
    setOwnWidths(next);
    onColumnWidthsChange?.(next);
  };

  const startResize = (event: PointerEvent<HTMLElement>, key: string) => {
    if (event.button !== 0 || !table.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const measured = measureGridColumns(table.current, widths);
    drag.current = { x: event.clientX, width: measured[key], widths: measured };
  };

  const resizeBy = (col: number, by: number) => {
    if (!table.current) return;
    const measured = measureGridColumns(table.current, widths);
    const { key, label } = column(col);
    const next = resizeGridColumn(measured, column(col), measured[key] + by);
    setWidths(next);
    announce(messages.columnWidth(label, next[key]));
  };

  // The height of a row and of the grid, now and when they change (a theme, the window).
  useLayoutEffect(() => {
    const scroller = table.current?.parentElement;
    if (!virtual || !scroller) return;
    const measure = () => setView((current) => measureGridView(scroller, current));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    if (table.current) observer.observe(table.current);
    return () => observer.disconnect();
  }, [virtual]);

  const setSelected = (next: string[]) => {
    setOwnSelected(next);
    onSelectedChange?.(next);
  };

  const toggleRow = (row: string) => {
    if (selectionMode === 'single') setSelected(selectedIds.has(row) ? [] : [row]);
    else setSelected(selectedIds.has(row) ? selected.filter((r) => r !== row) : [...selected, row]);
  };

  const allSelected = shown.length > 0 && shown.every((row) => selectedIds.has(id(row)));
  const toggleAll = () => setSelected(toggleAllRows(selected, shown.map(id)));

  const sortBy = (col: number) => {
    const key = column(col)?.key;
    if (!key || !column(col).sortable) return;
    const next: DataGridSort = {
      column: key,
      direction: sort?.column === key && sort.direction === 'ascending' ? 'descending' : 'ascending',
    };
    setOwnSort(next);
    onSortChange?.(next);
  };

  const startEdit = (row: number, col: number, initial?: string) => {
    if (row === 0 || !editable(col)) return;
    const data = shown[row - 1];
    setEditing({ row: id(data), col, draft: initial ?? String(data[column(col).key] ?? '') });
  };

  const finishEdit = (commit: boolean, refocus: boolean) => {
    if (!editing) return;
    setEditing(null);
    const data = rows.find((r) => id(r) === editing.row);
    const key = column(editing.col).key;
    if (commit && data && String(data[key] ?? '') !== editing.draft) onCellChange?.(editing.row, key, editing.draft);
    if (refocus) {
      // After the cell is rendered again without its editor.
      requestAnimationFrame(() =>
        table.current
          ?.querySelector<HTMLElement>(`[data-row-id="${CSS.escape(editing.row)}"][data-col="${editing.col}"]`)
          ?.focus(),
      );
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (editing || isComposing(event.nativeEvent) || !isOnGridCell(event.target, table.current)) return;
    const action = gridKeyAction(
      event,
      { row: focusedRow, col: focusedCol },
      {
        rows: shown.length + 1,
        cols,
        pageSize: PAGE_SIZE,
        editable: (_row, col) => editable(col),
        sortable: (col) => col >= offset && !!column(col)?.sortable,
        selectionMode,
        resizable: (col) => resizable && col >= offset,
      },
    );
    if (!action) return;
    event.preventDefault();
    switch (action.type) {
      case 'focus':
        moveFocus(action.row, action.col);
        break;
      case 'edit':
        startEdit(focusedRow, focusedCol, action.initial);
        break;
      case 'select':
        toggleRow(id(shown[focusedRow - 1]));
        break;
      case 'selectAll':
        toggleAll();
        break;
      case 'sort':
        sortBy(focusedCol);
        break;
      case 'resize':
        resizeBy(focusedCol, action.by);
        break;
    }
  };

  const cellProps = (row: number, col: number) => ({
    'data-row': row,
    'data-col': col,
    tabIndex: row === focusedRow && col === focusedCol ? 0 : -1,
    onFocus: () => setFocus({ row: row === 0 ? null : id(shown[row - 1]), col }),
  });

  const header = (col: number) => {
    const c = column(col);
    const sorted = sort?.column === c.key ? sort.direction : undefined;
    const Icon = sorted === 'ascending' ? ArrowUp : sorted === 'descending' ? ArrowDown : ArrowUpDown;
    return (
      <th
        key={c.key}
        scope="col"
        aria-sort={c.sortable ? (sorted ?? 'none') : undefined}
        data-column={c.key}
        className={dataGrid({ sortable: c.sortable, fixed, virtual, resizable }).headerCell()}
        onClick={() => sortBy(col)}
        {...cellProps(0, col)}
      >
        <span className={styles.headerContent()}>
          {c.label}
          {c.sortable && <Icon aria-hidden="true" className={styles.sortIcon({ sorted: !!sorted })} />}
        </span>
        {resizable && (
          // For the pointer only; the keys work on the header cell.
          <span
            aria-hidden="true"
            data-resize-handle
            className={styles.resizeHandle()}
            // Not a click on the header, which sorts.
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => startResize(event, c.key)}
            onPointerMove={(event) => {
              const from = drag.current;
              if (from) setWidths(resizeGridColumn(from.widths, c, from.width + event.clientX - from.x));
            }}
            onLostPointerCapture={() => (drag.current = null)}
          />
        )}
      </th>
    );
  };

  const segments = virtual
    ? gridSegments(shown.length, view, focusedRow - 1)
    : shown.map((_, index): { row: number } => ({ row: index }));

  return (
    <div
      className={styles.container({ class: className })}
      {...props}
      onScroll={(event: UIEvent<HTMLDivElement>) => {
        onScroll?.(event);
        const scroller = event.currentTarget;
        if (virtual && event.target === scroller) setView((current) => measureGridView(scroller, current));
      }}
    >
      <table
        ref={table}
        role="grid"
        aria-label={ariaLabel}
        aria-rowcount={shown.length + 1}
        aria-colcount={cols}
        aria-multiselectable={selectionMode === 'multiple' || undefined}
        aria-readonly={anyEditable ? undefined : true}
        className={styles.root()}
        style={fixed ? { width: layout.width ?? undefined, minWidth: layout.minWidth ?? undefined } : undefined}
        onKeyDown={onKeyDown}
      >
        {fixed && (
          <colgroup>
            {selectable && <col className="w-10" />}
            {columns.map((c, index) => (
              <col key={c.key} style={{ width: layout.widths[index] }} />
            ))}
          </colgroup>
        )}
        <thead>
          <tr className={styles.headerRow()} aria-rowindex={1}>
            {selectable && (
              <th
                scope="col"
                className={styles.headerCell({ class: styles.selectCell() })}
                data-select-cell
                {...cellProps(0, 0)}
              >
                {selectionMode === 'multiple' && (
                  <Checkbox
                    tabIndex={-1}
                    aria-label={messages.selectAll}
                    checked={allSelected}
                    indeterminate={!allSelected && shown.some((row) => selectedIds.has(id(row)))}
                    onChange={() => {
                      toggleAll();
                      moveFocus(0, 0);
                    }}
                  />
                )}
              </th>
            )}
            {columns.map((_, index) => header(index + offset))}
          </tr>
        </thead>
        <tbody>
          {segments.map((segment) => {
            if ('gap' in segment)
              return (
                <tr key={`gap-${segment.gap}`} aria-hidden="true">
                  <td colSpan={cols} className={styles.gap()} style={{ height: segment.height }} />
                </tr>
              );
            const data = shown[segment.row];
            const row = segment.row + 1;
            const rowId = id(data);
            const isSelected = selectedIds.has(rowId);
            return (
              <tr
                key={`row-${rowId}`}
                data-grid-row
                aria-rowindex={row + 1}
                aria-selected={selectable ? isSelected : undefined}
                className={isSelected ? rowClass.selected : rowClass.plain}
              >
                {selectable && (
                  <td className={selectCellClass} data-select-cell data-row-id={rowId} {...cellProps(row, 0)}>
                    <Checkbox
                      tabIndex={-1}
                      aria-label={messages.selectRow(String(data[columns[0].key] ?? rowId))}
                      checked={isSelected}
                      // Focus back to the cell: the arrow keys are the grid's, not the checkbox's.
                      onChange={() => {
                        toggleRow(rowId);
                        moveFocus(row, 0);
                      }}
                    />
                  </td>
                )}
                {columns.map((c, i) => {
                  const col = i + offset;
                  const isEditing = editing?.row === rowId && editing.col === col;
                  return (
                    <td
                      key={c.key}
                      data-row-id={rowId}
                      aria-readonly={(anyEditable && !c.editable) || undefined}
                      className={cellClasses[i]}
                      onDoubleClick={() => startEdit(row, col)}
                      {...cellProps(row, col)}
                    >
                      {isEditing ? (
                        <input
                          // eslint-disable-next-line jsx-a11y/no-autofocus -- the user asked to edit this cell
                          autoFocus
                          aria-label={c.label}
                          className={styles.editor()}
                          value={editing.draft}
                          onChange={(event) => setEditing({ ...editing, draft: event.target.value })}
                          onKeyDown={(event) => {
                            event.stopPropagation();
                            if (isComposing(event.nativeEvent)) return;
                            if (event.key === 'Enter') {
                              event.preventDefault();
                              finishEdit(true, true);
                            } else if (event.key === 'Escape') {
                              event.preventDefault();
                              finishEdit(false, true);
                            }
                          }}
                          onBlur={() => finishEdit(true, false)}
                        />
                      ) : c.render ? (
                        c.render(data)
                      ) : (
                        String(data[c.key] ?? '')
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
