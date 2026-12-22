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
  input,
  model,
  output,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { LucideX } from '@lucide/angular';
import {
  documentTabAfterClose,
  documentTabKeyAction,
  documentTabOverflow,
  documentTabs,
} from '@frankframework/ui-styles';
import { FfTooltip } from '../overlay/popover';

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
 * For views of one thing, use `ff-tabs`. No design yet: extrapolated (#35).
 *
 * The arrow keys move between tabs and open them, Home and End go to the ends, Delete closes; Tab goes to the
 * document. Closing the open tab opens its right neighbour (or the left one at the end). Our own code in both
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
  host: { '[class]': 'styles.root()' },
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
        @for (tab of tabs(); track tab.id) {
          <div
            [id]="tabId(tab.id)"
            role="tab"
            [attr.aria-selected]="tab.id === current()"
            [attr.aria-controls]="tab.id === current() ? id + '-panel' : null"
            aria-keyshortcuts="Delete"
            [attr.tabindex]="tab.id === current() ? 0 : -1"
            [class]="tabStyles(tab.id === current()).tab()"
            [ff-tooltip]="tab.description ?? ''"
            placement="bottom"
            (click)="select(tab.id)"
            (keydown)="onKeydown($event, tab.id)"
            (mousedown)="$event.button === 1 && $event.preventDefault()"
            (auxclick)="$event.button === 1 && requestClose(tab.id)"
          >
            @if (icon(); as icon) {
              <ng-container [ngTemplateOutlet]="icon.template" [ngTemplateOutletContext]="{ $implicit: tab }" />
            }
            <span [class]="tabStyles(tab.id === current()).label()">{{ tab.label }}</span>
            <span
              aria-hidden="true"
              [class]="tabStyles(tab.id === current()).close()"
              (click)="$event.stopPropagation(); requestClose(tab.id)"
              ><svg lucideX></svg
            ></span>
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
  /** What the tabs are ("Open files"). */
  readonly label = input.required<string>();
  /** The open documents, in order. */
  readonly tabs = input.required<readonly DocumentTab[]>();
  /** Id of the selected tab. Two-way bindable: `[(selected)]`. Default: the first tab. */
  readonly selected = model<string>();
  /** A tab asks to close (close button, middle click, Delete). Remove it from `tabs`; the next one is selected. */
  readonly tabClose = output<string>();

  protected readonly id = `ff-document-tabs-${nextId++}`;
  protected readonly styles = documentTabs();
  protected readonly icon = contentChild(FfDocumentTabIcon);
  /** The selected tab; one that is no longer open falls back to the first one. */
  protected readonly current = computed(() => {
    const tabs = this.tabs();
    const wanted = this.selected();
    return tabs.some((tab) => tab.id === wanted) ? wanted : tabs[0]?.id;
  });
  private readonly overflow = signal({ before: false, after: false });
  protected readonly fadeBefore = computed(() =>
    documentTabs({ edge: 'before', visible: this.overflow().before }).fade(),
  );
  protected readonly fadeAfter = computed(() => documentTabs({ edge: 'after', visible: this.overflow().after }).fade());

  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly stylesBySelected = {
    true: documentTabs({ selected: true }),
    false: documentTabs({ selected: false }),
  };

  constructor() {
    // Fades follow the strip's size and the tabs in it.
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.measure());
      observer.observe(this.list().nativeElement);
      this.destroyRef.onDestroy(() => observer.disconnect());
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
    return `${this.id}-tab-${tab}`;
  }

  protected tabStyles(selected: boolean) {
    return this.stylesBySelected[`${selected}`];
  }

  protected measure(): void {
    this.overflow.set(documentTabOverflow(this.list().nativeElement));
  }

  protected select(tab: string): void {
    this.selected.set(tab);
  }

  protected requestClose(tab: string): void {
    const ids = this.tabs().map((item) => item.id);
    const focusInside = this.list().nativeElement.contains(document.activeElement);
    const next = documentTabAfterClose(ids, tab, this.current());
    this.tabClose.emit(tab);
    if (next === undefined || next === this.current()) return;
    this.selected.set(next);
    if (focusInside) this.focusTab(next);
  }

  protected onKeydown(event: KeyboardEvent, tab: string): void {
    const action = documentTabKeyAction(
      event.key,
      this.tabs().map((item) => item.id),
      tab,
    );
    if (!action) return;
    event.preventDefault();
    if ('close' in action) {
      this.requestClose(action.close);
    } else {
      this.selected.set(action.select);
      this.focusTab(action.select);
    }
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
