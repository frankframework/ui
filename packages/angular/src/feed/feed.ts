import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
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
 * <ng-template ff-feed-item [itemOf]="events()" let-event><p>{{ event.title }}</p></ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[ff-feed-item]' })
export class FfFeedItem<T extends FeedEntry> {
  /** The feed's items, for the type of `let-item` only. */
  readonly itemOf = input<readonly T[]>();
  readonly template = inject<TemplateRef<{ $implicit: T }>>(TemplateRef);

  /** Tells the template compiler the type of `let-item`. */
  static ngTemplateContextGuard<T extends FeedEntry>(
    _item: FfFeedItem<T>,
    _context: unknown,
  ): _context is { $implicit: T } {
    return true;
  }
}

/** An item of the feed: an id, and what the item template uses. */
export interface FeedEntry {
  id: string;
}

/**
 * A list that grows while you read it, as the WAI-ARIA feed: each item is an article in the Tab order; Page Down
 * and Page Up move between them, Ctrl+End and Ctrl+Home leave the feed. More loads when its end comes into view.
 * Our own code in both frameworks on the shared model in @frankframework/ui-styles (ADR 0003).
 *
 * ```html
 * <ff-feed aria-label="Activity" [items]="events()" [itemLabel]="title" (loadMore)="more()">
 *   <ng-template ff-feed-item [itemOf]="events()" let-event>{{ event.title }}</ng-template>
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
export class FfFeed<T extends FeedEntry> {
  readonly ariaLabel = input.required<string>({ alias: 'aria-label' });
  readonly items = input.required<readonly T[]>();
  /** Name of an article, read when it gets focus: its title. */
  readonly itemLabel = input.required<(item: T) => string>();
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
  protected readonly itemTemplate = contentChild<FfFeedItem<T>>(FfFeedItem);
  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');
  private readonly end = viewChild.required<ElementRef<HTMLElement>>('end');

  constructor() {
    // Load more when the end comes into view.
    let observer: IntersectionObserver | undefined;
    let asked: number | undefined;
    afterRenderEffect(() => {
      // An observer only reports changes. After a short page the end is still in view, so look again when a load is
      // done: a new observer reports where the end is now.
      const count = this.items().length;
      const total = this.total();
      const done = this.loading() || (total !== undefined && count >= total);
      if (typeof IntersectionObserver === 'undefined') return;
      observer?.disconnect();
      if (done) return;
      observer = new IntersectionObserver((entries) => {
        if (!entries.at(-1)!.isIntersecting) asked = undefined;
        // A load that brought nothing must not ask for ever: only again after the end was out of view.
        else if (asked !== count) {
          asked = count;
          this.loadMore.emit();
        }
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
