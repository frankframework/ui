'use client';

import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import {
  announce,
  gridKeyAction,
  gridRowId,
  isComposing,
  isOnGridCell,
  measureGridColumns,
  resizeGridColumn,
  sortGridRows,
  toggleAllRows,
} from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import { useControlled } from '../use-controlled.js';
import type { DataGridProps, DataGridSort } from './types.js';

export interface GridFocus {
  /** Row id, or null for the header. */
  row: string | null;
  col: number;
}

interface Editing {
  row: string;
  /** The key of the column: its place changes when the app hides or moves columns. */
  column: string;
  /** The text the editor starts with. */
  initial: string;
}

/** What a row and its cells can do. The same object at every render, so it does not make a row render again. */
export interface GridActions {
  setFocus: (focus: GridFocus) => void;
  /** Selects the row or not, and puts the focus on its checkbox cell. */
  toggleRow: (rowId: string, row: number) => void;
  startEdit: (row: number, col: number) => void;
  /** Stops editing. A text commits it; null cancels. */
  finishEdit: (text: string | null, refocus: boolean) => void;
}

const PAGE_SIZE = 10;

type Options<T> = Required<
  Pick<DataGridProps<T>, 'rowKey' | 'defaultSort' | 'manualSort' | 'selectionMode' | 'defaultSelected' | 'resizable'>
> &
  Pick<
    DataGridProps<T>,
    | 'columns'
    | 'rows'
    | 'sort'
    | 'onSortChange'
    | 'selected'
    | 'onSelectedChange'
    | 'hiddenColumns'
    | 'columnWidths'
    | 'onColumnWidthsChange'
    | 'onCellChange'
  >;

/**
 * The state of a DataGrid: the order of the rows, what is selected, focused and edited, the widths, and the keyboard.
 * Rows and columns count from 0, with the header row and the checkbox column included.
 */
export function useDataGrid<T extends object>(table: RefObject<HTMLTableElement | null>, options: Options<T>) {
  const { rows, rowKey, manualSort, selectionMode, resizable, hiddenColumns, onCellChange } = options;
  const messages = useMessages();
  const [sort, setSort] = useControlled(options.sort, options.defaultSort, options.onSortChange);
  const [selected, setSelected] = useControlled(options.selected, options.defaultSelected, options.onSelectedChange);
  const selectedIds = useMemo(() => new Set(selected), [selected]);
  const [widths, setWidths] = useControlled(options.columnWidths, {}, options.onColumnWidthsChange);
  const [focus, setFocus] = useState<GridFocus>({ row: null, col: 0 });
  const [editing, setEditing] = useState<Editing | null>(null);

  const columns = useMemo(
    () => (hiddenColumns?.length ? options.columns.filter(({ key }) => !hiddenColumns.includes(key)) : options.columns),
    [options.columns, hiddenColumns],
  );
  const offset = selectionMode === 'none' ? 0 : 1;
  const cols = columns.length + offset;
  const id = (row: T) => gridRowId(row, rowKey);
  const shown = useMemo(
    () => (sort && !manualSort ? sortGridRows(rows, sort.column as keyof T, sort.direction) : [...rows]),
    [rows, sort, manualSort],
  );
  const column = (col: number) => columns[col - offset];
  const editable = (col: number) => col >= offset && !!column(col)?.editable;

  /** The row index (0 = header) of the focused cell; the header when its row is gone. */
  const rowIndex = (row: string | null) => (row === null ? 0 : shown.findIndex((r) => id(r) === row) + 1);
  const focusedRow = rowIndex(focus.row);
  const focusedCol = Math.min(focus.col, cols - 1);

  // The app took away the row or hid the column that is edited: nothing is edited any more (set while rendering, so the
  // editor does not come back with the column).
  if (editing && (!columns.some((c) => c.key === editing.column) || !rows.some((r) => id(r) === editing.row)))
    setEditing(null);

  const moveFocus = (row: number, col: number) => {
    const target = { row: row === 0 ? null : id(shown[row - 1]), col };
    const cell = () => table.current?.querySelector<HTMLElement>(`[data-row="${row}"][data-col="${col}"]`);
    // A virtual row that does not show is not there yet: render it first.
    if (cell()) setFocus(target);
    else flushSync(() => setFocus(target));
    cell()?.focus();
  };

  const resizeBy = (col: number, by: number) => {
    if (!table.current) return;
    const measured = measureGridColumns(table.current, widths);
    const { key, label } = column(col);
    const next = resizeGridColumn(measured, column(col), measured[key] + by);
    setWidths(next);
    announce(messages.columnWidth(label, next[key]));
  };

  const toggleRow = (row: string) => {
    if (selectionMode === 'single') setSelected(selectedIds.has(row) ? [] : [row]);
    else setSelected(selectedIds.has(row) ? selected.filter((r) => r !== row) : [...selected, row]);
  };

  const allSelected = shown.length > 0 && shown.every((row) => selectedIds.has(id(row)));
  const someSelected = !allSelected && shown.some((row) => selectedIds.has(id(row)));
  const toggleAll = () => setSelected(toggleAllRows(selected, shown.map(id)));

  const sortBy = (col: number) => {
    const key = column(col)?.key;
    if (!key || !column(col).sortable) return;
    const next: DataGridSort = {
      column: key,
      direction: sort?.column === key && sort.direction === 'ascending' ? 'descending' : 'ascending',
    };
    setSort(next);
  };

  const startEdit = (row: number, col: number, initial?: string) => {
    if (row === 0 || !editable(col)) return;
    const data = shown[row - 1];
    const { key } = column(col);
    setEditing({ row: id(data), column: key, initial: initial ?? String(data[key] ?? '') });
  };

  const finishEdit = (text: string | null, refocus: boolean) => {
    if (!editing) return;
    setEditing(null);
    const data = rows.find((r) => id(r) === editing.row);
    const key = editing.column;
    if (text !== null && data && String(data[key as keyof T] ?? '') !== text) onCellChange?.(editing.row, key, text);
    if (refocus) {
      const col = columns.findIndex((c) => c.key === key) + offset;
      // After the cell is rendered again without its editor.
      requestAnimationFrame(() =>
        table.current
          ?.querySelector<HTMLElement>(`[data-row-id="${CSS.escape(editing.row)}"][data-col="${col}"]`)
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

  const latest = useRef({ toggleRow, moveFocus, startEdit, finishEdit });
  useLayoutEffect(() => {
    latest.current = { toggleRow, moveFocus, startEdit, finishEdit };
  });
  const [actions] = useState<GridActions>(() => ({
    setFocus,
    toggleRow: (rowId, row) => {
      latest.current.toggleRow(rowId);
      latest.current.moveFocus(row, 0);
    },
    startEdit: (row, col) => latest.current.startEdit(row, col),
    finishEdit: (text, refocus) => latest.current.finishEdit(text, refocus),
  }));

  return {
    columns,
    offset,
    cols,
    shown,
    id,
    sort,
    sortBy,
    selectedIds,
    allSelected,
    someSelected,
    toggleAll,
    widths,
    setWidths,
    editing,
    focusedRow,
    focusedCol,
    setFocus,
    moveFocus,
    onKeyDown,
    actions,
  };
}
