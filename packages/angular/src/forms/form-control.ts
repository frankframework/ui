import { booleanAttribute, computed, Directive, input, signal } from '@angular/core';
import type { ControlValueAccessor } from '@angular/forms';

/**
 * What every form control here has: `disabled`, and the connection to Angular forms (`formControlName`, `ngModel`).
 * A control calls `onChange` and `onTouched`, and says in `writeValue` how it shows a value from the form. Internal.
 */
@Directive()
export abstract class FormControlBase<T> implements ControlValueAccessor {
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly disabledByForm = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.disabledByForm());

  protected onChange: (value: T) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  abstract writeValue(value: T | null): void;

  registerOnChange(fn: (value: T) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabledByForm.set(disabled);
  }
}
