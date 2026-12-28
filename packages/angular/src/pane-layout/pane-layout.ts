import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  OnInit,
  signal,
  viewChild,
  numberAttribute,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  LucidePanelLeftClose,
  LucidePanelLeftOpen,
  LucidePanelRightClose,
  LucidePanelRightOpen,
} from '@lucide/angular';
import {
  mergeClasses,
  browserStorage,
  iconButton,
  pane,
  paneDefaults,
  paneDistance,
  paneDragAt,
  paneDragThreshold,
  paneHeader,
  paneKeyAction,
  paneLayout,
  paneStorageKey,
  writePaneMemory,
  type PaneChange,
  type PaneCollapsed,
  type PaneSide,
  readPaneText,
  parsePaneMemory,
  hasModifier,
} from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

let nextId = 0;

/**
 * A page with resizable content panes on the left and/or right and the main area in between, like an editor
 * with a tree on the left and properties on the right. Not the navigation: that is the app layout's sidebar.
 * No design yet (extrapolated, open for WUIDS in https://github.com/frankframework/ui/issues/35#issuecomment-7947240759): width 300 (200 to 500, 16 per arrow key), snaps
 * closed below half the minimum, 40px strip and header, icons `panel-right-*` not in the Penpot icon list.
 *
 * A pane is resized by dragging or with the arrow keys on its separator. Dragged far enough, it snaps closed to a
 * strip along the edge; click the strip or drag it out to open it again. Our own code in both frameworks, on the
 * shared model in @frankframework/ui-styles (ADR 0003).
 *
 * ```html
 * <ff-pane-layout storageKey="studio" class="h-full">
 *   <ff-pane side="start" label="Adapters">
 *     <ff-pane-header title="Adapters" />
 *     <app-adapter-tree />
 *   </ff-pane>
 *   <ff-pane-main><app-canvas /></ff-pane-main>
 *   <ff-pane side="end" label="Properties">
 *     <ff-pane-header title="Properties" />
 *     <app-property-form />
 *   </ff-pane>
 * </ff-pane-layout>
 * ```
 */
@Component({
  selector: 'ff-pane-layout',
  host: { '[class]': 'hostClasses()' },
  template: '<ng-content />',
})
export class FfPaneLayout {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles.root(), this.hostClass()));

  /** Remembers each pane's width and whether it is open, in localStorage under this name ("studio"). */
  readonly storageKey = input<string>();

  /** The panes, by side, for an `ff-pane-toggle` elsewhere on the page. Internal. */
  readonly panes = signal<Partial<Record<PaneSide, FfPane>>>({});

  protected readonly styles = paneLayout();
}

/** The main area between the panes; it takes the width they leave. */
@Component({
  selector: 'ff-pane-main',
  host: { '[class]': 'hostClasses()' },
  template: '<ng-content />',
})
export class FfPaneMain {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles.main(), this.hostClass()));

  protected readonly styles = paneLayout();
}

/** A drag in progress: from the separator, or from the strip (a click until the pointer moves). */
type Drag = { from: 'separator'; startSize: number } | { from: 'strip'; startX: number; moved: boolean };

/** A content pane of an `ff-pane-layout`. Put an `ff-pane-header` first for its title and collapse button. */
@Component({
  selector: 'ff-pane',
  imports: [NgTemplateOutlet, LucidePanelLeftOpen, LucidePanelRightOpen],
  host: {
    '[class]': 'hostClasses()',
    '[attr.data-side]': 'side()',
    '[attr.data-open]': 'open()',
    '[style.--ff-pane-size]': "size() + 'px'",
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'endDrag()',
    '(pointercancel)': 'endDrag()',
  },
  // In the order they show, from the page's edge inwards, so Tab follows what you see.
  template: `
    <ng-template #strip>
      @if (showStrip()) {
        <button
          #stripButton
          type="button"
          [attr.aria-label]="messages().showPane(label())"
          aria-expanded="false"
          [attr.aria-controls]="panelId"
          [attr.data-dragging]="dragging() === 'strip' || null"
          [class]="styles().strip()"
          (pointerdown)="startStripDrag($event)"
          (click)="$event.detail === 0 && setOpen(true)"
        >
          <span [class]="styles().stripIcon()">
            @if (side() === 'start') {
              <svg lucidePanelLeftOpen aria-hidden="true"></svg>
            } @else {
              <svg lucidePanelRightOpen aria-hidden="true"></svg>
            }
          </span>
          <span [class]="styles().stripLabel()">{{ label() }}</span>
        </button>
      }
    </ng-template>
    <ng-template #separator>
      @if (showSeparator()) {
        <div
          #separatorElement
          role="separator"
          tabindex="0"
          [attr.aria-label]="label()"
          [attr.aria-controls]="panelId"
          aria-orientation="vertical"
          [attr.aria-valuenow]="size()"
          [attr.aria-valuemin]="min()"
          [attr.aria-valuemax]="max()"
          [attr.data-dragging]="dragging() !== undefined || null"
          [class]="styles().separator()"
          (keydown)="onSeparatorKeydown($event)"
          (pointerdown)="startSeparatorDrag($event)"
        ></div>
      }
    </ng-template>
    @if (side() === 'start') {
      <ng-container [ngTemplateOutlet]="strip" />
    } @else {
      <ng-container [ngTemplateOutlet]="separator" />
    }
    <section [id]="panelId" [attr.aria-label]="label()" [class]="styles().panel()"><ng-content /></section>
    @if (side() === 'start') {
      <ng-container [ngTemplateOutlet]="separator" />
    } @else {
      <ng-container [ngTemplateOutlet]="strip" />
    }
  `,
})
export class FfPane implements OnInit {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  /** `start`: left. `end`: right. */
  readonly side = input.required<PaneSide>();
  /** Name of the pane: its landmark, its separator and its strip ("Adapters"). */
  readonly label = input.required<string>();
  /** Width in px. Two-way bindable: `[(size)]`. With a `storageKey` on the layout, a remembered width wins. */
  readonly size = model<number>(paneDefaults.size);
  /** Whether the pane is open. Two-way bindable: `[(open)]`. With a `storageKey`, the remembered state wins. */
  readonly open = model(true);
  /** Smallest width while open, in px. Dragged below half of it, the pane closes. */
  readonly min = input<number>(paneDefaults.min);
  readonly max = input<number>(paneDefaults.max);
  /** Px per arrow key. */
  readonly step = input<number>(paneDefaults.step);
  /** What a closed pane leaves: `strip` (default), a strip to open it again; `hidden`, nothing. */
  readonly collapsed = input<PaneCollapsed>('strip');

  readonly panelId = `ff-pane-${nextId++}`;
  /** The header's collapse button, which gets focus when the pane opens. Internal. */
  collapseButton?: HTMLElement;

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly styles = computed(() => pane({ side: this.side(), open: this.open() }));
  protected readonly dragging = signal<Drag['from'] | undefined>(undefined);
  protected readonly showStrip = computed(() => this.collapsed() === 'strip' && !this.open());
  protected readonly showSeparator = computed(() => this.open() || this.dragging() === 'separator');

  private readonly layout = inject(FfPaneLayout, { optional: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly strip = viewChild<ElementRef<HTMLButtonElement>>('stripButton');
  private readonly separator = viewChild<ElementRef<HTMLElement>>('separatorElement');
  private readonly storageKey = computed(() => {
    const key = this.layout?.storageKey();
    return key === undefined ? undefined : paneStorageKey(key, this.side());
  });
  private drag?: Drag;
  /** The user has resized, opened or closed it. */
  private readonly changed = signal(false);

  constructor() {
    effect(() => {
      const key = this.storageKey();
      // Only what the user changed: the app's own defaults stay free to change.
      if (key && this.changed()) writePaneMemory(browserStorage(), key, { size: this.size(), open: this.open() });
    });
    // Register with the layout for ff-pane-toggle, by side.
    effect((onCleanup) => {
      const side = this.side();
      this.layout?.panes.update((panes) => ({ ...panes, [side]: this }));
      onCleanup(() => this.layout?.panes.update((panes) => ({ ...panes, [side]: undefined })));
    });
  }

  ngOnInit(): void {
    // Not in the constructor: inputs are set by now, and there are no browser globals at construction time.
    const key = this.storageKey();
    const limits = { min: this.min(), max: this.max() };
    const memory = key ? parsePaneMemory(readPaneText(browserStorage(), key), limits) : undefined;
    if (memory) {
      this.size.set(memory.size);
      this.open.set(memory.open);
    }
  }

  /** Opens or closes the pane. Focus follows when it was inside: to the strip, or to the collapse button. */
  setOpen(next: boolean): void {
    if (next === this.open()) return;
    const focusInside = this.host.nativeElement.contains(document.activeElement);
    this.changed.set(true);
    this.open.set(next);
    if (!focusInside) return;
    afterNextRender(
      () => {
        if (next) (this.collapseButton ?? this.separator()?.nativeElement)?.focus();
        else this.strip()?.nativeElement.focus();
      },
      { injector: this.injector },
    );
  }

  protected onSeparatorKeydown(event: KeyboardEvent): void {
    if (hasModifier(event)) return;
    const change = paneKeyAction(event.key, this.side(), this.size(), {
      min: this.min(),
      max: this.max(),
      step: this.step(),
    });
    if (!change) return;
    event.preventDefault();
    this.apply(change);
  }

  protected startSeparatorDrag(event: PointerEvent): void {
    if (!this.startDrag(event, { from: 'separator', startSize: this.size() })) return;
    this.separator()?.nativeElement.focus();
    this.dragging.set('separator');
  }

  protected startStripDrag(event: PointerEvent): void {
    this.startDrag(event, { from: 'strip', startX: event.clientX, moved: false });
  }

  protected onPointerMove(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag) return;
    if (drag.from === 'strip' && !drag.moved) {
      if (Math.abs(event.clientX - drag.startX) < paneDragThreshold) return;
      drag.moved = true;
      this.dragging.set('strip');
    }
    const rect = this.host.nativeElement.getBoundingClientRect();
    const change = paneDragAt(paneDistance(this.side(), event.clientX, rect), { min: this.min(), max: this.max() });
    this.apply(change);
    // Snapped closed while dragging: it opens again at the width it had, not at the minimum.
    if (!change.open && drag.from === 'separator') this.size.set(drag.startSize);
  }

  protected endDrag(): void {
    const drag = this.drag;
    this.drag = undefined;
    this.dragging.set(undefined);
    // A press on the strip without moving is a click.
    if (drag?.from === 'strip' && !drag.moved) this.setOpen(true);
  }

  // The host captures the pointer: the separator or strip under it may go away mid-drag (snap closed, open).
  private startDrag(event: PointerEvent, drag: Drag): boolean {
    if (event.button !== 0) return false;
    event.preventDefault();
    this.host.nativeElement.setPointerCapture(event.pointerId);
    this.drag = drag;
    return true;
  }

  private apply(change: PaneChange): void {
    this.changed.set(true);
    if (change.open) this.size.set(change.size);
    this.setOpen(change.open);
  }
}

/**
 * The top of a pane: its title, and the collapse button at the page's edge. That is where the strip's open
 * button shows when the pane is closed, so the control stays in one place. Buttons with `pane-action` go at the
 * other end.
 */
@Component({
  selector: 'ff-pane-header',
  imports: [LucidePanelLeftClose, LucidePanelRightClose],
  host: { '[class]': 'hostClasses()' },
  template: `
    <button
      #collapse
      type="button"
      [attr.aria-label]="messages().hidePane(pane.label())"
      aria-expanded="true"
      [attr.aria-controls]="pane.panelId"
      [class]="buttonClasses"
      (click)="pane.setOpen(false)"
    >
      @if (pane.side() === 'start') {
        <svg lucidePanelLeftClose aria-hidden="true"></svg>
      } @else {
        <svg lucidePanelRightClose aria-hidden="true"></svg>
      }
    </button>
    <h2 [attr.aria-level]="level()" [class]="styles().title()">{{ title() }}</h2>
    <div [class]="styles().actions()"><ng-content select="[pane-action]" /></div>
  `,
})
export class FfPaneHeader {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  /** The pane's title. */
  readonly title = input.required<string>();

  /** Heading level of the title (2 … 6). Pick the one that fits the page's outline. Default: 2. */
  readonly level = input(undefined, { transform: numberAttribute });
  protected readonly messages = inject(FF_MESSAGES);
  protected readonly pane = inject(FfPane);
  protected readonly styles = computed(() => paneHeader({ side: this.pane.side() }));
  protected readonly buttonClasses = iconButton({ variant: 'ghost', size: 'md' });
  private readonly collapse = viewChild.required<ElementRef<HTMLButtonElement>>('collapse');

  constructor() {
    afterNextRender(() => (this.pane.collapseButton = this.collapse().nativeElement));
  }
}

/**
 * Shows and hides a pane of the `ff-pane-layout` around it, from elsewhere on the page (a toolbar). Needed for a
 * pane with `collapsed="hidden"`, which leaves no strip. Without a pane on that side it renders nothing.
 *
 * ```html
 * <ff-pane-toggle side="end" />
 * ```
 */
@Component({
  selector: 'ff-pane-toggle',
  imports: [LucidePanelLeftClose, LucidePanelLeftOpen, LucidePanelRightClose, LucidePanelRightOpen],
  host: { class: 'contents' },
  template: `
    @if (target(); as pane) {
      <button
        type="button"
        [attr.aria-label]="pane.open() ? messages().hidePane(pane.label()) : messages().showPane(pane.label())"
        [attr.aria-expanded]="pane.open()"
        [attr.aria-controls]="pane.panelId"
        [class]="classes"
        (click)="pane.setOpen(!pane.open())"
      >
        @if (side() === 'start') {
          @if (pane.open()) {
            <svg lucidePanelLeftClose aria-hidden="true"></svg>
          } @else {
            <svg lucidePanelLeftOpen aria-hidden="true"></svg>
          }
        } @else {
          @if (pane.open()) {
            <svg lucidePanelRightClose aria-hidden="true"></svg>
          } @else {
            <svg lucidePanelRightOpen aria-hidden="true"></svg>
          }
        }
      </button>
    }
  `,
})
export class FfPaneToggle {
  readonly side = input.required<PaneSide>();

  protected readonly messages = inject(FF_MESSAGES);
  private readonly layout = inject(FfPaneLayout);
  protected readonly target = computed(() => this.layout.panes()[this.side()]);
  protected readonly classes = iconButton({ variant: 'ghost', size: 'md' });
}
