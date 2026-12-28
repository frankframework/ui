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
  Component,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { LucideCheck, LucideChevronRight } from '@lucide/angular';
import { mergeClasses, menu, submenuOffset } from '@frankframework/ui-styles/internal';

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
  host: { '[class]': 'hostClasses()' },
})
export class FfMenu extends CdkMenu implements AfterContentInit {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  protected readonly classes = menu().root();

  override ngAfterContentInit(): void {
    super.ngAfterContentInit();
    // The arrow keys skip disabled items, like React Aria and both selects. The CDK stops on them.
    this.keyManager.skipPredicate((item) => item.disabled);
  }
}

/**
 * Items under a heading. With a `selectionMode` the items show a check mark while they are on. The menu stays open while
 * switching several items (Enter closes it), and closes after choosing one of `single`.
 *
 * ```html
 * <div ff-menu-group label="Columns" selectionMode="multiple" [(selected)]="columns">
 *   <button ff-menu-item value="name">Name</button>
 * </div>
 * ```
 */
@Component({
  selector: '[ff-menu-group]',
  host: { role: 'group', '[attr.aria-labelledby]': 'labelId', '[attr.label]': 'null' },
  template: `
    <div [id]="labelId" [class]="labelClasses">{{ label() }}</div>
    <ng-content />
  `,
})
export class FfMenuGroup {
  private static nextId = 0;
  protected readonly labelId = `ff-menu-group-${FfMenuGroup.nextId++}`;
  protected readonly labelClasses = menu().groupLabel();

  /** A heading above the items. */
  readonly label = input.required<string>();
  /** The items are on or off: any number of them (`multiple`), or exactly one (`single`). Give each a `value`. */
  readonly selectionMode = input<'single' | 'multiple'>();
  /** The values of the items that are on. Two-way bindable: `[(selected)]`. */
  readonly selected = model<readonly string[]>([]);

  /** @internal An item was chosen. */
  choose(value: string): void {
    if (this.selectionMode() === 'single') this.selected.set([value]);
    else {
      this.selected.update((selected) =>
        selected.includes(value) ? selected.filter((other) => other !== value) : [...selected, value],
      );
    }
  }
}

/**
 * An item that opens another menu beside it: with the pointer, Enter or the right arrow key; the left arrow key closes
 * it. One level is enough for most menus.
 *
 * ```html
 * <button ff-menu-item ff-submenu [menu]="formats">Export as</button>
 * <ng-template #formats><div ff-menu><button ff-menu-item>CSV</button></div></ng-template>
 * ```
 */
@Directive({
  selector: 'button[ff-submenu]',
  hostDirectives: [{ directive: CdkMenuTrigger, inputs: ['cdkMenuTriggerFor: menu'] }],
})
export class FfSubmenu {
  constructor() {
    inject(CdkMenuTrigger).menuPosition = [
      { originX: 'end', originY: 'top', overlayX: 'start', overlayY: 'top', offsetY: submenuOffset },
      { originX: 'start', originY: 'top', overlayX: 'end', overlayY: 'top', offsetY: submenuOffset },
      { originX: 'end', originY: 'bottom', overlayX: 'start', overlayY: 'bottom', offsetY: -submenuOffset },
      { originX: 'start', originY: 'bottom', overlayX: 'end', overlayY: 'bottom', offsetY: -submenuOffset },
    ];
  }
}

/** One action in a menu. Spec: design-system/components/menu-item.md */
@Component({
  selector: 'button[ff-menu-item]',
  imports: [LucideCheck, LucideChevronRight],
  hostDirectives: [
    { directive: CdkMenuItem, inputs: ['cdkMenuItemDisabled: disabled'], outputs: ['cdkMenuItemTriggered: triggered'] },
  ],
  host: {
    '[class]': 'hostClasses()',
    type: 'button',
    '[attr.role]': 'role()',
    '[attr.aria-checked]': 'selectionMode() ? isSelected() : null',
    '[attr.data-focus-visible]': 'keyboardFocus() || null',
    // `disabled` goes to the CDK (aria-disabled, skipped by the arrow keys), not to the native button:
    // a natively disabled button cannot take focus, which would stop the arrow keys on it.
    '[attr.disabled]': 'null',
    '(keydown.enter)': 'enter = true',
  },
  template: `
    @if (selectionMode()) {
      <span aria-hidden="true" [class]="styles().check()">
        @if (isSelected()) {
          <svg lucideCheck></svg>
        }
      </span>
    }
    <ng-content />
    @if (shortcut()) {
      <kbd [class]="styles().shortcut()">{{ shortcut() }}</kbd>
    }
    @if (submenu) {
      <svg lucideChevronRight aria-hidden="true" [class]="styles().chevron()"></svg>
    }
  `,
})
export class FfMenuItem {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().item(), this.hostClass()));

  private readonly group = inject(FfMenuGroup, { optional: true });
  protected readonly submenu = inject(FfSubmenu, { optional: true, self: true });
  /** Keyboard focus, marked like React Aria does: opening the menu with a click also focuses the first item. */
  protected readonly keyboardFocus = signal(false);
  /** The click that follows comes from Enter, not from Space or the pointer. */
  protected enter = false;

  /** Red: for actions that delete or cannot be undone. */
  readonly destructive = input(false, { transform: booleanAttribute });
  /** The keys that do the same, like "Ctrl+S". Only shows them: the app handles the keys. */
  readonly shortcut = input<string>();
  /** What this item stands for in a group with a `selectionMode`. */
  readonly value = input('');

  protected readonly styles = computed(() => menu({ destructive: this.destructive() }));
  protected readonly selectionMode = computed(() => this.group?.selectionMode());
  protected readonly isSelected = computed(() => !!this.group?.selected().includes(this.value()));
  protected readonly role = computed(() => {
    const mode = this.selectionMode();
    if (!mode) return 'menuitem';
    return mode === 'multiple' ? 'menuitemcheckbox' : 'menuitemradio';
  });

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef);
    const focusMonitor = inject(FocusMonitor);
    focusMonitor.monitor(element).subscribe((origin) => this.keyboardFocus.set(origin === 'keyboard'));
    inject(DestroyRef).onDestroy(() => focusMonitor.stopMonitoring(element));

    // The CDK closes the menu on every click. Like React Aria: it stays open while switching several items.
    const item = inject(CdkMenuItem);
    const trigger = item.trigger.bind(item);
    item.trigger = (options) => {
      const keepOpen = this.selectionMode() === 'multiple' && !this.enter;
      this.enter = false;
      if (this.selectionMode() && !item.disabled) this.group?.choose(this.value());
      trigger(keepOpen ? { ...options, keepOpen } : options);
    };
  }
}

/** A line between groups of menu items. */
@Directive({
  selector: '[ff-menu-separator]',
  host: { role: 'separator', '[class]': 'hostClasses()' },
})
export class FfMenuSeparator {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  protected readonly classes = menu().separator();
}
