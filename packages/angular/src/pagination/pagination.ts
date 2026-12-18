import { Component, computed, input, model } from '@angular/core';
import { LucideChevronLeft, LucideChevronRight } from '@lucide/angular';
import { pageRange, pagination } from '@frankframework/ui-styles';
import { FfIconButton } from '../icon-button/icon-button';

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
  host: { '[class]': 'styles.root()', role: 'navigation', '[attr.aria-label]': 'label()' },
  template: `
    <p [class]="styles.range()" aria-live="polite">{{ range().from }}–{{ range().to }} of {{ total() }}</p>
    <div [class]="styles.controls()">
      <button
        ff-icon-button
        size="sm"
        label="Previous page"
        [attr.aria-disabled]="page() <= 1 || null"
        (click)="go(page() - 1)"
      >
        <svg lucideChevronLeft aria-hidden="true"></svg>
      </button>
      <span [class]="styles.page()">Page {{ current() }} of {{ range().pages }}</span>
      <button
        ff-icon-button
        size="sm"
        label="Next page"
        [attr.aria-disabled]="page() >= range().pages || null"
        (click)="go(page() + 1)"
      >
        <svg lucideChevronRight aria-hidden="true"></svg>
      </button>
    </div>
  `,
})
export class FfPagination {
  /** The current page, counted from 1. */
  readonly page = model(1);
  /** Rows per page. */
  readonly pageSize = input.required<number>();
  /** Rows in all pages. */
  readonly total = input.required<number>();
  /** Default: "Pagination". */
  readonly label = input('Pagination');

  protected readonly styles = pagination();
  protected readonly range = computed(() => pageRange(this.page(), this.pageSize(), this.total()));
  protected readonly current = computed(() => Math.min(Math.max(1, this.page()), this.range().pages));

  protected go(page: number): void {
    if (page >= 1 && page <= this.range().pages) this.page.set(page);
  }
}
