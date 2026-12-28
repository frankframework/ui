import { InputModalityDetector } from '@angular/cdk/a11y';
import {
  ChangeDetectorRef,
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
  viewChild,
  viewChildren,
  booleanAttribute,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideX } from '@lucide/angular';
import { mergeClasses, domId, tagGroup, hasModifier } from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

export interface TagItem {
  id: string;
  label: string;
  disabled?: boolean;
}

let nextId = 0;

/**
 * Tags that can be selected, as filters, or removed, as labels on an item. One Tab stop; the arrow keys move
 * between the tags (and wrap), Home and End go to the first and last; Space, Enter or a click selects; Delete or
 * Backspace removes (all selected tags, if the focused one is selected), and focus moves to the next tag. The
 * cross is not in the Tab order. The same markup and behaviour as React Aria's TagGroup, which the React version
 * uses (ADR 0003). No design for the interactive tag yet: extrapolated (#35).
 *
 * ```html
 * <ff-tag-group label="Labels" [items]="labels()" (remove)="drop($event)" />
 * ```
 */
@Component({
  selector: 'ff-tag-group',
  imports: [LucideX],
  host: { '[class]': 'hostClasses()' },
  template: `
    <span [id]="id + '-label'" [class]="styles().label()">{{ label() }}</span>
    @if (items().length) {
      <div
        #grid
        role="grid"
        [attr.aria-labelledby]="id + '-label'"
        [attr.aria-multiselectable]="selectionMode() === 'multiple' || null"
        [attr.tabindex]="focusedId() === undefined ? 0 : -1"
        [class]="styles().list()"
        (focus)="onGridFocus($event)"
      >
        @for (item of items(); track item.id) {
          <div
            #row
            role="row"
            [id]="partId('row', item)"
            [attr.data-id]="item.id"
            [attr.aria-label]="item.label"
            [attr.aria-selected]="selectable() ? isSelected(item.id) : null"
            [attr.aria-disabled]="item.disabled || null"
            [attr.aria-describedby]="removable() && keyboard() === 'keyboard' ? id + '-description' : null"
            [attr.tabindex]="tabIndex(item)"
            [attr.data-focus-visible]="item.id === focusVisibleId() || null"
            [class]="tagClasses(item.id)"
            (focus)="onRowFocus(item.id)"
            (blur)="focusVisibleId.set(undefined)"
            (keydown)="onKeydown($event, item)"
            (click)="item.disabled || toggle(item.id)"
          >
            <div role="gridcell" aria-colindex="1" style="display: contents">
              {{ item.label }}
              @if (removable()) {
                <button
                  type="button"
                  tabindex="-1"
                  [id]="partId('remove', item)"
                  [attr.aria-label]="messages().removeTag"
                  [attr.aria-labelledby]="partId('remove', item) + ' ' + partId('row', item)"
                  [disabled]="item.disabled"
                  [class]="styles().remove()"
                  (click)="$event.stopPropagation(); removeItems([item.id])"
                >
                  <svg lucideX aria-hidden="true"></svg>
                </button>
              }
            </div>
          </div>
        }
      </div>
    } @else {
      <div
        #empty
        role="group"
        tabindex="0"
        aria-live="polite"
        [attr.aria-labelledby]="id + '-label'"
        [class]="styles().list()"
      >
        @if (emptyText(); as text) {
          <span [class]="styles().empty()">{{ text }}</span>
        }
      </div>
    }
    @if (removable()) {
      <span [id]="id + '-description'" hidden>{{ messages().removeTagHint }}</span>
    }
  `,
})
export class FfTagGroup {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  /** Shown above the tags, and their name for screen readers. */
  readonly label = input.required<string>();
  readonly items = input.required<readonly TagItem[]>();
  /** `single` or `multiple` makes the tags selectable, as filters. */
  readonly selectionMode = input<'none' | 'single' | 'multiple'>('none');
  /** Ids of the selected tags. */
  readonly selected = model<string[]>([]);
  /** Makes the tags removable: a cross on each, and Delete or Backspace. Emits the ids to remove. */
  readonly removable = input(false, { transform: booleanAttribute });
  readonly remove = output<string[]>();
  /** Shown when there are no tags. */
  readonly emptyText = input<string>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly id = `ff-tag-group-${nextId++}`;
  protected readonly selectable = computed(() => this.selectionMode() !== 'none');
  protected readonly styles = computed(() => tagGroup({ selectable: this.selectable() }));
  /** The tag that has, or last had, focus: the Tab stop. Undefined until a tag got focus. */
  private readonly lastFocused = signal<string | undefined>(undefined);
  /** Not a tag that is gone: the group would have no Tab stop left. */
  protected readonly focusedId = computed(() => {
    const id = this.lastFocused();
    return this.items().some((item) => item.id === id && !item.disabled) ? id : undefined;
  });
  protected readonly focusVisibleId = signal<string | undefined>(undefined);
  private readonly modality = inject(InputModalityDetector);
  private readonly changeDetector = inject(ChangeDetectorRef);
  protected readonly keyboard = toSignal(this.modality.modalityDetected, { initialValue: null });

  private readonly rows = viewChildren<ElementRef<HTMLElement>>('row');
  private readonly empty = viewChild<ElementRef<HTMLElement>>('empty');
  private readonly injector = inject(Injector);

  /** Keyboard focus is marked like React Aria does (data-focus-visible), as in menus. */
  protected onRowFocus(id: string): void {
    this.lastFocused.set(id);
    this.focusVisibleId.set(this.modality.mostRecentModality === 'keyboard' ? id : undefined);
    // Move the Tab stop now: a Tab right after a click must come back here, as in React.
    this.changeDetector.detectChanges();
  }

  /** A DOM id, encoded: `aria-labelledby` splits at spaces, and an id can have one. */
  protected partId(part: 'row' | 'remove', item: TagItem): string {
    return `${this.id}-${part}-${domId(item.id)}`;
  }

  protected isSelected(id: string): boolean {
    return this.selected().includes(id);
  }

  protected tagClasses(id: string): string {
    return tagGroup({ selectable: this.selectable(), selected: this.selectable() && this.isSelected(id) }).tag();
  }

  /** Before any tag had focus, every enabled tag is a Tab stop (as in React Aria); after that only the focused one. */
  protected tabIndex(item: TagItem): number {
    if (item.disabled) return -1;
    const focused = this.focusedId();
    return focused === undefined || focused === item.id ? 0 : -1;
  }

  private enabled(): TagItem[] {
    return this.items().filter((item) => !item.disabled);
  }

  private focus(id: string): void {
    this.lastFocused.set(id);
    this.rows()
      .find((row) => row.nativeElement.dataset['id'] === id)
      ?.nativeElement.focus();
  }

  /** The list itself got focus (Tab, before any tag had it): on to the selected tag, else the first. */
  protected onGridFocus(event: FocusEvent): void {
    if (event.target !== event.currentTarget) return;
    const enabled = this.enabled();
    const target = enabled.find((item) => this.isSelected(item.id)) ?? enabled[0];
    if (target) this.focus(target.id);
  }

  protected toggle(id: string): void {
    this.lastFocused.set(id);
    if (!this.selectable()) return;
    if (this.isSelected(id)) this.selected.set(this.selected().filter((other) => other !== id));
    else this.selected.set(this.selectionMode() === 'single' ? [id] : [...this.selected(), id]);
  }

  /** Removes the tags; focus moves to the tag after the focused one, else the one before, else the empty list. */
  protected removeItems(ids: string[]): void {
    const items = this.items();
    const focused = this.focusedId();
    const index = items.findIndex((item) => item.id === focused);
    const left = items.filter((item) => !ids.includes(item.id) && !item.disabled);
    const after = items.slice(index + 1).find((item) => left.includes(item));
    const before = [...items.slice(0, Math.max(index, 0))].reverse().find((item) => left.includes(item));
    this.selected.set(this.selected().filter((id) => !ids.includes(id)));
    const next = focused === undefined || ids.includes(focused) ? (after ?? before) : items[index];
    this.remove.emit(ids);
    // The app passes the new items in on its next render: move focus after that.
    afterNextRender(
      () => {
        if (next) this.focus(next.id);
        else if (this.items().length === 0) this.empty()?.nativeElement.focus();
      },
      { injector: this.injector },
    );
  }

  protected onKeydown(event: KeyboardEvent, item: TagItem): void {
    if (hasModifier(event)) return;
    const enabled = this.enabled();
    const index = enabled.indexOf(item);
    const step = (by: number) => enabled[(index + by + enabled.length) % enabled.length];
    let target: TagItem | undefined;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        target = step(1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        target = step(-1);
        break;
      case 'Home':
        target = enabled[0];
        break;
      case 'End':
        target = enabled[enabled.length - 1];
        break;
      case ' ':
      case 'Enter':
        event.preventDefault();
        if (!item.disabled) this.toggle(item.id);
        return;
      case 'Delete':
      case 'Backspace':
        if (!this.removable() || item.disabled) return;
        event.preventDefault();
        this.removeItems(this.isSelected(item.id) ? this.selected() : [item.id]);
        return;
      default:
        return;
    }
    event.preventDefault();
    if (target) this.focus(target.id);
  }
}
