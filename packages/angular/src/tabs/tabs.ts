import {
  booleanAttribute,
  ChangeDetectorRef,
  computed,
  contentChildren,
  Directive,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
} from '@angular/core';
import { mergeClasses, domId, tabs, hasModifier } from '@frankframework/ui-styles/internal';

let nextId = 0;

/**
 * Views of the same thing, one at a time. No design yet: styles are extrapolated (#35).
 *
 * The arrow keys move between tabs and select them, skipping disabled tabs; Home and End go to the
 * first and last; Tab goes to the panel. The same as React Aria's tabs. Not Angular Aria: its tabs
 * always focus disabled tabs, which cannot be switched off (ADR 0003).
 *
 * ```html
 * <div ff-tabs [(selected)]="environment">
 *   <div ff-tab-list aria-label="Environment">
 *     <button ff-tab value="test">Test</button>
 *     <button ff-tab value="production">Production</button>
 *   </div>
 *   <div ff-tab-panel value="test">…</div>
 *   <div ff-tab-panel value="production">…</div>
 * </div>
 * ```
 */
@Directive({
  selector: '[ff-tabs]',
  host: { '[class]': 'hostClasses()' },
})
export class FfTabs {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  /** Value of the selected tab. Default: the first tab that is not disabled. */
  readonly selected = model<string>();

  private readonly id = `ff-tabs-${nextId++}`;
  private readonly tabs = contentChildren<FfTab>(
    forwardRef(() => FfTab),
    { descendants: true },
  );
  /** The selected tab's value, also before anything is selected. */
  readonly current = computed(
    () =>
      this.selected() ??
      this.tabs()
        .find((tab) => !tab.disabled())
        ?.value(),
  );

  private readonly changeDetector = inject(ChangeDetectorRef);

  // Encoded: a list of ids is split at spaces, and a value can have one.
  tabId(value: string): string {
    return `${this.id}-tab-${domId(value)}`;
  }

  panelId(value: string): string {
    return `${this.id}-panel-${domId(value)}`;
  }

  /** Moves to the next enabled tab (wrapping), the previous one, or the first or last one, and selects it. */
  move(from: FfTab, to: 'next' | 'previous' | 'first' | 'last'): void {
    const enabled = this.tabs().filter((tab) => !tab.disabled());
    if (enabled.length === 0) return;
    const index = enabled.indexOf(from);
    const target =
      to === 'first'
        ? enabled[0]
        : to === 'last'
          ? enabled[enabled.length - 1]
          : enabled[(index + (to === 'next' ? 1 : -1) + enabled.length) % enabled.length];
    target.focus();
    this.selected.set(target.value());
    // Show the new panel now, as React does after a key press: a quick Tab must land on it.
    this.changeDetector.detectChanges();
  }

  protected readonly classes = tabs().root();
}

/** The row of tabs. Needs a name (`aria-label`). */
@Directive({
  selector: '[ff-tab-list]',
  host: { role: 'tablist', '[class]': 'hostClasses()' },
})
export class FfTabList {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  protected readonly classes = tabs().list();
}

const keys: Record<string, 'next' | 'previous' | 'first' | 'last'> = {
  ArrowRight: 'next',
  ArrowLeft: 'previous',
  Home: 'first',
  End: 'last',
};

/** One tab; `value` links it to the panel with the same value. */
@Directive({
  selector: '[ff-tab]',
  host: {
    role: 'tab',
    // In a form a button submits, unless it says otherwise.
    type: 'button',
    '[id]': 'tabs.tabId(value())',
    '[class]': 'hostClasses()',
    '[attr.aria-selected]': 'selected()',
    '[attr.aria-controls]': 'selected() ? tabs.panelId(value()) : null',
    '[attr.aria-disabled]': 'disabled() || null',
    // Only the selected tab is in the tab order; the arrow keys reach the others.
    '[attr.tabindex]': 'selected() ? 0 : -1',
    // A natively disabled button could not take focus or be skipped consistently: aria-disabled instead.
    '[attr.disabled]': 'null',
    '(click)': 'select()',
    '(keydown)': 'onKeydown($event)',
  },
})
export class FfTab {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

  readonly value = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly tabs = inject(FfTabs);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly selected = computed(() => this.tabs.current() === this.value());
  protected readonly classes = computed(() => tabs({ selected: this.selected() }).tab());

  focus(): void {
    this.element.focus();
  }

  protected select(): void {
    if (!this.disabled()) this.tabs.selected.set(this.value());
  }

  protected onKeydown(event: KeyboardEvent): void {
    const to = keys[event.key];
    if (!to || hasModifier(event)) return;
    event.preventDefault();
    this.tabs.move(this, to);
  }
}

/** The content of the tab with the same `value`; hidden while another tab is selected. */
@Directive({
  selector: '[ff-tab-panel]',
  host: {
    role: 'tabpanel',
    tabindex: '0',
    '[id]': 'tabs.panelId(value())',
    '[attr.aria-labelledby]': 'tabs.tabId(value())',
    '[hidden]': 'tabs.current() !== value()',
    '[class]': 'hostClasses()',
  },
})
export class FfTabPanel {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  readonly value = input.required<string>();

  protected readonly tabs = inject(FfTabs);
  protected readonly classes = tabs().panel();
}
