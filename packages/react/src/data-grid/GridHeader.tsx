'use client';

import { useRef, type PointerEvent, type RefObject } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import {
  dataGrid,
  measureGridColumns,
  resizeGridColumn,
  type GridColumnWidths,
} from '@frankframework/ui-styles/internal';
import { Checkbox } from '../choice/Checkbox.js';
import { useMessages } from '../messages/Messages.js';
import type { useDataGrid } from './use-data-grid.js';

interface GridHeaderProps<T extends object> {
  grid: ReturnType<typeof useDataGrid<T>>;
  table: RefObject<HTMLTableElement | null>;
  /** Shows a checkbox for all rows. */
  multiple: boolean;
  fixed: boolean;
  virtual: boolean;
  resizable: boolean;
}

/** The header row: a checkbox for all rows, and the columns with their sort icon and resize handle. */
export function GridHeader<T extends object>({ grid, table, multiple, fixed, virtual, resizable }: GridHeaderProps<T>) {
  const messages = useMessages();
  const { columns, offset, sort, widths, setWidths } = grid;
  const drag = useRef<{ x: number; width: number; widths: GridColumnWidths } | null>(null);
  const styles = dataGrid({ fixed, virtual, resizable });

  const startResize = (event: PointerEvent<HTMLElement>, key: string) => {
    if (event.button !== 0 || !table.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const measured = measureGridColumns(table.current, widths);
    drag.current = { x: event.clientX, width: measured[key], widths: measured };
  };

  const cellProps = (col: number) => ({
    'data-row': 0,
    'data-col': col,
    tabIndex: grid.focusedRow === 0 && col === grid.focusedCol ? 0 : -1,
    onFocus: () => grid.setFocus({ row: null, col }),
  });

  return (
    <tr className={styles.headerRow()} aria-rowindex={1}>
      {offset > 0 && (
        <th
          scope="col"
          className={styles.headerCell({ class: styles.selectCell() })}
          data-select-cell
          {...cellProps(0)}
        >
          {multiple && (
            <Checkbox
              tabIndex={-1}
              aria-label={messages.selectAll}
              checked={grid.allSelected}
              indeterminate={grid.someSelected}
              onChange={() => {
                grid.toggleAll();
                grid.moveFocus(0, 0);
              }}
            />
          )}
        </th>
      )}
      {columns.map((c, index) => {
        const col = index + offset;
        const sorted = sort?.column === c.key ? sort.direction : undefined;
        const Icon = sorted === 'ascending' ? ArrowUp : sorted === 'descending' ? ArrowDown : ArrowUpDown;
        return (
          <th
            key={c.key}
            scope="col"
            aria-sort={c.sortable ? (sorted ?? 'none') : undefined}
            data-column={c.key}
            className={dataGrid({ sortable: c.sortable, fixed, virtual, resizable }).headerCell()}
            onClick={() => grid.sortBy(col)}
            {...cellProps(col)}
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
      })}
    </tr>
  );
}
