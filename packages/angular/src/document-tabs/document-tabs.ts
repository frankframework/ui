import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectorRef,
  Component,
  computed,
  contentChild,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  booleanAttribute,
  input,
  model,
  output,
  signal,
  TemplateRef,
  viewChild,
  linkedSignal,
  untracked,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { LucideX } from '@lucide/angular';
import {
  mergeClasses,
  announce,
  documentTabFallback,
  documentTabDragThreshold,
  documentTabKeyAction,
  documentTabKeyMode,
  documentTabOverflow,
  documentTabScrollBy,
  documentTabs,
  moveItem,
  placeAt,
  placeItem,
  sameOrder,
  type Place,
  reorderIndexAt,
  domId,
} from '@frankframework/ui-styles/internal';
import { FfTooltip } from '../overlay/popover';
import { FF_MESSAGES } from '../messages/messages';

let nextId = 0;

export interface DocumentTab {
  /** Unique, and stable while the tab is open: a file path, an adapter name. */
  id: string;
  /** The text on the tab. */
  label: string;
  /** More about it, as a tooltip: the full path. */
  description?: string;
}

/**
 * The icon before each tab's label: `<ng-template ff-document-tab-icon let-tab>…</ng-template>`, with the tab
 * (and whatever else the app put in it) as context.
 */
@Directive({ selector: 'ng-template[ff-document-tab-icon]' })
export class FfDocumentTabIcon {
  readonly template = inject<TemplateRef<{ $implicit: DocumentTab }>>(TemplateRef);
}

/**
 * The open documents of an editor, like a browser's tabs: closable, and the strip scrolls when they don't fit.
 * For views of one thing, use `ff-tabs`.
 * No design yet (extrapolated, open for WUIDS in https://github.com/frankframework/ui/issues/35#issuecomment-7947240759): tab 40 high and up to 240 wide, a 2px primary line
 * on the selected tab (Flow uses brand yellow), edge fades 16 wide, drag threshold 4px.
 *
 * The arrow keys move between tabs and open them, Home and End go to the ends, Delete closes; Tab goes to the
 * document. With `reorderable`, a tab can be dragged to another place, or moved with Ctrl or Cmd and Shift with
 * Left or Right. A close button, a middle click and Delete only ask: when the app takes the open tab out of `tabs`,
 * its right neighbour opens (or the left one at the end). Our own code in both
 * frameworks, on the shared model in @frankframework/ui-styles (ADR 0003).
 *
 * ```html
 * <ff-document-tabs label="Open files" [tabs]="files()" [(selected)]="path" (tabClose)="closeFile($event)">
 *   <ng-template ff-document-tab-icon><svg lucideFileCode></svg></ng-template>
 *   <app-editor [path]="path()" />
 * </ff-document-tabs>
 * ```
 */
@Component({
  selector: 'ff-document-tabs',
  imports: [NgTemplateOutlet, FfTooltip, LucideX],
  host: { '[class]': 'hostClasses()' },
  template: `
    <div [class]="styles.bar()">
      <div aria-hidden="true" [class]="fadeBefore()"></div>
      <div
        #list
        role="tablist"
        [attr.aria-label]="label()"
        [class]="styles.list()"
        (scroll)="measure()"
        (wheel)="onWheel($event)"
      >
        @for (tab of shown(); track tab.id) {
          <div
            [id]="tabId(tab.id)"
            role="tab"
            [attr.aria-selected]="tab.id === current()"
            [attr.aria-controls]="tab.id === current() ? id + '-panel' : null"
            [attr.aria-keyshortcuts]="shortcuts()"
            [attr.tabindex]="tab.id === current() ? 0 : -1"
            [class]="tabStyles(tab.id === current(), tab.id === dragId()).tab()"
            [ff-tooltip]="tab.description ?? ''"
            placement="bottom"
            (focus)="focused = tab.id"
            (click)="select(tab.id)"
            (keydown)="onKeydown($event, tab.id)"
            (pointerdown)="onPointerDown($event, tab)"
            (mousedown)="onMouseDown($event)"
            (auxclick)="onAuxClick($event, tab.id)"
          >
            @if (icon(); as icon) {
              <ng-container [ngTemplateOutlet]="icon.template" [ngTemplateOutletContext]="{ $implicit: tab }" />
            }
            <span [class]="tabStyles(tab.id === current()).label()">{{ tab.label }}</span>
            @if (closable()) {
              <span
                aria-hidden="true"
                data-tab-close=""
                [class]="tabStyles(tab.id === current()).close()"
                (click)="$event.stopPropagation(); close(tab.id)"
                ><svg lucideX></svg
              ></span>
            }
          </div>
        }
      </div>
      <div aria-hidden="true" [class]="fadeAfter()"></div>
    </div>
    @if (current(); as tab) {
      <div
        [id]="id + '-panel'"
        role="tabpanel"
        tabindex="0"
        [attr.aria-labelledby]="tabId(tab)"
        [class]="styles.panel()"
      >
        <ng-content />
      </div>
    }
  `,
})
export class FfDocumentTabs {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles.root(), this.hostClass()));

  /** What the tabs are ("Open files"). */
  readonly label = input.required<string>();
  /** The open documents, in order. */
  readonly tabs = input.required<readonly DocumentTab[]>();
  /** Id of the selected tab. Two-way bindable: `[(selected)]`. Default: the first tab. */
  readonly selected = model<string>();
  /**
   * A tab asks to close (close button, middle click, Delete). The app decides: when it takes the tab out of `tabs`, the
   * next one is selected.
   */
  readonly tabClose = output<string>();
  /** Set to false for tabs that cannot close: no close button, and Delete and the middle button do nothing. */
  readonly closable = input(true, { transform: booleanAttribute });
  /** Tabs can be put in another order: drag one with the mouse, or Ctrl or Cmd with Shift and Left or Right. */
  readonly reorderable = input(false, { transform: booleanAttribute });
  /** The new order, after a drop or a key. The app updates `tabs`. */
  readonly reorder = output<DocumentTab[]>();

  protected readonly shortcuts = computed(
    () =>
      [this.closable() && 'Delete', this.reorderable() && 'Control+Shift+ArrowLeft Control+Shift+ArrowRight']
        .filter(Boolean)
        .join(' ') || null,
  );
  protected readonly messages = inject(FF_MESSAGES);
  protected readonly id = `ff-document-tabs-${nextId++}`;
  /** The tab that is dragged and where it goes; the app only hears of it on a drop. */
  private readonly dragged = signal<{ id: string; place: Place | null } | null>(null);
  protected readonly dragId = computed(() => this.dragged()?.id ?? null);
  protected readonly shown = computed(() => {
    const dragged = this.dragged();
    return dragged ? placeItem(this.tabs(), dragged.id, dragged.place) : this.tabs();
  });
  protected readonly styles = documentTabs();
  protected readonly icon = contentChild(FfDocumentTabIcon);
  /** What is open and selected. When the selected tab is gone, a neighbour takes its place. */
  private readonly state = linkedSignal<{ ids: string[]; wanted?: string }, { ids: string[]; current?: string }>({
    source: () => ({ ids: this.tabs().map((tab) => tab.id), wanted: this.selected() }),
    computation: ({ ids, wanted }, previous) => {
      if (wanted !== undefined && ids.includes(wanted)) return { ids, current: wanted };
      return { ids, current: documentTabFallback(previous?.value.ids ?? [], ids, previous?.value.current) };
    },
  });
  protected readonly current = computed(() => this.state().current);
  /** The tab that has (or last had) the focus. */
  protected focused?: string;
  private readonly overflow = signal({ before: false, after: false });
  protected readonly fadeBefore = computed(() =>
    documentTabs({ edge: 'before', visible: this.overflow().before }).fade(),
  );
  protected readonly fadeAfter = computed(() => documentTabs({ edge: 'after', visible: this.overflow().after }).fade());

  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly stylesByState = {
    'false-false': documentTabs({ selected: false }),
    'true-false': documentTabs({ selected: true }),
    'false-true': documentTabs({ selected: false, dragging: true }),
    'true-true': documentTabs({ selected: true, dragging: true }),
  };
  /** The listeners of a drag, removed when it ends or when the tabs go away during it. */
  private drag?: AbortController;

  constructor() {
    this.destroyRef.onDestroy(() => this.drag?.abort());
    // Fades follow the strip's size and the tabs in it.
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.measure());
      observer.observe(this.list().nativeElement);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
    // The app decides whether a tab closes (it may ask about unsaved changes first). Only when it has left `tabs`, the
    // selection and the focus move on.
    let last: { ids: string[]; current?: string } = { ids: [] };
    afterRenderEffect(() => {
      const { ids, current } = this.state();
      const selected = untracked(this.selected) ?? last.current;
      const gone = selected !== undefined && last.ids.includes(selected) && !ids.includes(selected);
      last = { ids, current };
      if (current === undefined) return;
      if (gone) this.selected.set(current);
      if (this.focused === undefined || ids.includes(this.focused)) return;
      this.focused = undefined;
      // The focus was on the tab that went away; not when the app has put it somewhere else.
      if (document.activeElement === document.body) document.getElementById(this.tabId(current))?.focus();
    });
    // The selected tab scrolls into view, also when it was opened from elsewhere.
    let previous: string | undefined;
    afterRenderEffect(() => {
      const tab = this.current();
      if (tab === previous) return;
      previous = tab;
      if (tab) document.getElementById(this.tabId(tab))?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      this.measure();
    });
  }

  protected tabId(tab: string): string {
    return `${this.id}-tab-${domId(tab)}`;
  }

  protected tabStyles(selected: boolean, dragging = false) {
    return this.stylesByState[`${selected}-${dragging}`];
  }

  protected measure(): void {
    this.overflow.set(documentTabOverflow(this.list().nativeElement));
  }

  protected select(tab: string): void {
    this.selected.set(tab);
  }

  /** Middle click closes, as in browsers; no autoscroll on press. */
  protected onMouseDown(event: MouseEvent): void {
    if (event.button === 1) event.preventDefault();
  }

  protected onAuxClick(event: MouseEvent, tab: string): void {
    if (event.button === 1) this.close(tab);
  }

  protected close(tab: string): void {
    if (this.closable()) this.tabClose.emit(tab);
  }

  protected onKeydown(event: KeyboardEvent, tab: string): void {
    const action = documentTabKeyAction(
      event.key,
      this.tabs().map((item) => item.id),
      tab,
      documentTabKeyMode(event, this.reorderable()),
    );
    if (!action) return;
    event.preventDefault();
    if ('close' in action) {
      this.close(action.close);
    } else if ('move' in action) {
      this.moveTo(action.move, action.to);
    } else {
      this.selected.set(action.select);
      this.focusTab(action.select);
    }
  }

  /** By key: the tab keeps focus, which moving it in the DOM can take away. */
  private moveTo(tab: string, to: number): void {
    const tabs = this.tabs();
    const from = tabs.findIndex((item) => item.id === tab);
    if (to === from) return;
    const next = moveItem(tabs, from, to);
    this.reorder.emit(next);
    announce(this.messages().reorderMoved(tabs[from].label, to + 1, next.length), 'assertive');
    requestAnimationFrame(() => this.focusTab(tab));
  }

  /**
   * With a mouse or pen, a tab is dragged by its whole body, once the pointer has moved a few pixels; before
   * that a press is a click. Listeners are on the window: the tab moves in the DOM while dragging, which ends
   * pointer capture. Touch scrolls the strip instead.
   */
  protected onPointerDown(event: PointerEvent, tab: DocumentTab): void {
    const target = event.target as Element;
    if (!this.reorderable() || event.button !== 0 || event.pointerType === 'touch' || this.drag) return;
    if (target.closest('[data-tab-close]')) return;
    const startX = event.clientX;
    let place: Place | null = null;
    let started = false;
    const listeners = new AbortController();
    this.drag = listeners;
    const { signal } = listeners;
    const onMove = (move: PointerEvent) => {
      const strip = this.list().nativeElement;
      if (!started) {
        if (Math.abs(move.clientX - startX) < documentTabDragThreshold) return;
        started = true;
        this.select(tab.id);
        this.dragged.set({ id: tab.id, place });
      }
      strip.scrollLeft += documentTabScrollBy(move.clientX, strip.getBoundingClientRect());
      const middles = [...strip.querySelectorAll('[role="tab"]')].map((element) => {
        const rect = element.getBoundingClientRect();
        return rect.left + rect.width / 2;
      });
      // The tabs as they are now: they can change during the drag.
      const order = placeItem(this.tabs(), tab.id, place);
      const from = order.findIndex((item) => item.id === tab.id);
      const to = reorderIndexAt(move.clientX, middles, from);
      if (from < 0 || to === from) return;
      place = placeAt(
        order.filter((item) => item.id !== tab.id),
        to,
      );
      this.dragged.set({ id: tab.id, place });
    };
    const stop = (commit: boolean) => () => {
      listeners.abort();
      this.drag = undefined;
      this.dragged.set(null);
      const tabs = this.tabs();
      const order = placeItem(tabs, tab.id, place);
      if (!commit || sameOrder(order, tabs)) return;
      this.reorder.emit([...order]);
      const position = order.findIndex((item) => item.id === tab.id) + 1;
      announce(this.messages().reorderDropped(tab.label, position, order.length), 'assertive');
    };
    window.addEventListener('pointermove', onMove, { signal });
    window.addEventListener('pointerup', stop(true), { signal });
    window.addEventListener('pointercancel', stop(false), { signal });
  }

  /** The mouse wheel scrolls the strip sideways. */
  protected onWheel(event: WheelEvent): void {
    const element = this.list().nativeElement;
    if (event.deltaX !== 0 || element.scrollWidth <= element.clientWidth) return;
    event.preventDefault();
    element.scrollLeft += event.deltaY;
  }

  private focusTab(tab: string): void {
    document.getElementById(this.tabId(tab))?.focus();
    // Render the new selection now, as React does after a key press: a quick Tab must land on the new panel.
    this.changeDetector.detectChanges();
  }
}
