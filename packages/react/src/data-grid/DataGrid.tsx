'use client';

import { useMemo, useRef, type UIEvent } from 'react';
import { dataGrid, gridLayout, gridSegments, measureGridView } from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import { GridHeader } from './GridHeader.js';
import { GridRow } from './GridRow.js';
import type { DataGridProps } from './types.js';
import { useDataGrid } from './use-data-grid.js';
import { useGridView } from './use-grid-view.js';

export type { DataGridColumn, DataGridProps, DataGridSort, GridColumnWidths } from './types.js';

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
 * Keep `columns` outside the component, or in `useMemo`: a row renders again when they are new.
 *
 * ```tsx
 * <DataGrid aria-label="Properties" columns={columns} rows={properties} onCellChange={save} />
 * ```
 */
export function DataGrid<T extends object>({
  columns: allColumns,
  rows,
  rowKey = 'id' as keyof T & string,
  sort,
  defaultSort = null,
  onSortChange,
  manualSort = false,
  selectionMode = 'none',
  selected,
  defaultSelected = [],
  onSelectedChange,
  hiddenColumns,
  resizable = false,
  columnWidths,
  onColumnWidthsChange,
  virtual = false,
  dense = false,
  loading = false,
  emptyText,
  onCellChange,
  onScroll,
  className,
  'aria-label': ariaLabel,
  ...props
}: DataGridProps<T>) {
  const messages = useMessages();
  const table = useRef<HTMLTableElement>(null);
  const grid = useDataGrid(table, {
    columns: allColumns,
    rows,
    rowKey,
    sort,
    defaultSort,
    onSortChange,
    manualSort,
    selectionMode,
    selected,
    defaultSelected,
    onSelectedChange,
    hiddenColumns,
    resizable,
    columnWidths,
    onColumnWidthsChange,
    onCellChange,
  });
  const { columns, cols, shown, editing, focusedRow, focusedCol } = grid;
  const [view, setView] = useGridView(table, virtual);

  const selectable = selectionMode !== 'none';
  const anyEditable = columns.some((c) => c.editable);
  const layout = gridLayout(columns, grid.widths, selectable);
  const fixed = virtual || layout.widths.some((width) => width !== undefined);
  const styles = dataGrid({ fixed, virtual, resizable, dense });
  // Once per column, not per cell.
  const cellClasses = useMemo(
    () => columns.map((c) => dataGrid({ kind: c.kind, editable: c.editable, fixed }).cell()),
    [columns, fixed],
  );
  const segments = virtual
    ? gridSegments(shown.length, view, focusedRow - 1)
    : shown.map((_, index): { row: number } => ({ row: index }));

  return (
    <div
      {...props}
      className={styles.container({ class: className })}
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
        aria-busy={loading || undefined}
        className={styles.root()}
        style={fixed ? { width: layout.width ?? undefined, minWidth: layout.minWidth ?? undefined } : undefined}
        onKeyDown={grid.onKeyDown}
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
          <GridHeader
            grid={grid}
            table={table}
            multiple={selectionMode === 'multiple'}
            fixed={fixed}
            virtual={virtual}
            resizable={resizable}
          />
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
            const rowId = grid.id(data);
            const edited = editing?.row === rowId ? editing : undefined;
            return (
              <GridRow
                key={`row-${rowId}`}
                data={data}
                rowId={rowId}
                row={row}
                columns={columns}
                cellClasses={cellClasses}
                selectable={selectable}
                isSelected={grid.selectedIds.has(rowId)}
                focusedCol={row === focusedRow ? focusedCol : undefined}
                editedColumn={edited?.column}
                editorText={edited?.initial}
                actions={grid.actions}
              />
            );
          })}
          {shown.length === 0 && (
            <tr>
              <td colSpan={cols} className={styles.empty()}>
                {loading ? messages.loading : (emptyText ?? messages.noRows)}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
