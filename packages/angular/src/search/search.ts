import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { LucideSearch, LucideX } from '@lucide/angular';
import { search } from '@frankframework/ui-styles';

/**
 * Search input with a clear button. Escape clears it too. Spec: design-system/components/search.md
 * Works with `[(value)]` and with Angular forms.
 *
 * ```html
 * <ff-search placeholder="Search applications…" [(value)]="query" />
 * ```
 */
@Component({
  selector: 'ff-search',
  imports: [LucideSearch, LucideX],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfSearch), multi: true }],
  host: { '[class]': 'styles.root()', '[attr.aria-label]': 'null' },
  template: `
    <svg lucideSearch [class]="styles.icon()" aria-hidden="true"></svg>
    <input
      #input
      type="search"
      [attr.aria-label]="ariaLabel()"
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
      <button type="button" tabindex="-1" aria-label="Clear search" [class]="styles.clear()" (click)="clear()">
        <svg lucideX aria-hidden="true"></svg>
      </button>
    }
  `,
})
export class FfSearch implements ControlValueAccessor {
  /** The text. Two-way bindable: `[(value)]`. */
  readonly value = model('');
  readonly placeholder = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Accessible name, for when there is no visible label. Default: "Search". */
  readonly ariaLabel = input('Search', { alias: 'aria-label' });

  protected readonly styles = search();
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly disabledByForm = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.disabledByForm());

  protected change(value: string): void {
    this.value.set(value);
    this.onChange(value);
  }

  protected clear(): void {
    this.change('');
    this.input().nativeElement.focus();
  }

  /** Escape clears the text; with no text it is left to the page (to close a dialog, for example). */
  protected escape(event: Event): void {
    if (!this.value()) return;
    event.preventDefault();
    event.stopPropagation();
    this.change('');
  }

  // ── ControlValueAccessor: connects the search to Angular forms ──
  private onChange: (value: string) => void = () => {
    /* replaced by registerOnChange */
  };
  protected onTouched: () => void = () => {
    /* replaced by registerOnTouched */
  };

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabledByForm.set(disabled);
  }
}
