import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import {
  dataGrid,
  gridKeyAction,
  sortGridRows,
  type GridSortDirection,
  type TableCellKind,
} from '@frankframework/ui-styles';
import { Checkbox } from '../choice/Checkbox.js';

export interface DataGridColumn<T> {
  key: keyof T & string;
  label: string;
  /** The header sorts the rows by this column. */
  sortable?: boolean;
  /** The cells can be edited as text: Enter, F2, double-click or typing. */
  editable?: boolean;
  /** Text style of the cells, as in the table. */
  kind?: TableCellKind;
  /** Custom content; editing still edits the value. */
  render?: (row: T) => ReactNode;
}

export interface DataGridSort {
  column: string;
  direction: GridSortDirection;
}

export interface DataGridProps<T> {
  'aria-label': string;
  columns: DataGridColumn<T>[];
  rows: readonly T[];
  /** The field that identifies a row. Default: `id`. */
  rowKey?: keyof T & string;
  sort?: DataGridSort | null;
  defaultSort?: DataGridSort | null;
  onSortChange?: (sort: DataGridSort) => void;
  /** A checkbox column; Space selects the focused row. */
  selectionMode?: 'none' | 'single' | 'multiple';
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (selected: string[]) => void;
  /** An edited cell was committed. The app updates `rows`. */
  onCellChange?: (rowId: string, column: string, value: string) => void;
  className?: string;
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
 * ```tsx
 * <DataGrid aria-label="Properties" columns={columns} rows={properties} onCellChange={save} />
 * ```
 */
export function DataGrid<T extends object>({
  columns,
  rows,
  rowKey = 'id' as keyof T & string,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  selectionMode = 'none',
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  onCellChange,
  className,
  ...aria
}: DataGridProps<T>) {
  const [ownSort, setOwnSort] = useState(defaultSort);
  const sort = sortProp === undefined ? ownSort : sortProp;
  const [ownSelected, setOwnSelected] = useState(defaultSelected);
  const selected = selectedProp ?? ownSelected;
  const [focus, setFocus] = useState<Focus>({ row: null, col: 0 });
  const [editing, setEditing] = useState<Editing | null>(null);
  const table = useRef<HTMLTableElement>(null);

  const selectable = selectionMode !== 'none';
  const offset = selectable ? 1 : 0;
  const cols = columns.length + offset;
  const id = (row: T) => String(row[rowKey]);
  const shown = useMemo(
    () => (sort ? sortGridRows(rows, sort.column as keyof T, sort.direction) : [...rows]),
    [rows, sort],
  );
  const column = (col: number) => columns[col - offset];
  const editable = (col: number) => col >= offset && !!column(col)?.editable;
  const styles = dataGrid();

  /** The row index (0 = header) of the focused cell; the header when its row is gone. */
  const rowIndex = (row: string | null) => (row === null ? 0 : shown.findIndex((r) => id(r) === row) + 1);
  const focusedRow = rowIndex(focus.row);
  const focusedCol = Math.min(focus.col, cols - 1);

  const moveFocus = (row: number, col: number) => {
    const target = { row: row === 0 ? null : id(shown[row - 1]), col };
    setFocus(target);
    table.current?.querySelector<HTMLElement>(`[data-row="${row}"][data-col="${col}"]`)?.focus();
  };

  const setSelected = (next: string[]) => {
    setOwnSelected(next);
    onSelectedChange?.(next);
  };

  const toggleRow = (row: string) => {
    if (selectionMode === 'single') setSelected(selected.includes(row) ? [] : [row]);
    else setSelected(selected.includes(row) ? selected.filter((r) => r !== row) : [...selected, row]);
  };

  const allSelected = shown.length > 0 && shown.every((row) => selected.includes(id(row)));
  const toggleAll = () => setSelected(allSelected ? [] : shown.map(id));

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
    if (editing) return;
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
        className={dataGrid({ sortable: c.sortable }).headerCell()}
        onClick={() => sortBy(col)}
        {...cellProps(0, col)}
      >
        <span className={styles.headerContent()}>
          {c.label}
          {c.sortable && <Icon aria-hidden="true" className={styles.sortIcon({ sorted: !!sorted })} />}
        </span>
      </th>
    );
  };

  return (
    <div className={styles.container({ class: className })}>
      <table
        ref={table}
        role="grid"
        aria-label={aria['aria-label']}
        aria-rowcount={shown.length + 1}
        aria-colcount={cols}
        aria-multiselectable={selectionMode === 'multiple' || undefined}
        aria-readonly={columns.some((c) => c.editable) ? undefined : true}
        className={styles.root()}
        onKeyDown={onKeyDown}
      >
        <thead>
          <tr className={styles.headerRow()} aria-rowindex={1}>
            {selectable && (
              <th scope="col" className={styles.headerCell({ class: styles.selectCell() })} {...cellProps(0, 0)}>
                {selectionMode === 'multiple' && (
                  <Checkbox
                    tabIndex={-1}
                    aria-label="Select all"
                    checked={allSelected}
                    indeterminate={!allSelected && shown.some((row) => selected.includes(id(row)))}
                    onChange={toggleAll}
                  />
                )}
              </th>
            )}
            {columns.map((_, index) => header(index + offset))}
          </tr>
        </thead>
        <tbody>
          {shown.map((data, index) => {
            const row = index + 1;
            const rowId = id(data);
            const isSelected = selected.includes(rowId);
            return (
              <tr
                key={rowId}
                aria-rowindex={row + 1}
                aria-selected={selectable ? isSelected : undefined}
                className={dataGrid({ selected: isSelected }).row()}
              >
                {selectable && (
                  <td
                    className={styles.cell({ class: styles.selectCell() })}
                    data-row-id={rowId}
                    {...cellProps(row, 0)}
                  >
                    <Checkbox
                      tabIndex={-1}
                      aria-label={`Select ${String(data[columns[0].key] ?? rowId)}`}
                      checked={isSelected}
                      onChange={() => toggleRow(rowId)}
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
                      aria-readonly={columns.some((x) => x.editable) && !c.editable ? true : undefined}
                      className={dataGrid({ kind: c.kind, editable: c.editable }).cell()}
                      onDoubleClick={() => startEdit(row, col)}
                      {...cellProps(row, col)}
                    >
                      {isEditing ? (
                        <input
                          autoFocus
                          aria-label={c.label}
                          className={styles.editor()}
                          value={editing.draft}
                          onChange={(event) => setEditing({ ...editing, draft: event.target.value })}
                          onKeyDown={(event) => {
                            event.stopPropagation();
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
