import {
  Component,
  DOCUMENT,
  ElementRef,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  model,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideSearch, LucideX } from '@lucide/angular';
import {
  ariaKeyShortcuts,
  focusOnShortcut,
  isComposing,
  mergeClasses,
  search,
} from '@frankframework/ui-styles/internal';
import { FormControlBase } from '../forms/form-control';
import { FF_MESSAGES } from '../messages/messages';
import { FfFormField } from '../form-field/form-field';

/**
 * Search input with a clear button. Escape clears it too. Spec: design-system/components/search.md
 * Works with `[(value)]` and with Angular forms.
 *
 * ```html
 * <ff-search placeholder="Search applications…" shortcut="/" [(value)]="query" />
 * ```
 */
@Component({
  selector: 'ff-search',
  imports: [LucideSearch, LucideX],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfSearch), multi: true }],
  host: { '[class]': 'hostClasses()', '[attr.aria-label]': 'null', '[attr.name]': 'null' },
  template: `
    <svg lucideSearch [class]="styles.icon()" aria-hidden="true"></svg>
    <input
      #input
      type="search"
      [attr.name]="name()"
      [attr.id]="field?.controlId"
      [attr.aria-label]="ariaLabel() ?? (field ? null : messages().search)"
      [attr.aria-describedby]="field?.describedBy()"
      [attr.aria-invalid]="field?.invalid() || null"
      [attr.aria-required]="field?.required() || null"
      [attr.aria-keyshortcuts]="keyShortcuts()"
      [placeholder]="placeholder()"
      [disabled]="isDisabled()"
      [value]="value()"
      [class]="styles.input()"
      (input)="change(input.value)"
      (keydown.escape)="escape($event)"
      (blur)="onTouched()"
    />
    @if (value() && !isDisabled()) {
      <!-- Not in the tab order: Escape does the same from the keyboard. -->
      <button
        type="button"
        tabindex="-1"
        [attr.aria-label]="messages().clearSearch"
        [class]="styles.clear()"
        (click)="clear()"
      >
        <svg lucideX aria-hidden="true"></svg>
      </button>
    }
  `,
})
export class FfSearch extends FormControlBase<string> {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles.root(), this.hostClass()));

  /** The text. Two-way bindable: `[(value)]`. */
  readonly value = model('');
  readonly placeholder = input('');
  /** Accessible name, for when there is no visible label. Default: "Search", or the label of its form field. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** Submits the text with a native form, under this name. */
  readonly name = input<string>();
  /**
   * Key that focuses the search from anywhere on the page: "/", or with Ctrl (Cmd on a Mac) or Shift, like "Ctrl+K".
   * Default: none. Let users change or turn off a key without Ctrl (WCAG 2.1.4); Ctrl+K is the command palette's.
   */
  readonly shortcut = input<string>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly field = inject(FfFormField, { optional: true });
  protected readonly styles = search();
  protected readonly keyShortcuts = computed(() => ariaKeyShortcuts(this.shortcut()));
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  constructor() {
    super();
    const document = inject(DOCUMENT);
    effect((onCleanup) => {
      const shortcut = this.shortcut();
      if (!shortcut) return;
      const onKey = (event: KeyboardEvent) => focusOnShortcut(event, shortcut, this.input().nativeElement);
      document.addEventListener('keydown', onKey);
      onCleanup(() => document.removeEventListener('keydown', onKey));
    });
  }

  protected change(value: string): void {
    this.value.set(value);
    this.onChange(value);
    // The app may have taken it back: then no signal changed, and the browser still shows what was typed.
    const input = this.input().nativeElement;
    if (input.value !== this.value()) input.value = this.value();
  }

  protected clear(): void {
    this.change('');
    this.input().nativeElement.focus();
  }

  /** Escape clears the text; with no text it is left to the page (to close a dialog, for example). */
  protected escape(event: Event): void {
    if (!this.value() || isComposing(event as KeyboardEvent)) return;
    event.preventDefault();
    event.stopPropagation();
    this.change('');
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }
}
