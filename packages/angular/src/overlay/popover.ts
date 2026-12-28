import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Overlay, type OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  type OnDestroy,
  effect,
  model,
  untracked,
  signal,
  type TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { popover, tooltip, tooltipHideDelay } from '@frankframework/ui-styles/internal';
import { FF_TOOLTIP_PLACEMENT, type TooltipPlacement } from './tooltip-placement';
import { onOverlayEscape } from './overlay-escape';

export type { TooltipPlacement };

let nextId = 0;

/** The panel FfPopoverTrigger opens. Internal. */
@Component({
  selector: 'ff-popover-panel',
  imports: [CdkTrapFocus, NgTemplateOutlet],
  template: `
    <div role="dialog" tabindex="-1" cdkTrapFocus [attr.aria-label]="label()" [class]="classes()">
      <ng-container [ngTemplateOutlet]="content()" />
    </div>
  `,
})
export class FfPopoverPanel {
  readonly content = input.required<TemplateRef<unknown>>();
  readonly label = input.required<string>();
  readonly panelClass = input('');
  protected readonly classes = computed(() => popover({ class: this.panelClass() }));
}

/**
 * Opens a floating panel next to the element, for extra details or a small form. Escape or a click outside
 * closes it, and focus returns to the trigger. No design yet: styles are extrapolated.
 *
 * ```html
 * <button ff-button variant="secondary" ff-popover-trigger [popover]="details" popoverLabel="Deployment details">
 *   Details
 * </button>
 * <ng-template #details>…</ng-template>
 * ```
 */
// A directive, not a component: it sits on a button that is already one (ff-button).
@Directive({
  selector: '[ff-popover-trigger]',
  host: {
    'aria-haspopup': 'dialog',
    '[attr.aria-expanded]': 'popoverOpen()',
    '(click)': 'toggle()',
  },
})
export class FfPopoverTrigger implements OnDestroy {
  readonly popover = input.required<TemplateRef<unknown>>();
  /** Accessible name of the panel. */
  readonly popoverLabel = input.required<string>();
  /** Classes of the app for the panel, which win from its own. */
  readonly popoverClass = input('');
  /** Two-way bindable: `[(popoverOpen)]`, to open it from elsewhere, or to close it from a button inside. */
  readonly popoverOpen = model(false);

  private readonly overlay = inject(Overlay);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly viewContainer = inject(ViewContainerRef);
  private overlayRef: OverlayRef | null = null;

  constructor() {
    effect(() => {
      const open = this.popoverOpen();
      untracked(() => {
        if (open && !this.overlayRef) this.open();
        if (!open && this.overlayRef) this.close();
      });
    });
  }

  protected toggle(): void {
    if (this.overlayRef) this.close();
    else this.open();
  }

  private open(): void {
    const ref = this.overlay.create({
      hasBackdrop: true,
      // Invisible: it only catches the click outside.
      backdropClass: 'bg-transparent',
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(this.element)
        .withPositions([
          { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
          { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
        ]),
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });
    const panel = ref.attach(new ComponentPortal(FfPopoverPanel, this.viewContainer));
    panel.setInput('content', this.popover());
    panel.setInput('label', this.popoverLabel());
    panel.setInput('panelClass', this.popoverClass());
    ref.backdropClick().subscribe(() => this.close());
    onOverlayEscape(ref, () => this.close());
    this.overlayRef = ref;
    this.popoverOpen.set(true);
    // The panel itself gets focus, like React Aria; Tab then goes to the first control.
    const element = panel.location.nativeElement as HTMLElement;
    queueMicrotask(() => element.querySelector<HTMLElement>('[role=dialog]')?.focus());
  }

  private close(): void {
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.popoverOpen.set(false);
    this.element.nativeElement.focus();
  }

  ngOnDestroy(): void {
    this.overlayRef?.dispose();
  }
}

/** The bubble FfTooltip shows. Internal. */
@Component({
  selector: 'ff-tooltip-panel',
  host: { role: 'tooltip', '[id]': 'id()', '[class]': 'classes' },
  template: '{{ text() }}',
})
export class FfTooltipPanel {
  readonly id = input.required<string>();
  readonly text = input.required<string>();
  protected readonly classes = tooltip();
}

/**
 * A short hint on hover (after half a second) or keyboard focus. It stays while the pointer is on it, and Escape
 * closes it. It describes the element
 * (aria-describedby); it never replaces its name. No design yet: styles are extrapolated.
 *
 * ```html
 * <button ff-icon-button label="Settings" ff-tooltip="Settings"><svg lucideSettings></svg></button>
 * ```
 */
@Directive({
  selector: '[ff-tooltip]',
  host: {
    '[attr.aria-describedby]': 'shown() && describes() ? id : null',
    '(mouseenter)': 'hoverStart()',
    '(mouseleave)': 'hideSoon()',
    '(focusin)': 'focusIn()',
    '(focusout)': 'hide()',
  },
})
export class FfTooltip implements OnDestroy {
  /** The hint. Keep it to a few words; it is not read on touch screens. */
  readonly text = input.required<string>({ alias: 'ff-tooltip' });
  /** Default: `top`, or what the host component sets (`right` in the app rail). */
  readonly placement = input<TooltipPlacement>(inject(FF_TOOLTIP_PLACEMENT, { optional: true }) ?? 'top');

  private readonly overlay = inject(Overlay);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly id = `ff-tooltip-${nextId++}`;
  private overlayRef: OverlayRef | null = null;
  /** A signal: it shows and hides on timers. */
  protected readonly shown = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** The listeners while it shows. */
  private listeners?: AbortController;

  protected hoverStart(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.show(), 500);
  }

  /** Only for keyboard focus, like React Aria: a click does not show it. */
  protected focusIn(): void {
    if (this.element.nativeElement.matches(':focus-visible')) this.show();
  }

  /** A moment later: time to move the pointer onto the tooltip, to read it when magnified or to select its text. */
  protected hideSoon(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.hide(), tooltipHideDelay);
  }

  protected hide(): void {
    clearTimeout(this.timer);
    this.listeners?.abort();
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.shown.set(false);
  }

  /** Not when it repeats the element's name (an icon button's label): screen readers would say it twice. */
  protected describes(): boolean {
    return this.element.nativeElement.getAttribute('aria-label') !== this.text();
  }

  private show(): void {
    // No text, no tooltip: a component can then put the directive on every item and fill in only some.
    if (this.overlayRef || !this.text()) return;
    const above = { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -6 } as const;
    const below = { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top', offsetY: 6 } as const;
    const right = { originX: 'end', originY: 'center', overlayX: 'start', overlayY: 'center', offsetX: 6 } as const;
    const left = { originX: 'start', originY: 'center', overlayX: 'end', overlayY: 'center', offsetX: -6 } as const;
    const positions = { top: [above, below], bottom: [below, above], right: [right, left] }[this.placement()];
    const ref = this.overlay.create({
      positionStrategy: this.overlay.position().flexibleConnectedTo(this.element).withPositions(positions),
      // Follows the element when the page scrolls (focusing it can scroll it into view), like React Aria.
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });
    const panel = ref.attach(new ComponentPortal(FfTooltipPanel));
    panel.setInput('id', this.id);
    panel.setInput('text', this.text());
    this.overlayRef = ref;
    this.shown.set(true);
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    const bubble = panel.location.nativeElement as HTMLElement;
    bubble.addEventListener('mouseenter', () => clearTimeout(this.timer), { signal });
    bubble.addEventListener('mouseleave', () => this.hideSoon(), { signal });
    // Wherever the focus is: a tooltip that opened by hovering closes with Escape too.
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && this.hide();
    bubble.ownerDocument.addEventListener('keydown', onKeyDown, { signal, capture: true });
  }

  ngOnDestroy(): void {
    this.hide();
  }
}
