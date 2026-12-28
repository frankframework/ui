import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  computed,
  contentChild,
  Directive,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  signal,
  TemplateRef,
  viewChildren,
} from '@angular/core';
import { LucideChevronRight } from '@lucide/angular';
import {
  mergeClasses,
  tree,
  treeKeyAction,
  treePath,
  Typeahead,
  visibleTreeItems,
  type TreeNode,
  hasModifier,
} from '@frankframework/ui-styles/internal';

export type { TreeNode } from '@frankframework/ui-styles/internal';

/**
 * Content of a row instead of its label, for an icon or a badge: `<ng-template ff-tree-item [itemOf]="nodes" let-item>`.
 * Keep the label as its text. `itemOf` gives `let-item` the type of your items.
 */
@Directive({ selector: 'ng-template[ff-tree-item]' })
export class FfTreeItem<T extends TreeNode> {
  /** The tree's items, for the type of `let-item` only. */
  readonly itemOf = input<readonly T[]>();

  /** Tells the template compiler the type of `let-item`. */
  static ngTemplateContextGuard<T extends TreeNode>(
    _item: FfTreeItem<T>,
    _context: unknown,
  ): _context is { $implicit: T } {
    return true;
  }
}

/**
 * Nested items that open and close, such as adapters, folders or configurations. One Tab stop; the arrow keys
 * move, open and close, Enter and Space select, typing goes to an item by its name. The behaviour is shared with
 * React (tree-model.ts in the styles package; ADR 0003). No design yet: styles are extrapolated (#35).
 *
 * ```html
 * <ff-tree aria-label="Adapters" [items]="adapters" [(selected)]="adapter" />
 * ```
 */
@Component({
  selector: 'ff-tree',
  imports: [LucideChevronRight, NgTemplateOutlet],
  host: { role: 'tree', '[class]': 'hostClasses()' },
  template: `
    @for (item of visible(); track item.node.id) {
      <div
        #row
        role="treeitem"
        [attr.data-id]="item.node.id"
        [attr.aria-level]="item.level"
        [attr.aria-setsize]="item.setSize"
        [attr.aria-posinset]="item.posInSet"
        [attr.aria-expanded]="item.hasChildren ? item.expanded : null"
        [attr.aria-selected]="item.node.id === selected()"
        [attr.aria-disabled]="item.node.disabled || null"
        [attr.tabindex]="item.node.id === tabStop() ? 0 : -1"
        [style.--ff-tree-level]="item.level"
        [class]="styles.row()"
        (focus)="focusedId.set(item.node.id)"
        (keydown)="onKeydown($event, item.node.id)"
        (click)="item.node.disabled || select(item.node.id)"
      >
        <span aria-hidden="true" [class]="styles.toggle()" (click)="onToggleClick($event, item)">
          @if (item.hasChildren) {
            <svg lucideChevronRight [class]="chevron(item.expanded)"></svg>
          }
        </span>
        <span [class]="styles.label()">
          @if (itemTemplate(); as template) {
            <ng-container [ngTemplateOutlet]="template" [ngTemplateOutletContext]="{ $implicit: item.node }" />
          } @else {
            {{ item.node.label }}
          }
        </span>
      </div>
    }
  `,
})
export class FfTree<T extends TreeNode> {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles.root(), this.hostClass()));

  /** The items; `children` makes an item open and close. Ids are unique in the whole tree. */
  readonly items = input.required<readonly T[]>();
  /** Id of the selected item. */
  readonly selected = model<string>();
  /** Ids of the open items. Default: closed, except the path to the selected item. */
  readonly expanded = model<string[] | undefined>(undefined);

  protected readonly itemTemplate = contentChild(FfTreeItem, { read: TemplateRef });
  private readonly rows = viewChildren<ElementRef<HTMLElement>>('row');
  protected readonly styles = tree();
  private readonly typeahead = new Typeahead();
  private readonly changeDetector = inject(ChangeDetectorRef);

  /**
   * The open items. Follows `expanded` when the app sets it; at the start, without it, the path to the selected
   * item. Selecting another item later leaves them as they are.
   */
  private readonly open = linkedSignal<string[] | undefined, string[]>({
    source: this.expanded,
    computation: (expanded, previous) => {
      if (expanded) return expanded;
      if (previous) return previous.value;
      const selected = this.selected();
      const path = selected ? treePath(this.items(), selected) : undefined;
      return path ? path.slice(0, -1) : [];
    },
  });
  protected readonly visible = computed(() => visibleTreeItems(this.items(), new Set(this.open())));
  protected readonly focusedId = signal<string | undefined>(undefined);
  /** The Tab stop: the focused item, else the selected one if it shows, else the first that is not disabled. */
  protected readonly tabStop = computed(() => {
    const visible = this.visible();
    return (
      visible.find((item) => item.node.id === this.focusedId()) ??
      visible.find((item) => item.node.id === this.selected()) ??
      visible.find((item) => !item.node.disabled)
    )?.node.id;
  });

  protected chevron(expanded: boolean): string {
    return tree({ expanded }).chevron();
  }

  protected select(id: string): void {
    this.selected.set(id);
  }

  private setOpen(next: string[]): void {
    this.open.set(next);
    this.expanded.set(next);
    // Render the new rows now, as React does after a key press: a quick Right must find the first child.
    this.changeDetector.detectChanges();
  }

  private focus(id: string): void {
    this.focusedId.set(id);
    this.rows()
      .find((row) => row.nativeElement.dataset['id'] === id)
      ?.nativeElement.focus();
  }

  private toggle(id: string): void {
    const open = this.open();
    if (!open.includes(id)) return this.setOpen([...open, id]);
    this.setOpen(open.filter((other) => other !== id));
    // Focus inside the closed item moves to it.
    const focused = this.focusedId();
    if (focused && focused !== id && treePath(this.items(), focused)?.includes(id)) this.focus(id);
  }

  protected onToggleClick(event: MouseEvent, item: { node: TreeNode; hasChildren: boolean }): void {
    if (!item.hasChildren || item.node.disabled) return;
    event.stopPropagation();
    this.toggle(item.node.id);
  }

  protected onKeydown(event: KeyboardEvent, id: string): void {
    if (hasModifier(event)) return;
    const action = treeKeyAction(this.visible(), id, event.key, this.typeahead.type(event.key));
    if (!action) return;
    event.preventDefault();
    if (action.type === 'focus') this.focus(action.id);
    else if (action.type === 'select') this.select(action.id);
    else this.toggle(action.id);
  }
}
