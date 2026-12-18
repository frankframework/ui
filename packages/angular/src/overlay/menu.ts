import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { FocusMonitor, type FocusKeyManager } from '@angular/cdk/a11y';
import {
  type AfterContentInit,
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { menu } from '@frankframework/ui-styles';

/**
 * Opens a dropdown menu. Behaviour from the Angular CDK menu: arrow keys, typeahead, Escape and focus return.
 * Spec: design-system/components/dropdown-menu.md
 *
 * ```html
 * <button ff-button variant="secondary" ff-menu-trigger [menu]="actions">Actions</button>
 * <ng-template #actions>
 *   <div ff-menu>
 *     <button ff-menu-item (triggered)="download()"><svg lucideDownload></svg> Download configuration</button>
 *     <div ff-menu-separator></div>
 *     <button ff-menu-item destructive (triggered)="delete()">Delete version</button>
 *   </div>
 * </ng-template>
 * ```
 */
@Directive({
  selector: '[ff-menu-trigger]',
  hostDirectives: [{ directive: CdkMenuTrigger, inputs: ['cdkMenuTriggerFor: menu'] }],
})
export class FfMenuTrigger {
  constructor() {
    const trigger = inject(CdkMenuTrigger);
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // Choosing an item closes the menu; focus returns to the trigger, like React Aria, unless it moved
    // elsewhere (a click outside).
    trigger.closed.subscribe(() => {
      const active = element.ownerDocument.activeElement;
      if (!active || active === element.ownerDocument.body) element.focus();
    });
    // Below the trigger, aligned left, 4px apart; above when there is no room.
    trigger.menuPosition = [
      { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
      { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
    ];
  }
}

/** The menu panel, inside the trigger's `<ng-template>`. */
@Directive({
  selector: '[ff-menu]',
  hostDirectives: [CdkMenu],
  host: { '[class]': 'classes' },
})
export class FfMenu implements AfterContentInit {
  protected readonly classes = menu().root();
  private readonly cdkMenu = inject(CdkMenu);

  ngAfterContentInit(): void {
    // The arrow keys skip disabled items, like React Aria and both selects. The CDK stops on them and has
    // no option for it, so this sets its (protected) key manager; the keyboard parity test guards it.
    const { keyManager } = this.cdkMenu as unknown as { keyManager?: FocusKeyManager<CdkMenuItem> };
    keyManager?.skipPredicate((item) => item.disabled);
  }
}

/** One action in a menu. Spec: design-system/components/menu-item.md */
@Directive({
  selector: 'button[ff-menu-item]',
  hostDirectives: [
    { directive: CdkMenuItem, inputs: ['cdkMenuItemDisabled: disabled'], outputs: ['cdkMenuItemTriggered: triggered'] },
  ],
  host: {
    '[class]': 'classes()',
    type: 'button',
    '[attr.data-focus-visible]': 'keyboardFocus() || null',
    // `disabled` goes to the CDK (aria-disabled, skipped by the arrow keys), not to the native button:
    // a natively disabled button cannot take focus, which would stop the arrow keys on it.
    '[attr.disabled]': 'null',
  },
})
export class FfMenuItem {
  /** Keyboard focus, marked like React Aria does: opening the menu with a click also focuses the first item. */
  protected readonly keyboardFocus = signal(false);

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef);
    const focusMonitor = inject(FocusMonitor);
    focusMonitor.monitor(element).subscribe((origin) => this.keyboardFocus.set(origin === 'keyboard'));
    inject(DestroyRef).onDestroy(() => focusMonitor.stopMonitoring(element));
  }

  /** Red: for actions that delete or cannot be undone. */
  readonly destructive = input(false, { transform: booleanAttribute });
  protected readonly classes = computed(() => menu({ destructive: this.destructive() }).item());
}

/** A line between groups of menu items. */
@Directive({
  selector: '[ff-menu-separator]',
  host: { role: 'separator', '[class]': 'classes' },
})
export class FfMenuSeparator {
  protected readonly classes = menu().separator();
}
