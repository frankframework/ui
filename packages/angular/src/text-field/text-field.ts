import { booleanAttribute, computed, Directive, inject, input } from '@angular/core';
import { textarea, textInput, timeField } from '@frankframework/ui-styles';
import { FfFormField } from '../form-field/form-field';

/*
 * Directives, not components: a component replaces the element's content with its template,
 * which would wipe a textarea's initial text.
 */

/**
 * Inputs and host bindings shared by FfTextInput and FfTextarea. They connect the native control to the
 * form field around it. Attributes written on the element itself (`id`, `aria-describedby`, `aria-invalid`)
 * are kept: inside a field the field's id wins (so the label stays connected), descriptions are combined,
 * and the control is invalid when either says so.
 */
@Directive()
abstract class FieldControl {
  private readonly field = inject(FfFormField, { optional: true });

  readonly id = input<string>();
  // These keep their native attribute names, so `aria-describedby` and `aria-invalid` on the element still work.
  // eslint-disable-next-line @angular-eslint/no-input-rename
  readonly ariaDescribedBy = input<string>(undefined, { alias: 'aria-describedby' });
  readonly ariaInvalid = input<boolean, unknown>(false, { alias: 'aria-invalid', transform: booleanAttribute });

  protected readonly controlId = computed(() => this.field?.controlId ?? this.id() ?? null);
  protected readonly describedBy = computed(
    () => [this.field?.describedBy(), this.ariaDescribedBy()].filter(Boolean).join(' ') || null,
  );
  protected readonly invalid = computed(() => (this.field?.invalid() || this.ariaInvalid() ? 'true' : null));
  protected readonly required = computed(() => (this.field?.required() ? 'true' : null));
}

const host = {
  '[attr.id]': 'controlId()',
  '[attr.aria-describedby]': 'describedBy()',
  '[attr.aria-invalid]': 'invalid()',
  '[attr.aria-required]': 'required()',
};

/**
 * Text input: a native `<input>` with the design-system styles. Spec: design-system/components/text-input.md
 *
 * ```html
 * <input ff-input formControlName="name" placeholder="my-app" />
 * ```
 */
@Directive({
  selector: 'input[ff-input]',
  host: { ...host, '[class]': 'classes' },
})
export class FfTextInput extends FieldControl {
  protected readonly classes = textInput();
}

/**
 * Textarea: a native `<textarea>` with the design-system styles. Spec: design-system/components/textarea.md
 *
 * ```html
 * <textarea ff-textarea formControlName="note"></textarea>
 * ```
 */
@Directive({
  selector: 'textarea[ff-textarea]',
  host: { ...host, '[class]': 'classes' },
})
export class FfTextarea extends FieldControl {
  protected readonly classes = textarea();
}

/**
 * A time of day: the browser's own time input (`HH:mm`, or with `step` seconds), styled like the text input. Every
 * native attribute and Angular forms work; the browser handles the keys and screen readers, as in React.
 *
 * ```html
 * <input type="time" ff-time-field formControlName="at" />
 * ```
 */
@Directive({
  selector: 'input[type=time][ff-time-field]',
  host: { ...host, '[class]': 'classes' },
})
export class FfTimeField extends FieldControl {
  protected readonly classes = timeField();
}
