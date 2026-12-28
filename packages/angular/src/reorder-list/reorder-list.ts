import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  computed,
  contentChild,
  Directive,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  TemplateRef,
  viewChild,
  DestroyRef,
  effect,
} from '@angular/core';
import { LucideGripVertical } from '@lucide/angular';
import {
  announce,
  placeAt,
  placeItem,
  sameOrder,
  type Place,
  reorderIndexAt,
  reorderKeyAction,
  reorderList,
  hasModifier,
} from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

export interface ReorderItem {
  id: string;
  label: string;
}

/**
 * Row content of a reorder list. Default: the label.
 *
 * ```html
 * <ng-template ff-reorder-item [itemOf]="pipes()" let-item>{{ item.label }} <ff-tag>{{ item.kind }}</ff-tag></ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[ff-reorder-item]' })
export class FfReorderItem<T extends ReorderItem> {
  /** The list's items, for the type of `let-item` only. */
  readonly itemOf = input<readonly T[]>();
  readonly template = inject<TemplateRef<{ $implicit: T }>>(TemplateRef);

  /** Tells the template compiler the type of `let-item`. */
  static ngTemplateContextGuard<T extends ReorderItem>(
    _item: FfReorderItem<T>,
    _context: unknown,
  ): _context is { $implicit: T } {
    return true;
  }
}

let nextId = 0;

/**
 * A list to put in order. Drag a row by its handle; or with the keyboard: Space or Enter on the handle picks the
 * row up, Up and Down (Home, End) move it, Space or Enter drops it; Escape, or leaving it, puts it back. Every step
 * is announced. When `items` changes meanwhile, the row goes into the list as it is then. Our own code in both frameworks, on the shared model in @frankframework/ui-styles (ADR 0003).
 *
 * ```html
 * <ff-reorder-list aria-label="Pipeline" [items]="pipes()" (reorder)="pipes.set($event)" />
 * ```
 */
@Component({
  selector: 'ff-reorder-list',
  imports: [NgTemplateOutlet, LucideGripVertical],
  host: { class: 'block', '[attr.aria-label]': 'null' },
  template: `
    <span [id]="id + '-instructions'" hidden>{{ messages().reorderInstructions }}</span>
    <ul #list [attr.aria-label]="ariaLabel()" [class]="styles.root()">
      @for (item of shown(); track item.id) {
        <li [attr.data-id]="item.id" [attr.data-grabbed]="drag()?.id === item.id || null" [class]="styles.item()">
          <button
            type="button"
            [attr.aria-label]="messages().reorder(item.label)"
            [attr.aria-describedby]="id + '-instructions'"
            [attr.aria-pressed]="drag()?.id === item.id"
            [class]="styles.handle()"
            (keydown)="onKeydown($event, item)"
            (blur)="onBlur($event, item)"
            (pointerdown)="onPointerDown($event, item)"
          >
            <svg lucideGripVertical aria-hidden="true"></svg>
          </button>
          <span [class]="styles.content()">
            @if (itemTemplate(); as template) {
              <ng-container *ngTemplateOutlet="template.template; context: { $implicit: item }" />
            } @else {
              {{ item.label }}
            }
          </span>
        </li>
      }
    </ul>
  `,
})
export class FfReorderList<T extends ReorderItem> {
  readonly ariaLabel = input.required<string>({ alias: 'aria-label' });
  readonly items = input.required<readonly T[]>();
  /** The new order, after a drop. The app updates `items`. */
  readonly reorder = output<T[]>();

  protected readonly id = `ff-reorder-list-${nextId++}`;
  protected readonly styles = reorderList();
  protected readonly messages = inject(FF_MESSAGES);
  protected readonly itemTemplate = contentChild<FfReorderItem<T>>(FfReorderItem);
  private readonly list = viewChild.required<ElementRef<HTMLUListElement>>('list');
  private readonly changeDetector = inject(ChangeDetectorRef);

  /** The row that is picked up, and where it goes; null while it has not moved. */
  protected readonly drag = signal<{ id: string; place: Place | null; pointer: boolean } | null>(null);
  /**
   * The order after a drop, until the app passes the new `items` in: showing the old order in between would move the
   * row twice and lose focus.
   */
  private readonly dropped = linkedSignal<readonly T[], readonly T[] | null>({
    source: this.items,
    computation: () => null,
  });
  /** While dragging: the items as they are now, with the row in its place. They can change meanwhile. */
  protected readonly shown = computed(() => {
    const drag = this.drag();
    return drag ? placeItem(this.order(), drag.id, drag.place) : this.order();
  });
  private readonly order = computed(() => this.dropped() ?? this.items());

  private moving = false;
  /** The listeners of a pointer drag, removed when it ends or when the list goes away during it. */
  private listeners?: AbortController;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.listeners?.abort());
    // The row that is moved went away: nothing to drop any more.
    effect(() => {
      const drag = this.drag();
      if (!drag || this.items().some((item) => item.id === drag.id)) return;
      this.listeners?.abort();
      this.drag.set(null);
    });
  }

  private position(order: readonly T[], id: string): number {
    return order.findIndex((item) => item.id === id) + 1;
  }

  private focusHandle(id: string): void {
    // Render first: the row moved in the DOM, which can take focus from its handle. That is not leaving it.
    this.moving = true;
    this.changeDetector.detectChanges();
    this.moving = false;
    this.list()
      .nativeElement.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"] button`)
      ?.focus();
  }

  private pickUp(item: T, pointer: boolean): void {
    const shown = this.shown();
    this.drag.set({ id: item.id, place: null, pointer });
    announce(this.messages().reorderPickedUp(item.label, this.position(shown, item.id), shown.length), 'assertive');
    this.changeDetector.detectChanges();
  }

  private move(item: T, to: number): void {
    const shown = this.shown();
    const from = this.position(shown, item.id) - 1;
    const drag = this.drag();
    if (!drag || from < 0 || to === from) return;
    const rest = shown.filter((other) => other.id !== item.id);
    this.drag.set({ ...drag, place: placeAt(rest, to) });
    announce(this.messages().reorderMoved(item.label, to + 1, shown.length), 'assertive');
    this.focusHandle(item.id);
  }

  private end(item: T, commit: boolean, refocus = true): void {
    if (!this.drag()) return;
    const items = this.order();
    const order = commit ? this.shown() : items;
    this.drag.set(null);
    if (commit) this.dropped.set(order);
    const at = this.position(order, item.id);
    const { reorderDropped, reorderCancelled } = this.messages();
    announce((commit ? reorderDropped : reorderCancelled)(item.label, at, order.length), 'assertive');
    if (!sameOrder(order, items)) this.reorder.emit([...order]);
    // Not when the focus has gone on (Tab, a click somewhere else).
    if (refocus) this.focusHandle(item.id);
  }

  protected onKeydown(event: KeyboardEvent, item: T): void {
    if (hasModifier(event)) return;
    const shown = this.shown();
    const grabbed = this.drag()?.id === item.id;
    const action = reorderKeyAction(event.key, this.position(shown, item.id) - 1, shown.length, grabbed);
    if (!action) return;
    // Tab still moves focus on, after putting the row back.
    if (event.key !== 'Tab') event.preventDefault();
    if (action.type === 'pickUp') this.pickUp(item, false);
    else if (action.type === 'move') this.move(item, action.to);
    else this.end(item, action.type === 'drop');
  }

  /** Picked up with a key and then left: as Escape, or the row would hang in the air. */
  protected onBlur(event: FocusEvent, item: T): void {
    const drag = this.drag();
    if (drag?.id !== item.id || drag.pointer || this.moving) return;
    // Another window got the focus: then the handle is still the active element.
    if (document.activeElement !== event.currentTarget) this.end(item, false, false);
  }

  protected onPointerDown(event: PointerEvent, item: T): void {
    if (event.button !== 0 || this.drag()) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).focus();
    this.pickUp(item, true);
    // On the window: the row moves in the DOM while dragging, which ends pointer capture on the handle.
    const onMove = (moveEvent: PointerEvent) => {
      const middles = [...this.list().nativeElement.children].map((row) => {
        const rect = row.getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
      this.move(item, reorderIndexAt(moveEvent.clientY, middles, this.position(this.shown(), item.id) - 1));
    };
    const listeners = new AbortController();
    this.listeners = listeners;
    const { signal } = listeners;
    const stop = (commit: boolean) => () => {
      listeners.abort();
      this.end(item, commit);
    };
    window.addEventListener('pointermove', onMove, { signal });
    window.addEventListener('pointerup', stop(true), { signal });
    window.addEventListener('pointercancel', stop(false), { signal });
  }
}
