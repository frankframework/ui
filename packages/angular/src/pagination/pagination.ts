import { Component, computed, input, model, inject } from '@angular/core';
import { LucideChevronLeft, LucideChevronRight } from '@lucide/angular';
import { mergeClasses, pageRange, pagination } from '@frankframework/ui-styles/internal';
import { FfIconButton } from '../icon-button/icon-button';
import { FF_MESSAGES } from '../messages/messages';

/**
 * Which rows are shown, with buttons to the previous and next page. No design yet: extrapolated (#35).
 * At the first or last page the button stays focusable (`aria-disabled`), so focus is not lost.
 *
 * ```html
 * <ff-pagination [(page)]="page" [pageSize]="25" [total]="312" />
 * ```
 */
@Component({
  selector: 'ff-pagination',
  imports: [FfIconButton, LucideChevronLeft, LucideChevronRight],
  host: { '[class]': 'hostClasses()', role: 'navigation', '[attr.aria-label]': 'label() ?? messages().pagination' },
  template: `
    <p [class]="styles.range()" aria-live="polite">
      {{ messages().rowsOf(range().from, range().to, total()) }}
    </p>
    <div [class]="styles.controls()">
      <button
        ff-icon-button
        size="sm"
        [label]="messages().previousPage"
        [attr.aria-disabled]="range().current <= 1 || null"
        (click)="go(range().current - 1)"
      >
        <svg lucideChevronLeft aria-hidden="true"></svg>
      </button>
      <span [class]="styles.page()">{{ messages().pageOf(range().current, range().pages) }}</span>
      <button
        ff-icon-button
        size="sm"
        [label]="messages().nextPage"
        [attr.aria-disabled]="range().current >= range().pages || null"
        (click)="go(range().current + 1)"
      >
        <svg lucideChevronRight aria-hidden="true"></svg>
      </button>
    </div>
  `,
})
export class FfPagination {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles.root(), this.hostClass()));

  /** The current page, counted from 1. Past the last page, the last one shows. */
  readonly page = model(1);
  /** Rows per page. */
  readonly pageSize = input.required<number>();
  /** Rows in all pages. */
  readonly total = input.required<number>();
  /** Default: "Pagination". */
  readonly label = input<string>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly styles = pagination();
  protected readonly range = computed(() => pageRange(this.page(), this.pageSize(), this.total()));

  protected go(page: number): void {
    if (page >= 1 && page <= this.range().pages) this.page.set(page);
  }
}
