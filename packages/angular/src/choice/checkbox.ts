import { booleanAttribute, Component, computed, Directive, forwardRef, input, model, signal } from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { LucideCheck, LucideMinus } from '@lucide/angular';
import { checkbox, toggle } from '@frankframework/ui-styles';

/**
 * State shared by FfCheckbox and FfToggle: a `checked` model plus the Angular forms connection.
 */
@Directive()
abstract class CheckedControl implements ControlValueAccessor {
  /** Two-way bindable: `[(checked)]`. */
  readonly checked = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Native `name`, for forms that are submitted the classic way. */
  readonly name = input<string>();

  private readonly disabledByForm = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.disabledByForm());

  protected change(checked: boolean): void {
    this.checked.set(checked);
    this.onChange(checked);
  }

  // ── ControlValueAccessor: connects the control to Angular forms ──
  private onChange: (checked: boolean) => void = () => {
    /* replaced by registerOnChange */
  };
  protected onTouched: () => void = () => {
    /* replaced by registerOnTouched */
  };

  writeValue(checked: boolean | null): void {
    this.checked.set(!!checked);
  }
  registerOnChange(fn: (checked: boolean) => void): void {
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
 * A native checkbox with its label. Spec: design-system/components/checkbox.md
 * Works with `[(checked)]` and with Angular forms.
 *
 * ```html
 * <ff-checkbox formControlName="acceptance">Acceptance</ff-checkbox>
 * ```
 */
@Component({
  selector: 'ff-checkbox',
  imports: [LucideCheck, LucideMinus],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfCheckbox), multi: true }],
  // Without it the element is inline and adds line height around the label.
  host: { class: 'inline-flex' },
  template: `
    <label [class]="styles.root()">
      <input
        type="checkbox"
        [class]="styles.input()"
        [name]="name()"
        [checked]="checked()"
        [indeterminate]="indeterminate()"
        [disabled]="isDisabled()"
        (change)="change($any($event.target).checked)"
        (blur)="onTouched()"
      />
      <span [class]="styles.box()" aria-hidden="true">
        <svg lucideCheck [class]="styles.check()"></svg>
        <svg lucideMinus [class]="styles.dash()"></svg>
      </span>
      <ng-content />
    </label>
  `,
})
export class FfCheckbox extends CheckedControl {
  /** Shows a dash: some but not all of a group is checked. */
  readonly indeterminate = input(false, { transform: booleanAttribute });
  protected readonly styles = checkbox();
}

/**
 * An on/off switch: a native checkbox with `role="switch"`. Spec: design-system/components/toggle.md
 * Use it for settings that apply at once; use a checkbox for choices that are submitted later.
 *
 * ```html
 * <ff-toggle [(checked)]="autoRestart">Auto-restart</ff-toggle>
 * ```
 */
@Component({
  selector: 'ff-toggle',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfToggle), multi: true }],
  host: { class: 'inline-flex' },
  template: `
    <label [class]="styles.root()">
      <input
        type="checkbox"
        role="switch"
        [class]="styles.input()"
        [name]="name()"
        [checked]="checked()"
        [disabled]="isDisabled()"
        (change)="change($any($event.target).checked)"
        (blur)="onTouched()"
      />
      <span [class]="styles.track()" aria-hidden="true">
        <span [class]="styles.knob()"></span>
      </span>
      <ng-content />
    </label>
  `,
})
export class FfToggle extends CheckedControl {
  protected readonly styles = toggle();
}
