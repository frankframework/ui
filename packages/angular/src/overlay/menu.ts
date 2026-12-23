import {
  CdkContextMenuTrigger,
  CdkMenu,
  CdkMenuItem,
  CdkMenuTrigger,
  CDK_MENU,
  PARENT_OR_NEW_INLINE_MENU_STACK_PROVIDER,
} from '@angular/cdk/menu';
import { FocusMonitor } from '@angular/cdk/a11y';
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
import { menu } from '@frankframework/ui-styles/internal';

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

/**
 * Opens a menu with a right-click (or Shift+F10 or the menu key) on this element, where the pointer is. Make the
 * element focusable, so the keyboard can open it too. Behaviour from the CDK's context menu, like the dropdown menu.
 *
 * ```html
 * <div tabindex="0" ff-context-menu [menu]="actions">Orders</div>
 * <ng-template #actions>
 *   <div ff-menu aria-label="Actions for Orders"><button ff-menu-item (triggered)="rename()">Rename</button></div>
 * </ng-template>
 * ```
 */
@Directive({
  selector: '[ff-context-menu]',
  hostDirectives: [{ directive: CdkContextMenuTrigger, inputs: ['cdkContextMenuTriggerFor: menu'] }],
})
export class FfContextMenu {
  constructor() {
    const trigger = inject(CdkContextMenuTrigger);
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    trigger.closed.subscribe(() => {
      // Focus goes back to this element, as in React. The CDK settles focus after this event, so check a tick later.
      setTimeout(() => {
        const active = element.ownerDocument.activeElement;
        if (!active || active === element.ownerDocument.body) element.focus();
      });
    });
    // Top left corner at the pointer, as in React; above it when there is no room below.
    trigger.menuPosition = [
      { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'top' },
      { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' },
    ];
  }
}

/** The menu panel, inside the trigger's `<ng-template>`. */
@Directive({
  selector: '[ff-menu]',
  // A CDK menu (it extends CdkMenu), so it provides what a CDK menu does; providers are not inherited.
  providers: [
    { provide: CdkMenu, useExisting: FfMenu },
    { provide: CDK_MENU, useExisting: FfMenu },
    PARENT_OR_NEW_INLINE_MENU_STACK_PROVIDER('vertical'),
  ],
  host: { '[class]': 'classes' },
})
export class FfMenu extends CdkMenu implements AfterContentInit {
  protected readonly classes = menu().root();

  override ngAfterContentInit(): void {
    super.ngAfterContentInit();
    // The arrow keys skip disabled items, like React Aria and both selects. The CDK stops on them.
    this.keyManager.skipPredicate((item) => item.disabled);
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
