import { Directive, input, model } from '@angular/core';
import { FormControlBase } from './form-control';

let nextName = 0;

/**
 * State shared by every group of native radios (FfRadioGroup, FfSegmentedControl, FfEnvSwitcher): a shared name, so the
 * browser moves between them with the arrow keys, a `value` model and the Angular forms connection. Internal.
 */
@Directive()
export abstract class RadioValue<T extends string> extends FormControlBase<T | null> {
  /** Selected value; null while there is none. Two-way bindable: `[(value)]`. */
  readonly value = model<T | null>(null);
  /** Native `name` of the radios. Default: a generated one. */
  readonly name = input(`ff-radio-${nextName++}`);

  protected select(value: T, input: HTMLInputElement): void {
    this.value.set(value);
    this.onChange(value);
    // The app took the change back: the browser has checked the radio already, and no signal changed to render.
    if (this.value() === value) return;
    const radios = input.closest('[role=radiogroup]')!.querySelectorAll<HTMLInputElement>('input[type=radio]');
    for (const radio of radios) radio.checked = radio.value === this.value();
  }

  writeValue(value: T | null): void {
    this.value.set(value);
  }
}
