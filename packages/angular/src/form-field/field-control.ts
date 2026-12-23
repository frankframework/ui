import { booleanAttribute, computed, Directive, inject, input } from '@angular/core';
import { FfFormField } from './form-field';

/**
 * Connects a control to the form field around it. What is written on the element itself (`id`, `aria-describedby`,
 * `aria-invalid`) is kept: inside a field the field's id wins (so the label stays connected), descriptions are
 * combined, and the control is invalid when either says so. Internal.
 */
@Directive({
  host: {
    '[attr.id]': 'controlId()',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.aria-invalid]': 'invalid()',
    '[attr.aria-required]': 'required()',
  },
})
export class FfFieldControl {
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
