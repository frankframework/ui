import { booleanAttribute, Component, Directive, forwardRef, input, model } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideCheck, LucideMinus } from '@lucide/angular';
import { checkbox, toggle } from '@frankframework/ui-styles/internal';
import { FormControlBase } from '../forms/form-control';

/**
 * State shared by FfCheckbox and FfToggle: a `checked` model plus the Angular forms connection.
 */
@Directive()
abstract class CheckedControl extends FormControlBase<boolean> {
  /** Two-way bindable: `[(checked)]`. */
  readonly checked = model(false);
  /** Native `name`, for forms that are submitted the classic way. */
  readonly name = input<string>();
  /** Native `value`: what a form submits while it is checked. Default: `on`. */
  readonly value = input<string>();
  /** The browser does not submit the form while it is not checked. */
  readonly required = input(false, { transform: booleanAttribute });
  /** On the input itself, for a `<label for>` elsewhere. */
  readonly id = input<string>();
  /** Accessible name, for when there is no text in it: in a table, for example. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: 'aria-describedby' });

  protected change(input: HTMLInputElement): void {
    this.checked.set(input.checked);
    this.onChange(input.checked);
    // The app may have taken it back: then no signal changed, and the browser still shows the click.
    input.checked = this.checked();
  }

  writeValue(checked: boolean | null): void {
    this.checked.set(!!checked);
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
  host: { class: 'inline-flex', '[attr.id]': 'null', '[attr.aria-label]': 'null', '[attr.aria-describedby]': 'null' },
  template: `
    <label [class]="styles.root()">
      <input
        type="checkbox"
        [class]="styles.input()"
        [attr.id]="id()"
        [attr.name]="name()"
        [attr.value]="value()"
        [required]="required()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-describedby]="ariaDescribedBy()"
        [checked]="checked()"
        [indeterminate]="indeterminate()"
        [disabled]="isDisabled()"
        (change)="change($any($event.target))"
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
  host: { class: 'inline-flex', '[attr.id]': 'null', '[attr.aria-label]': 'null', '[attr.aria-describedby]': 'null' },
  template: `
    <label [class]="styles.root()">
      <input
        type="checkbox"
        role="switch"
        [class]="styles.input()"
        [attr.id]="id()"
        [attr.name]="name()"
        [attr.value]="value()"
        [required]="required()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-describedby]="ariaDescribedBy()"
        [checked]="checked()"
        [disabled]="isDisabled()"
        (change)="change($any($event.target))"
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
