'use client';

import { memo } from 'react';
import { dataGrid } from '@frankframework/ui-styles/internal';
import { Checkbox } from '../choice/Checkbox.js';
import { useMessages } from '../messages/Messages.js';
import { CellEditor } from './CellEditor.js';
import type { DataGridColumn } from './types.js';
import type { GridActions } from './use-data-grid.js';

interface GridRowProps<T> {
  data: T;
  rowId: string;
  /** Its place, with the header row as 0. */
  row: number;
  columns: DataGridColumn<T>[];
  /** The classes of its cells, by column. */
  cellClasses: string[];
  selectable: boolean;
  isSelected: boolean;
  /** The column with the Tab stop; undefined when that is in another row. */
  focusedCol: number | undefined;
  /** The column that is edited; undefined when none in this row. */
  editedColumn: string | undefined;
  /** The text the editor starts with. */
  editorText: string | undefined;
  actions: GridActions;
}

const plainRow = dataGrid().row();
const selectedRow = dataGrid({ selected: true }).row();
const selectCell = dataGrid().cell({ class: dataGrid().selectCell() });

function Row<T extends object>({
  data,
  rowId,
  row,
  columns,
  cellClasses,
  selectable,
  isSelected,
  focusedCol,
  editedColumn,
  editorText = '',
  actions,
}: GridRowProps<T>) {
  const messages = useMessages();
  const offset = selectable ? 1 : 0;
  const anyEditable = columns.some((c) => c.editable);
  // What the row is called: the value in its first column that shows.
  const name = String((columns.length ? data[columns[0].key] : undefined) ?? rowId);
  const cellProps = (col: number) => ({
    'data-row-id': rowId,
    'data-row': row,
    'data-col': col,
    tabIndex: col === focusedCol ? 0 : -1,
    onFocus: () => actions.setFocus({ row: rowId, col }),
  });
  return (
    <tr
      data-grid-row
      aria-rowindex={row + 1}
      aria-selected={selectable ? isSelected : undefined}
      className={isSelected ? selectedRow : plainRow}
    >
      {selectable && (
        <td className={selectCell} data-select-cell {...cellProps(0)}>
          <Checkbox
            tabIndex={-1}
            aria-label={messages.selectRow(name)}
            checked={isSelected}
            // Moves the focus back to the cell: the arrow keys are the grid's, not the checkbox's.
            onChange={() => actions.toggleRow(rowId, row)}
          />
        </td>
      )}
      {columns.map((c, index) => (
        <td
          key={c.key}
          aria-readonly={(anyEditable && !c.editable) || undefined}
          className={cellClasses[index]}
          onDoubleClick={() => actions.startEdit(row, index + offset)}
          {...cellProps(index + offset)}
        >
          {c.key === editedColumn ? (
            <CellEditor label={c.label} initial={editorText} onFinish={actions.finishEdit} />
          ) : c.render ? (
            c.render(data)
          ) : (
            String(data[c.key] ?? '')
          )}
        </td>
      ))}
    </tr>
  );
}

/**
 * A row. It renders again only when something in it changes, not when the focus moves or a cell is edited in another
 * row. So its props are plain values, or objects that stay the same between renders.
 */
export const GridRow = memo(Row) as typeof Row;
