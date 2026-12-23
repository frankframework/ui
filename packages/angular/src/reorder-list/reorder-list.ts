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
} from '@angular/core';
import { LucideGripVertical } from '@lucide/angular';
import {
  announce,
  moveItem,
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
 * <ng-template ff-reorder-item let-item>{{ item.label }} <ff-tag>{{ item.kind }}</ff-tag></ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[ff-reorder-item]' })
export class FfReorderItem {
  readonly template = inject<TemplateRef<{ $implicit: ReorderItem }>>(TemplateRef);
}

let nextId = 0;

/**
 * A list to put in order. Drag a row by its handle; or with the keyboard: Space or Enter on the handle picks the
 * row up, Up and Down (Home, End) move it, Space or Enter drops it and Escape or Tab puts it back. Every step is
 * announced. Our own code in both frameworks, on the shared model in @frankframework/ui-styles (ADR 0003).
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
export class FfReorderList {
  readonly ariaLabel = input.required<string>({ alias: 'aria-label' });
  readonly items = input.required<readonly ReorderItem[]>();
  /** The new order, after a drop. The app updates `items`. */
  readonly reorder = output<ReorderItem[]>();

  protected readonly id = `ff-reorder-list-${nextId++}`;
  protected readonly styles = reorderList();
  protected readonly messages = inject(FF_MESSAGES);
  protected readonly itemTemplate = contentChild(FfReorderItem);
  private readonly list = viewChild.required<ElementRef<HTMLUListElement>>('list');
  private readonly changeDetector = inject(ChangeDetectorRef);

  protected readonly drag = signal<{ id: string; original: readonly ReorderItem[]; pointer: boolean } | null>(null);
  /**
   * The order while dragging, and after a drop until the app passes the new `items` in: showing the old order in
   * between would move the row twice and lose focus.
   */
  private readonly preview = linkedSignal<readonly ReorderItem[], readonly ReorderItem[] | null>({
    source: this.items,
    computation: () => null,
  });
  protected readonly shown = computed(() => this.preview() ?? this.items());

  /** The listeners of a pointer drag, removed when it ends or when the list goes away during it. */
  private listeners?: AbortController;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.listeners?.abort());
  }

  private position(order: readonly ReorderItem[], id: string): number {
    return order.findIndex((item) => item.id === id) + 1;
  }

  private focusHandle(id: string): void {
    // Render first: the row moved in the DOM, which can take focus from its handle.
    this.changeDetector.detectChanges();
    this.list()
      .nativeElement.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"] button`)
      ?.focus();
  }

  private pickUp(item: ReorderItem, pointer: boolean): void {
    const shown = this.shown();
    this.drag.set({ id: item.id, original: shown, pointer });
    this.preview.set(shown);
    announce(this.messages().reorderPickedUp(item.label, this.position(shown, item.id), shown.length), 'assertive');
    this.changeDetector.detectChanges();
  }

  private move(item: ReorderItem, to: number): void {
    const shown = this.shown();
    const from = this.position(shown, item.id) - 1;
    if (to === from) return;
    const next = moveItem(shown, from, to);
    this.preview.set(next);
    announce(this.messages().reorderMoved(item.label, to + 1, next.length), 'assertive');
    this.focusHandle(item.id);
  }

  private end(item: ReorderItem, commit: boolean): void {
    const drag = this.drag();
    if (!drag) return;
    const order = commit ? this.shown() : drag.original;
    this.drag.set(null);
    this.preview.set(commit ? order : null);
    const at = this.position(order, item.id);
    const { reorderDropped, reorderCancelled } = this.messages();
    announce((commit ? reorderDropped : reorderCancelled)(item.label, at, order.length), 'assertive');
    if (commit && order.some((other, index) => other.id !== this.items()[index]?.id)) this.reorder.emit([...order]);
    this.focusHandle(item.id);
  }

  protected onKeydown(event: KeyboardEvent, item: ReorderItem): void {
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

  protected onPointerDown(event: PointerEvent, item: ReorderItem): void {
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
