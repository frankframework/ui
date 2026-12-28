import { CdkConnectedOverlay, CdkOverlayOrigin, type ConnectedPosition } from '@angular/cdk/overlay';
import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import { Component, computed, forwardRef, inject, input, model, signal } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideCheck, LucideChevronDown } from '@lucide/angular';
import { mergeClasses, select } from '@frankframework/ui-styles/internal';
import { FfFormField } from '../form-field/form-field';
import { FormControlBase } from '../forms/form-control';
import { FF_MESSAGES } from '../messages/messages';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/**
 * Single-value select. Behaviour from Angular Aria, styles from @frankframework/ui-styles.
 * Works with `[(value)]` and with Angular forms (`formControlName`, `ngModel`).
 * Spec: design-system/components/select.md
 *
 * ```html
 * <ff-select [options]="ranges" formControlName="range" aria-label="Time range" />
 * ```
 */
@Component({
  selector: 'ff-select',
  imports: [
    Combobox,
    ComboboxPopup,
    ComboboxWidget,
    Listbox,
    Option,
    CdkConnectedOverlay,
    CdkOverlayOrigin,
    LucideCheck,
    LucideChevronDown,
  ],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfSelect), multi: true }],
  host: { '[class]': 'hostClasses()', '[attr.aria-label]': 'null', '[attr.name]': 'null' },
  templateUrl: './select.html',
})
export class FfSelect extends FormControlBase<string | null> {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  private static nextId = 0;
  private readonly id = `ff-select-${FfSelect.nextId++}`;
  /** Inside a form field: labelled, described and marked invalid by the field. */
  protected readonly field = inject(FfFormField, { optional: true });
  /** Inside a field the name is the value plus the label ("Test Environment"), like React Aria does. */
  protected readonly valueId = `${this.id}-value`;

  readonly options = input.required<SelectOption[]>();
  /** Default: "Select an option". */
  readonly placeholder = input<string>();
  /** Accessible name, required when there is no visible label. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** Submits the value with a native form, under this name. */
  readonly name = input<string>();
  /** Selected value. Two-way bindable: `[(value)]`. */
  readonly value = model<string | null>(null);

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly expanded = signal(false);
  protected readonly positions: ConnectedPosition[] = [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
  ];

  protected readonly selectedOption = computed(() => this.options().find((option) => option.value === this.value()));
  protected readonly styles = computed(() =>
    select({
      open: this.expanded(),
      disabled: this.isDisabled(),
      placeholder: !this.selectedOption(),
      invalid: !!this.field?.invalid(),
    }),
  );

  /** Unique DOM id per option, used for aria-activedescendant. */
  protected optionId(index: number): string {
    return `${this.id}-option-${index}`;
  }

  /** Called by the listbox when the user picks an option. */
  protected onSelect(values: string[]): void {
    // Nothing selected: the chosen option was chosen again, which unselects it in the listbox; here it stays. Or the
    // app took that option away; then the user has not chosen anything.
    const [value = this.value()] = values;
    if (!this.options().some((option) => option.value === value)) return;
    if (value !== this.value()) {
      this.value.set(value);
      this.onChange(value);
    }
    this.expanded.set(false);
  }

  writeValue(value: string | null): void {
    this.value.set(value);
  }
}
