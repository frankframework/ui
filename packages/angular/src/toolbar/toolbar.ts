import { InputModalityDetector } from '@angular/cdk/a11y';
import { Directive, ElementRef, inject, input, computed } from '@angular/core';
import { mergeClasses, toolbar, tabbable, hasModifier } from '@frankframework/ui-styles/internal';

// The same list as the feed's: what Tab can reach.

/**
 * A row of buttons that is one stop for the Tab key. The arrow keys move between the buttons (left and right, or
 * up and down when vertical) and stop at the ends; Tab leaves the toolbar; coming back with the keyboard returns
 * to the button used last. The same as React Aria's toolbar, which the React version uses (ADR 0003). Not Angular
 * Aria's: it wraps around and makes the buttons one Tab stop in another way. No design yet: extrapolated (#35).
 *
 * ```html
 * <div ff-toolbar aria-label="Canvas">
 *   <button ff-icon-button label="Zoom in"><svg lucideZoomIn></svg></button>
 *   <div ff-toolbar-separator></div>
 *   <button ff-button variant="ghost">Fit</button>
 * </div>
 * ```
 */
@Directive({
  selector: '[ff-toolbar]',
  host: {
    role: 'toolbar',
    '[attr.aria-orientation]': 'orientation()',
    '[attr.data-orientation]': 'orientation()',
    '[class]': 'hostClasses()',
    '(keydown)': 'onKeydown($event)',
    '(focusin)': 'onFocusin($event)',
    '(focusout)': 'onFocusout($event)',
  },
})
export class FfToolbar {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly modality = inject(InputModalityDetector);
  /** The button that had focus when focus left the toolbar. */
  private lastFocused: HTMLElement | null = null;
  protected readonly classes = toolbar().root();

  private items(): HTMLElement[] {
    return [...this.element.querySelectorAll<HTMLElement>(tabbable)];
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (hasModifier(event)) return;
    const items = this.items();
    const index = items.indexOf(event.target as HTMLElement);
    if (index < 0) return;
    const horizontal = this.orientation() === 'horizontal';
    let next: HTMLElement | undefined;
    if (event.key === (horizontal ? 'ArrowRight' : 'ArrowDown')) next = items[index + 1];
    else if (event.key === (horizontal ? 'ArrowLeft' : 'ArrowUp')) next = items[index - 1];
    else if (event.key === 'Tab') {
      // Leave the whole toolbar: from the first or last button the browser's Tab goes out of it.
      this.lastFocused = items[index]!;
      (event.shiftKey ? items[0] : items[items.length - 1]).focus();
      return;
    } else return;
    next?.focus();
    event.preventDefault();
    event.stopPropagation();
  }

  protected onFocusout(event: FocusEvent): void {
    if (!this.element.contains(event.relatedTarget as Node | null) && !this.lastFocused) {
      this.lastFocused = event.target as HTMLElement;
    }
  }

  protected onFocusin(event: FocusEvent): void {
    if (!this.lastFocused || this.element.contains(event.relatedTarget as Node | null)) return;
    const last = this.lastFocused;
    this.lastFocused = null;
    if (this.modality.mostRecentModality === 'keyboard' && this.element.contains(last)) last.focus();
  }
}

/** A line between groups of buttons in a toolbar. */
@Directive({
  selector: '[ff-toolbar-separator]',
  host: { role: 'separator', '[attr.aria-orientation]': 'across()', '[class]': 'hostClasses()' },
})
export class FfToolbarSeparator {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  private readonly toolbar = inject(FfToolbar, { optional: true });
  /** Across the toolbar: a vertical line in a horizontal toolbar. */
  protected readonly across = () => (this.toolbar?.orientation() === 'vertical' ? 'horizontal' : 'vertical');
  protected readonly classes = toolbar().separator();
}
