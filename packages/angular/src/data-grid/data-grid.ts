import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  computed,
  contentChildren,
  Directive,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  TemplateRef,
  viewChild,
  booleanAttribute,
} from '@angular/core';
import { LucideArrowDown, LucideArrowUp, LucideArrowUpDown, LucideCheck, LucideMinus } from '@lucide/angular';
import {
  checkbox,
  dataGrid,
  gridKeyAction,
  sortGridRows,
  type GridSortDirection,
  type TableCellKind,
  isComposing,
  isOnGridCell,
  toggleAllRows,
} from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

export interface DataGridColumn<T> {
  key: keyof T & string;
  label: string;
  /** The header sorts the rows by this column: numbers and `Date`s by value, the rest as text. */
  sortable?: boolean;
  /** The cells can be edited as text: Enter, F2, double-click or typing. */
  editable?: boolean;
  /** Text style of the cells, as in the table. */
  kind?: TableCellKind;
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

const PAGE_SIZE = 10;

/**
 * A table you work in: one Tab stop, then the arrow keys move cell by cell (Home and End, Ctrl+Home and Ctrl+End,
 * Page Up and Page Down); sortable header cells sort with Enter, Space or a click; Space or the checkbox selects a
 * row, Ctrl+A all; editable cells edit with Enter, F2, a double-click or by typing, Enter commits and Escape
 * cancels. The WAI-ARIA data grid, our own code in both frameworks on the shared model in @frankframework/ui-styles
 * (ADR 0003). For tables that only show data, use the table building blocks.
 *
 * Every row is rendered: give it up to about 500 rows and page the rest (`ff-pagination`). Not for logs.
 *
 * ```html
 * <ff-data-grid aria-label="Properties" [columns]="columns" [rows]="properties()" (cellChange)="save($event)" />
 * ```
 */
@Component({
  selector: 'ff-data-grid',
  imports: [NgTemplateOutlet, LucideArrowDown, LucideArrowUp, LucideArrowUpDown, LucideCheck, LucideMinus],
  host: { class: 'block', '[class]': 'styles.container()', '[attr.aria-label]': 'null' },
  template: `
    <!-- eslint-disable-next-line @angular-eslint/template/interactive-supports-focus -- keys bubble up from the focused cell -->
    <table
      #table
      role="grid"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-rowcount]="shown().length + 1"
      [attr.aria-colcount]="cols()"
      [attr.aria-multiselectable]="selectionMode() === 'multiple' || null"
      [attr.aria-readonly]="anyEditable() ? null : true"
      [class]="styles.root()"
      (keydown)="onKeydown($event)"
    >
      <thead>
        <tr [class]="styles.headerRow()" aria-rowindex="1">
          @if (selectable()) {
            <th
              scope="col"
              [class]="styles.headerCell({ class: styles.selectCell() })"
              data-select-cell
              data-row="0"
              data-col="0"
              [tabIndex]="tabIndex(0, 0)"
              (focusin)="onCellFocus(0, 0)"
            >
              @if (selectionMode() === 'multiple') {
                <label [class]="check.root()">
                  <input
                    type="checkbox"
                    tabindex="-1"
                    [attr.aria-label]="messages().selectAll"
                    [class]="check.input()"
                    [checked]="allSelected()"
                    [indeterminate]="!allSelected() && someSelected()"
                    (change)="toggleAll(); moveFocus(0, 0)"
                  />
                  <span [class]="check.box()" aria-hidden="true">
                    <svg lucideCheck [class]="check.check()"></svg>
                    <svg lucideMinus [class]="check.dash()"></svg>
                  </span>
                </label>
              }
            </th>
          }
          @for (column of columns(); track column.key; let i = $index) {
            <th
              scope="col"
              [attr.aria-sort]="column.sortable ? sortOf(column) : null"
              [class]="column.sortable ? styles.headerCell({ sortable: true }) : styles.headerCell()"
              [attr.data-row]="0"
              [attr.data-col]="i + offset()"
              [tabIndex]="tabIndex(0, i + offset())"
              (focusin)="onCellFocus(0, i + offset())"
              (click)="sortBy(i + offset())"
            >
              <span [class]="styles.headerContent()">
                {{ column.label }}
                @if (column.sortable) {
                  @switch (sortOf(column)) {
                    @case ('ascending') {
                      <svg lucideArrowUp aria-hidden="true" [class]="styles.sortIcon({ sorted: true })"></svg>
                    }
                    @case ('descending') {
                      <svg lucideArrowDown aria-hidden="true" [class]="styles.sortIcon({ sorted: true })"></svg>
                    }
                    @default {
                      <svg lucideArrowUpDown aria-hidden="true" [class]="styles.sortIcon({ sorted: false })"></svg>
                    }
                  }
                }
              </span>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (data of shown(); track rowId(data); let r = $index) {
          <tr
            [attr.aria-rowindex]="r + 2"
            [attr.aria-selected]="selectable() ? isSelected(rowId(data)) : null"
            [class]="isSelected(rowId(data)) ? rowClass.selected : rowClass.plain"
          >
            @if (selectable()) {
              <td
                [class]="selectCellClass"
                data-select-cell
                [attr.data-row-id]="rowId(data)"
                [attr.data-row]="r + 1"
                data-col="0"
                [tabIndex]="tabIndex(r + 1, 0)"
                (focusin)="onCellFocus(r + 1, 0)"
              >
                <label [class]="check.root()">
                  <input
                    type="checkbox"
                    tabindex="-1"
                    [attr.aria-label]="messages().selectRow(firstValue(data))"
                    [class]="check.input()"
                    [checked]="isSelected(rowId(data))"
                    (change)="toggleRow(rowId(data)); moveFocus(r + 1, 0)"
                  />
                  <span [class]="check.box()" aria-hidden="true">
                    <svg lucideCheck [class]="check.check()"></svg>
                    <svg lucideMinus [class]="check.dash()"></svg>
                  </span>
                </label>
              </td>
            }
            @for (column of columns(); track column.key; let i = $index) {
              <td
                [attr.data-row-id]="rowId(data)"
                [attr.data-row]="r + 1"
                [attr.data-col]="i + offset()"
                [attr.aria-readonly]="anyEditable() && !column.editable ? true : null"
                [class]="cellClasses()[i]"
                [tabIndex]="tabIndex(r + 1, i + offset())"
                (focusin)="onCellFocus(r + 1, i + offset())"
                (dblclick)="startEdit(r + 1, i + offset())"
              >
                @if (isEditing(rowId(data), i + offset())) {
                  <input
                    #editor
                    [attr.aria-label]="column.label"
                    [class]="styles.editor()"
                    [value]="editing()!.draft"
                    (input)="onDraft($event)"
                    (keydown)="onEditorKeydown($event)"
                    (blur)="finishEdit(true, false)"
                  />
                } @else if (templateFor(column.key); as template) {
                  <ng-container *ngTemplateOutlet="template; context: { $implicit: data }" />
                } @else {
                  {{ text(data, column.key) }}
                }
              </td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class FfDataGrid<T extends object> {
  readonly ariaLabel = input.required<string>({ alias: 'aria-label' });
  readonly columns = input.required<DataGridColumn<T>[]>();
  readonly rows = input.required<readonly T[]>();
  /** The field that identifies a row. Default: `id`. */
  readonly rowKey = input<keyof T & string>();
  /** Two-way bindable: `[(sort)]`. */
  readonly sort = model<DataGridSort | null>(null);
  /** The rows are already sorted, by a server for example: the grid only shows and asks for a sort. */
  readonly manualSort = input(false, { transform: booleanAttribute });
  /** A checkbox column; Space selects the focused row. */
  readonly selectionMode = input<'none' | 'single' | 'multiple'>('none');
  /** Ids of the selected rows. Two-way bindable: `[(selected)]`. */
  readonly selected = model<string[]>([]);
  /** An edited cell was committed. The app updates `rows`. */
  readonly cellChange = output<DataGridCellChange>();

  private readonly cellTemplates = contentChildren<FfDataGridCell<T>>(FfDataGridCell);
  private readonly table = viewChild.required<ElementRef<HTMLTableElement>>('table');
  private readonly editor = viewChild<ElementRef<HTMLInputElement>>('editor');
  private readonly changeDetector = inject(ChangeDetectorRef);

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly styles = dataGrid();
  // Once per grid and per column, not per cell.
  protected readonly rowClass = { plain: this.styles.row(), selected: dataGrid({ selected: true }).row() };
  protected readonly selectCellClass = this.styles.cell({ class: this.styles.selectCell() });
  protected readonly cellClasses = computed(() =>
    this.columns().map((column) => dataGrid({ kind: column.kind, editable: column.editable }).cell()),
  );
  protected readonly check = checkbox();
  protected readonly selectable = computed(() => this.selectionMode() !== 'none');
  protected readonly offset = computed(() => (this.selectable() ? 1 : 0));
  protected readonly cols = computed(() => this.columns().length + this.offset());
  protected readonly anyEditable = computed(() => this.columns().some((column) => column.editable));
  protected readonly shown = computed(() => {
    const sort = this.sort();
    return sort && !this.manualSort()
      ? sortGridRows(this.rows(), sort.column as keyof T, sort.direction)
      : [...this.rows()];
  });
  private readonly selectedIds = computed(() => new Set(this.selected()));
  protected readonly allSelected = computed(
    () => this.shown().length > 0 && this.shown().every((row) => this.isSelected(this.rowId(row))),
  );
  protected readonly someSelected = computed(() => this.shown().some((row) => this.isSelected(this.rowId(row))));

  /** The focused cell: a row id (null for the header) and a column. */
  private readonly focus = signal<{ row: string | null; col: number }>({ row: null, col: 0 });
  protected readonly editing = signal<{ row: string; col: number; draft: string } | null>(null);
  private readonly focusedRow = computed(() => {
    const row = this.focus().row;
    return row === null ? 0 : this.shown().findIndex((data) => this.rowId(data) === row) + 1;
  });
  private readonly focusedCol = computed(() => Math.min(this.focus().col, this.cols() - 1));

  protected rowId(row: T): string {
    return String(row[this.rowKey() ?? ('id' as keyof T)]);
  }

  protected text(row: T, key: keyof T): string {
    return String(row[key] ?? '');
  }

  protected firstValue(row: T): string {
    return String(row[this.columns()[0]?.key] ?? this.rowId(row));
  }

  private column(col: number): DataGridColumn<T> | undefined {
    return this.columns()[col - this.offset()];
  }

  private editable(col: number): boolean {
    return col >= this.offset() && !!this.column(col)?.editable;
  }

  protected templateFor(key: string): TemplateRef<{ $implicit: T }> | undefined {
    return this.cellTemplates().find((cell) => cell.column() === key)?.template;
  }

  protected isSelected(id: string): boolean {
    return this.selectedIds().has(id);
  }

  protected isEditing(id: string, col: number): boolean {
    const editing = this.editing();
    return !!editing && editing.row === id && editing.col === col;
  }

  protected sortOf(column: DataGridColumn<T>): 'ascending' | 'descending' | 'none' {
    const sort = this.sort();
    return sort?.column === column.key ? sort.direction : 'none';
  }

  protected tabIndex(row: number, col: number): number {
    return row === this.focusedRow() && col === this.focusedCol() ? 0 : -1;
  }

  protected onCellFocus(row: number, col: number): void {
    this.focus.set({ row: row === 0 ? null : this.rowId(this.shown()[row - 1]), col });
  }

  protected moveFocus(row: number, col: number): void {
    this.onCellFocus(row, col);
    this.table().nativeElement.querySelector<HTMLElement>(`[data-row="${row}"][data-col="${col}"]`)?.focus();
  }

  protected toggleRow(id: string): void {
    const selected = this.selected();
    if (this.selectionMode() === 'single') this.selected.set(selected.includes(id) ? [] : [id]);
    else this.selected.set(selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id]);
  }

  protected toggleAll(): void {
    const shown = this.shown().map((row) => this.rowId(row));
    this.selected.set(toggleAllRows(this.selected(), shown));
  }

  protected sortBy(col: number): void {
    const column = this.column(col);
    if (!column?.sortable) return;
    const sort = this.sort();
    this.sort.set({
      column: column.key,
      direction: sort?.column === column.key && sort.direction === 'ascending' ? 'descending' : 'ascending',
    });
  }

  protected startEdit(row: number, col: number, initial?: string): void {
    if (row === 0 || !this.editable(col)) return;
    const data = this.shown()[row - 1];
    this.editing.set({ row: this.rowId(data), col, draft: initial ?? this.text(data, this.column(col)!.key) });
    // Render the editor now and give it focus, so no key typed in between is lost.
    this.changeDetector.detectChanges();
    const editor = this.editor()?.nativeElement;
    editor?.focus();
    // Typing replaced the text: the caret goes after it.
    if (editor && initial !== undefined) editor.setSelectionRange(editor.value.length, editor.value.length);
  }

  protected onDraft(event: Event): void {
    const editing = this.editing();
    if (editing) this.editing.set({ ...editing, draft: (event.target as HTMLInputElement).value });
  }

  protected onEditorKeydown(event: KeyboardEvent): void {
    event.stopPropagation();
    if (isComposing(event)) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      this.finishEdit(true, true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.finishEdit(false, true);
    }
  }

  protected finishEdit(commit: boolean, refocus: boolean): void {
    const editing = this.editing();
    if (!editing) return;
    this.editing.set(null);
    // Render without the editor now, as React does: Tab or Shift+Tab must not land on it on its way out.
    this.changeDetector.detectChanges();
    const data = this.rows().find((row) => this.rowId(row) === editing.row);
    const key = this.column(editing.col)!.key;
    if (commit && data && this.text(data, key) !== editing.draft)
      this.cellChange.emit({ rowId: editing.row, column: key, value: editing.draft });
    // The cell is there already, around the editor: focus it now, so the next key is not lost.
    if (refocus)
      this.table()
        .nativeElement.querySelector<HTMLElement>(
          `[data-row-id="${CSS.escape(editing.row)}"][data-col="${editing.col}"]`,
        )
        ?.focus();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.editing() || isComposing(event) || !isOnGridCell(event.target, this.table().nativeElement)) return;
    const row = this.focusedRow();
    const col = this.focusedCol();
    const action = gridKeyAction(
      event,
      { row, col },
      {
        rows: this.shown().length + 1,
        cols: this.cols(),
        pageSize: PAGE_SIZE,
        editable: (_row, c) => this.editable(c),
        sortable: (c) => c >= this.offset() && !!this.column(c)?.sortable,
        selectionMode: this.selectionMode(),
      },
    );
    if (!action) return;
    event.preventDefault();
    switch (action.type) {
      case 'focus':
        this.moveFocus(action.row, action.col);
        break;
      case 'edit':
        this.startEdit(row, col, action.initial);
        break;
      case 'select':
        this.toggleRow(this.rowId(this.shown()[row - 1]));
        break;
      case 'selectAll':
        this.toggleAll();
        break;
      case 'sort':
        this.sortBy(col);
        break;
    }
    // Render now, so the next key already sees the new state.
    this.changeDetector.detectChanges();
  }
}
