import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  contentChild,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  output,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { feed, feedKeyAction, focusOutside } from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

/**
 * Content of a feed article.
 *
 * ```html
 * <ng-template ff-feed-item let-event><p>{{ event.title }}</p></ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[ff-feed-item]' })
export class FfFeedItem {
  readonly template = inject<TemplateRef<{ $implicit: { id: string } & Record<string, unknown> }>>(TemplateRef);
}

/** An item of the feed: an id and any fields the item template uses. */
export type FeedEntry = { id: string } & Record<string, unknown>;

/**
 * A list that grows while you read it, as the WAI-ARIA feed: each item is an article in the Tab order; Page Down
 * and Page Up move between them, Ctrl+End and Ctrl+Home leave the feed. More loads when its end comes into view.
 * Our own code in both frameworks on the shared model in @frankframework/ui-styles (ADR 0003).
 *
 * ```html
 * <ff-feed aria-label="Activity" [items]="events()" [itemLabel]="title" (loadMore)="more()">
 *   <ng-template ff-feed-item let-event>{{ event.title }}</ng-template>
 * </ff-feed>
 * ```
 */
@Component({
  selector: 'ff-feed',
  imports: [NgTemplateOutlet],
  host: { class: 'block', '[attr.aria-label]': 'null' },
  template: `
    <div #root role="feed" [attr.aria-label]="ariaLabel()" [attr.aria-busy]="loading()" [class]="styles.root()">
      @for (item of items(); track item.id; let index = $index) {
        <article
          tabindex="0"
          [attr.aria-label]="itemLabel()(item)"
          [attr.aria-posinset]="index + 1"
          [attr.aria-setsize]="total() ?? -1"
          [class]="styles.article()"
          (keydown)="onKeydown($event, index)"
        >
          <ng-container *ngTemplateOutlet="itemTemplate()?.template ?? null; context: { $implicit: item }" />
        </article>
      }
    </div>
    <div #end role="status" [class]="styles.status()">{{ status() }}</div>
  `,
})
export class FfFeed {
  readonly ariaLabel = input.required<string>({ alias: 'aria-label' });
  readonly items = input.required<readonly FeedEntry[]>();
  /** Name of an article, read when it gets focus: its title. */
  readonly itemLabel = input.required<(item: FeedEntry) => string>();
  /** How many there are in all, when known: screen readers hear "3 of 40". */
  readonly total = input<number>();
  /** More are being loaded: the feed is busy and says so. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Asked when the end of the feed comes into view, or Page Down is pressed on the last article. */
  readonly loadMore = output();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly styles = feed();
  protected readonly status = computed(() => {
    const total = this.total();
    if (this.loading()) return this.messages().loadingMore;
    return total !== undefined && this.items().length >= total ? this.messages().allLoaded(total) : '';
  });
  protected readonly itemTemplate = contentChild(FfFeedItem);
  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');
  private readonly end = viewChild.required<ElementRef<HTMLElement>>('end');

  constructor() {
    // Load more when the end comes into view.
    let observer: IntersectionObserver | undefined;
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !this.loading()) this.loadMore.emit();
      });
      observer.observe(this.end().nativeElement);
    });
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    const action = feedKeyAction(event, index, this.items().length);
    if (!action) return;
    event.preventDefault();
    if (action.type === 'focus')
      this.root().nativeElement.querySelectorAll<HTMLElement>('article')[action.index]?.focus();
    else if (action.type === 'loadMore') {
      if (!this.loading()) this.loadMore.emit();
    } else focusOutside(this.root().nativeElement, action.to);
  }
}
