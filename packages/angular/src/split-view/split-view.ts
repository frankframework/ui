import { Component, computed, ElementRef, inject, input, linkedSignal, model, signal } from '@angular/core';
import {
  mergeClasses,
  splitKeyAction,
  splitSizeAt,
  splitView,
  type SplitOrientation,
  hasModifier,
} from '@frankframework/ui-styles/internal';

let nextId = 0;

/**
 * Two panes with a separator between them, as the WAI-ARIA window splitter: the separator is focusable and its
 * value is the first pane's size in percent. Arrow keys along the split resize, Home and End go to the limits,
 * Enter collapses the first pane and restores it; the separator can be dragged. Our own code in both frameworks,
 * on the shared model in @frankframework/ui-styles (ADR 0003).
 *
 * ```html
 * <ff-split-view label="Adapters">
 *   <app-adapter-list start />
 *   <app-adapter-details end />
 * </ff-split-view>
 * ```
 */
@Component({
  selector: 'ff-split-view',
  host: { '[class]': 'hostClasses()', '[style.--ff-split-size]': "size() + '%'" },
  template: `
    <div [id]="id + '-start'" [class]="styles().start()"><ng-content select="[start]" /></div>
    <div
      role="separator"
      tabindex="0"
      [attr.aria-label]="label()"
      [attr.aria-controls]="id + '-start'"
      [attr.aria-orientation]="orientation() === 'horizontal' ? 'vertical' : 'horizontal'"
      [attr.aria-valuenow]="valueNow()"
      [attr.aria-valuemin]="min()"
      [attr.aria-valuemax]="max()"
      [attr.data-dragging]="dragging() || null"
      [class]="styles().separator()"
      (keydown)="onKeydown($event)"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="dragging.set(false)"
      (pointercancel)="dragging.set(false)"
    ></div>
    <div [class]="styles().end()"><ng-content select="[end]" /></div>
  `,
})
export class FfSplitView {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  /** Name of the separator, after the first pane: "Sidebar", "Adapter list". */
  readonly label = input.required<string>();
  /** `horizontal` (default): side by side. `vertical`: stacked. */
  readonly orientation = input<SplitOrientation>('horizontal');
  /** Size of the first pane in percent. Two-way bindable: `[(size)]`. */
  readonly size = model(30);
  readonly min = input(10);
  readonly max = input(90);
  /** Percent per arrow key. */
  readonly step = input(5);

  protected readonly id = `ff-split-view-${nextId++}`;
  protected readonly styles = computed(() => splitView({ orientation: this.orientation() }));
  protected readonly valueNow = computed(() => Math.round(this.size()));
  protected readonly dragging = signal(false);
  /** The size Enter restores: the last one above the minimum. */
  private readonly restore = linkedSignal<number, number>({
    source: this.size,
    computation: (size, previous) => (size > this.min() ? size : (previous?.value ?? 30)),
  });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected onKeydown(event: KeyboardEvent): void {
    if (hasModifier(event)) return;
    const next = splitKeyAction(
      event.key,
      this.orientation(),
      this.size(),
      { min: this.min(), max: this.max(), step: this.step() },
      this.restore(),
    );
    if (next === undefined) return;
    event.preventDefault();
    this.size.set(next);
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    event.preventDefault();
    const separator = event.currentTarget as HTMLElement;
    separator.focus();
    separator.setPointerCapture(event.pointerId);
    this.dragging.set(true);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.dragging()) return;
    const rect = this.host.nativeElement.getBoundingClientRect();
    const limits = { min: this.min(), max: this.max() };
    this.size.set(
      this.orientation() === 'horizontal'
        ? splitSizeAt(event.clientX - rect.left, rect.width, limits)
        : splitSizeAt(event.clientY - rect.top, rect.height, limits),
    );
  }
}
