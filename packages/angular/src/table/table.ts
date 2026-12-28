import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  model,
  TemplateRef,
  viewChild,
  ViewContainerRef,
  type EmbeddedViewRef,
} from '@angular/core';
import {
  LucideArrowDown,
  LucideArrowUp,
  LucideArrowUpDown,
  LucideCheck,
  LucideChevronRight,
  LucideX,
} from '@lucide/angular';
import {
  mergeClasses,
  checkMark,
  checkMarkValue,
  nextSortDirection,
  table,
  type SortDirection,
  type TableCellKind,
} from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

let nextId = 0;

/**
 * A table built from native elements. Spec: design-system/components/table-row.md and table-cell.md
 *
 * ```html
 * <table ff-table>
 *   <thead>
 *     <tr ff-header-row expandable>
 *       <th ff-header-cell [(sort)]="nameSort">Name</th>
 *       <th ff-header-cell>Test</th>
 *       <th ff-header-cell><span class="sr-only">Actions</span></th>
 *     </tr>
 *   </thead>
 *   <tbody>
 *     @for (secret of secrets(); track secret.name) {
 *       <tr ff-row [details]="values" [expandLabel]="'Values of ' + secret.name">
 *         <td ff-cell kind="strong">{{ secret.name }}</td>
 *         <td ff-cell><ff-check-mark [value]="secret.test" /></td>
 *         <td ff-cell kind="actions"><button ff-icon-button label="Delete" variant="danger" size="sm">…</button></td>
 *       </tr>
 *       <ng-template #values>…any content, also another table…</ng-template>
 *     }
 *   </tbody>
 * </table>
 * ```
 */
@Directive({
  selector: 'table[ff-table]',
  host: { '[class]': 'hostClasses()' },
})
export class FfTable {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

  /** Lower rows, for long lists. */
  readonly dense = input(false, { transform: booleanAttribute });

  protected readonly classes = computed(() => table({ dense: this.dense() }).root());
}

/** A rounded frame around a table that is not in a card; scrolls sideways when the table is wide. */
@Component({
  selector: 'ff-table-container',
  host: { '[class]': 'hostClasses()', class: 'block' },
  template: '<ng-content />',
})
export class FfTableContainer {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  protected readonly classes = table().container();
}

/** The header row. Set `expandable` when the rows have details, to keep the column for their button. */
@Component({
  selector: 'tr[ff-header-row]',
  host: { '[class]': 'hostClasses()' },
  template: `
    @if (expandable()) {
      <td [class]="styles.expandCell()"></td>
    }
    <ng-content />
  `,
})
export class FfTableHeaderRow {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles.headerRow(), this.hostClass()));

  readonly expandable = input(false, { transform: booleanAttribute });

  protected readonly styles = table();
}

/**
 * A column header. With `sort` set it becomes a button that switches between ascending and
 * descending; the app sorts the rows (and sets the other columns to `none`).
 */
@Component({
  selector: 'th[ff-header-cell]',
  imports: [NgTemplateOutlet, LucideArrowDown, LucideArrowUp, LucideArrowUpDown],
  host: {
    '[class]': 'hostClasses()',
    scope: 'col',
    '[attr.aria-sort]': "sort() === 'ascending' || sort() === 'descending' ? sort() : null",
  },
  template: `
    <ng-template #content><ng-content /></ng-template>
    @if (sort(); as direction) {
      <button type="button" [class]="styles().sortButton()" (click)="sort.set(next(direction))">
        <ng-container [ngTemplateOutlet]="content" />
        @switch (direction) {
          @case ('ascending') {
            <svg lucideArrowUp [class]="styles().sortIcon()" aria-hidden="true"></svg>
          }
          @case ('descending') {
            <svg lucideArrowDown [class]="styles().sortIcon()" aria-hidden="true"></svg>
          }
          @default {
            <svg lucideArrowUpDown [class]="styles().sortIcon()" aria-hidden="true"></svg>
          }
        }
      </button>
    } @else {
      <ng-container [ngTemplateOutlet]="content" />
    }
  `,
})
export class FfTableHeaderCell {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().headerCell(), this.hostClass()));

  /** Makes the column sortable. `none`: sortable, not sorted. */
  readonly sort = model<SortDirection>();

  protected readonly next = nextSortDirection;
  protected readonly styles = computed(() => {
    const sort = this.sort();
    return table({ sorted: sort === 'ascending' || sort === 'descending' });
  });
}

/**
 * A body row. With `details` (a template) it gets a button that shows them in a row below it.
 * Rows without details in a table where others have them: set `expandable` to keep the column.
 */
@Component({
  selector: 'tr[ff-row]',
  imports: [NgTemplateOutlet, LucideChevronRight],
  host: { '[class]': 'hostClasses()' },
  template: `
    @if (details() || expandable()) {
      <td [class]="styles().expandCell()">
        @if (details()) {
          <button
            type="button"
            [class]="styles().expandButton()"
            [attr.aria-label]="expandLabel() ?? messages().details"
            [attr.aria-expanded]="expanded()"
            [attr.aria-controls]="expanded() ? detailsId : null"
            (click)="expanded.set(!expanded())"
          >
            <svg lucideChevronRight [class]="styles().expandIcon()" aria-hidden="true"></svg>
          </button>
        }
      </td>
    }
    <ng-content />

    <ng-template #detailsRow>
      <tr [id]="detailsId" [class]="styles().detailsRow()">
        <td [attr.colspan]="host.cells.length" [class]="styles().details()">
          <ng-container [ngTemplateOutlet]="details()!" />
        </td>
      </tr>
    </ng-template>
  `,
})
export class FfTableRow {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().row(), this.hostClass()));

  /** Shown in a row below this one when expanded. */
  readonly details = input<TemplateRef<unknown>>();
  /** Keeps the column for the details button, without details. */
  readonly expandable = input(false, { transform: booleanAttribute });
  readonly expanded = model(false);
  /** Name of the details button, like "Values of db-password". Default: "Details". */
  readonly expandLabel = input<string>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly detailsId = `ff-row-details-${nextId++}`;
  protected readonly host = inject<ElementRef<HTMLTableRowElement>>(ElementRef).nativeElement;
  protected readonly styles = computed(() => table({ expanded: this.expanded() }));

  private readonly detailsRow = viewChild.required<TemplateRef<unknown>>('detailsRow');
  private readonly container = inject(ViewContainerRef);
  private view?: EmbeddedViewRef<unknown>;

  constructor() {
    // The details row is a sibling: it goes into this row's container, which renders after the row.
    afterRenderEffect(() => {
      const show = this.expanded() && !!this.details();
      if (show && !this.view) {
        this.view = this.container.createEmbeddedView(this.detailsRow());
        this.view.detectChanges();
      } else if (!show && this.view) {
        this.view.destroy();
        this.view = undefined;
      }
    });
  }
}

/** A body cell. `kind` sets the text style; `actions` right-aligns buttons. */
@Directive({
  selector: 'td[ff-cell]',
  host: { '[class]': 'hostClasses()' },
})
export class FfTableCell {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

  /** Default: `text`. */
  readonly kind = input<TableCellKind>('text');

  protected readonly classes = computed(() => table({ kind: this.kind() }).cell());
}

/**
 * Yes, no or not set: a green check, a red cross or a dash. Screen readers hear the word.
 *
 * ```html
 * <ff-check-mark [value]="secret.test" />
 * ```
 */
@Component({
  selector: 'ff-check-mark',
  imports: [LucideCheck, LucideX],
  host: { '[class]': 'hostClasses()' },
  template: `
    @switch (mark()) {
      @case ('yes') {
        <svg lucideCheck aria-hidden="true"></svg>
      }
      @case ('no') {
        <svg lucideX aria-hidden="true"></svg>
      }
      @default {
        <span aria-hidden="true">—</span>
      }
    }
    <span class="sr-only">{{ text() }}</span>
  `,
})
export class FfCheckMark {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

  /** `true` yes, `false` no, `null` or `undefined` not set. */
  readonly value = input<boolean | null>();
  /** What screen readers hear. Default: "Yes", "No" or "Not set". */
  readonly label = input<string>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly mark = computed(() => checkMarkValue(this.value()));
  protected readonly text = computed(() => this.label() ?? this.messages().checkMarks[this.mark()]);
  protected readonly classes = computed(() => checkMark({ value: this.mark() }));
}
