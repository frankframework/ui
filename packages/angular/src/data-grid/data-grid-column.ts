import { Directive, inject, input, TemplateRef } from '@angular/core';
import type { GridSortDirection, TableCellKind } from '@frankframework/ui-styles/internal';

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
}

export interface DataGridSort {
  column: string;
  direction: GridSortDirection;
}

export interface DataGridCellChange {
  rowId: string;
  column: string;
  value: string;
}

/**
 * Custom content for the cells of one column, also controls: Tab goes to them, and their keys are theirs. Editing
 * still edits the value. With `cellOf`, the rows, the template knows the type of its row.
 *
 * ```html
 * <ng-template ff-data-grid-cell="status" [cellOf]="properties()" let-row>
 *   <ff-status-badge [status]="row.status" />
 * </ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[ff-data-grid-cell]' })
export class FfDataGridCell<T extends object> {
  readonly column = input.required<string>({ alias: 'ff-data-grid-cell' });
  /** The grid's rows, for the type of `let-row` only. */
  readonly cellOf = input<readonly T[]>();
  readonly template = inject<TemplateRef<{ $implicit: T }>>(TemplateRef);

  /** Tells the template compiler the type of `let-row`. */
  static ngTemplateContextGuard<T extends object>(
    _cell: FfDataGridCell<T>,
    _context: unknown,
  ): _context is { $implicit: T } {
    return true;
  }
}
