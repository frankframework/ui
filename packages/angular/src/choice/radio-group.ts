import { booleanAttribute, Component, computed, Directive, forwardRef, input, model, signal } from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { radio, radioGroup, segmentedControl } from '@frankframework/ui-styles';
import type { SelectOption } from '../select/select';

let nextName = 0;

/**
 * State shared by FfRadioGroup and FfSegmentedControl: native radios with a shared name (the browser then
 * moves between them with the arrow keys), a `value` model and the Angular forms connection.
 */
@Directive({
  host: {
    role: 'radiogroup',
    '[attr.aria-label]': 'ariaLabel()',
  },
})
abstract class RadioControl implements ControlValueAccessor {
  /** The choices: `{ value, label, disabled? }`, the same shape as select options. */
  readonly options = input.required<SelectOption[]>();
  /** Selected value. Two-way bindable: `[(value)]`. */
  readonly value = model<string | null>(null);
  /** Accessible name of the group. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  /** Native `name` of the radios. Default: a generated one. */
  readonly name = input(`ff-radio-${nextName++}`);
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly disabledByForm = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.disabledByForm());

  protected select(option: SelectOption): void {
    this.value.set(option.value);
    this.onChange(option.value);
  }

  // ── ControlValueAccessor: connects the group to Angular forms ──
  private onChange: (value: string) => void = () => {
    /* replaced by registerOnChange */
  };
  protected onTouched: () => void = () => {
    /* replaced by registerOnTouched */
  };

  writeValue(value: string | null): void {
    this.value.set(value);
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

/**
 * Pick one of a few options, all visible. Spec: design-system/components/radio-group.md and radio.md
 *
 * ```html
 * <ff-radio-group aria-label="Environment" [options]="environments" formControlName="environment" />
 * ```
 */
@Component({
  selector: 'ff-radio-group',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfRadioGroup), multi: true }],
  host: {
    '[class]': 'classes()',
    '[attr.aria-orientation]': 'orientation()',
  },
  template: `
    @for (option of options(); track option.value) {
      <label [class]="styles.root()">
        <input
          type="radio"
          [class]="styles.input()"
          [name]="name()"
          [value]="option.value"
          [checked]="option.value === value()"
          [disabled]="isDisabled() || !!option.disabled"
          (change)="select(option)"
          (blur)="onTouched()"
        />
        <span [class]="styles.box()" aria-hidden="true"></span>
        {{ option.label }}
      </label>
    }
  `,
})
export class FfRadioGroup extends RadioControl {
  /** Default: `vertical`. */
  readonly orientation = input<'horizontal' | 'vertical'>('vertical');

  protected readonly styles = radio();
  protected readonly classes = computed(() => radioGroup({ orientation: this.orientation() }));
}

/**
 * Pick one of two or three options, shown as segments. Spec: design-system/components/segmented-control.md
 * It is a radio group underneath: arrow keys move the selection.
 *
 * ```html
 * <ff-segmented-control aria-label="Period" [options]="periods" [(value)]="period" />
 * ```
 */
@Component({
  selector: 'ff-segmented-control',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfSegmentedControl), multi: true }],
  host: { '[class]': 'styles.root()' },
  template: `
    @for (option of options(); track option.value) {
      <label [class]="styles.segment()">
        <input
          type="radio"
          [class]="styles.input()"
          [name]="name()"
          [value]="option.value"
          [checked]="option.value === value()"
          [disabled]="isDisabled() || !!option.disabled"
          (change)="select(option)"
          (blur)="onTouched()"
        />
        {{ option.label }}
      </label>
    }
  `,
})
export class FfSegmentedControl extends RadioControl {
  protected readonly styles = segmentedControl();
}
