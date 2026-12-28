import { Component, computed, Directive, forwardRef, input, inject } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { mergeClasses, radio, radioGroup, segmentedControl } from '@frankframework/ui-styles/internal';
import type { SelectOption } from '../select/select';
import { RadioValue } from '../forms/radio-value';
import { FfFieldControl } from '../form-field/field-control';
import { FfFormField } from '../form-field/form-field';

/** What a radio group and a segmented control have in common: the options, and the form field around them. */
@Directive({
  host: {
    role: 'radiogroup',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-labelledby]': 'field?.labelId',
  },
})
abstract class RadioControl extends RadioValue<string> {
  /** The choices: `{ value, label, disabled? }`, the same shape as select options. */
  readonly options = input.required<SelectOption[]>();
  /** Accessible name of the group, needed outside a form field. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  protected readonly field = inject(FfFormField, { optional: true });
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
  hostDirectives: [{ directive: FfFieldControl, inputs: ['id', 'aria-describedby', 'aria-invalid'] }],
  host: {
    '[class]': 'hostClasses()',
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
          (change)="select(option.value, $any($event.target))"
          (blur)="onTouched()"
        />
        <span [class]="styles.box()" aria-hidden="true"></span>
        {{ option.label }}
      </label>
    }
  `,
})
export class FfRadioGroup extends RadioControl {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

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
  hostDirectives: [{ directive: FfFieldControl, inputs: ['id', 'aria-describedby', 'aria-invalid'] }],
  host: { '[class]': 'hostClasses()' },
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
          (change)="select(option.value, $any($event.target))"
          (blur)="onTouched()"
        />
        {{ option.label }}
      </label>
    }
  `,
})
export class FfSegmentedControl extends RadioControl {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles.root(), this.hostClass()));

  protected readonly styles = segmentedControl();
}
