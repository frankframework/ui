import { Component, ElementRef, forwardRef, inject, input, model, signal, viewChild, computed } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideEye, LucideEyeOff } from '@lucide/angular';
import { mergeClasses, inputGroup, passwordInput, textInput } from '@frankframework/ui-styles/internal';
import { FfFormField } from '../form-field/form-field';
import { FormControlBase } from '../forms/form-control';
import { FF_MESSAGES } from '../messages/messages';

/**
 * A text input with something before (`start`) or after it (`end`), inside its box: an icon, a unit, a small icon
 * button. Works in a form field. Screen readers do not connect the text around the input to it, so name the unit in the
 * label or the help too ("Timeout in ms").
 *
 * ```html
 * <ff-form-field label="Timeout in ms">
 *   <ff-input-group><input ff-input inputmode="numeric" /><ng-container end>ms</ng-container></ff-input-group>
 * </ff-form-field>
 * ```
 */
@Component({
  selector: 'ff-input-group',
  host: { '[class]': 'hostClasses()', '(click)': 'focusInput($event)' },
  template: `
    <span [class]="styles.start()"><ng-content select="[start]" /></span>
    <ng-content />
    <span [class]="styles.end()"><ng-content select="[end]" /></span>
  `,
})
export class FfInputGroup {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles.root(), this.hostClass()));

  protected readonly styles = inputGroup();

  /** The whole box is the field for the mouse: a click on the unit focuses the input. */
  protected focusInput(event: Event): void {
    if ((event.target as Element).closest('button, a, input')) return;
    (event.currentTarget as Element).querySelector('input')?.focus();
  }
}

/**
 * A password or token, with a button that shows it. Works with `[(value)]` and with Angular forms. Set `autocomplete`:
 * `current-password` to sign in, `new-password` for a new one, `off` for a token.
 *
 * ```html
 * <ff-form-field label="Token"><ff-password-input autocomplete="off" formControlName="token" /></ff-form-field>
 * ```
 */
@Component({
  selector: 'ff-password-input',
  imports: [LucideEye, LucideEyeOff],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfPasswordInput), multi: true }],
  host: { '[class]': 'hostClasses()', '[attr.aria-label]': 'null' },
  template: `
    <input
      #input
      spellcheck="false"
      autocapitalize="none"
      [attr.id]="field?.controlId"
      [attr.name]="name() ?? null"
      [attr.autocomplete]="autocomplete() ?? null"
      [attr.placeholder]="placeholder() ?? null"
      [attr.aria-label]="ariaLabel() ?? null"
      [attr.aria-describedby]="field?.describedBy()"
      [attr.aria-invalid]="field?.invalid() || null"
      [attr.aria-required]="field?.required() || null"
      [type]="shown() ? 'text' : 'password'"
      [disabled]="isDisabled()"
      [value]="value()"
      [class]="inputClasses"
      (input)="change(input.value)"
      (blur)="onTouched()"
    />
    <span [class]="styles.end()">
      <button
        type="button"
        [attr.aria-label]="messages().showPassword"
        [attr.aria-pressed]="shown()"
        [disabled]="isDisabled()"
        [class]="styles.toggle()"
        (click)="shown.set(!shown())"
      >
        @if (shown()) {
          <svg lucideEyeOff aria-hidden="true"></svg>
        } @else {
          <svg lucideEye aria-hidden="true"></svg>
        }
      </button>
    </span>
  `,
})
export class FfPasswordInput extends FormControlBase<string> {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles.root(), this.hostClass()));

  /** The password. Two-way bindable: `[(value)]`. */
  readonly value = model('');
  readonly placeholder = input<string>();
  /** `current-password`, `new-password`, or `off` for a token. */
  readonly autocomplete = input<string>();
  /** Submits the password with a native form. */
  readonly name = input<string>();
  /** Accessible name, needed outside a form field. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly field = inject(FfFormField, { optional: true });
  protected readonly shown = signal(false);
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');
  protected readonly styles = passwordInput();
  protected readonly inputClasses = textInput();

  protected change(value: string): void {
    this.value.set(value);
    this.onChange(value);
    // The app may have taken it back: then no signal changed, and the browser still shows what was typed.
    const input = this.input().nativeElement;
    if (input.value !== this.value()) input.value = this.value();
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }
}
