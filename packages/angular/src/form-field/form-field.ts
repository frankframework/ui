import { booleanAttribute, Component, computed, input } from '@angular/core';
import { LucideCircleExclamationPoint } from '@lucide/angular';
import { formField } from '@frankframework/ui-styles';

let nextId = 0;

/**
 * Label, required marker, help or error message around one control.
 * Spec: design-system/components/form-field.md
 *
 * ```html
 * <ff-form-field label="Name" required help="Lowercase letters, numbers and dashes." [error]="nameError()">
 *   <input ff-input formControlName="name" />
 * </ff-form-field>
 * ```
 *
 * The control inside gets its id, `aria-describedby`, `aria-invalid` and `aria-required` from this field.
 * Disabled styling follows the control, also when an Angular form disables it.
 */
@Component({
  selector: 'ff-form-field',
  imports: [LucideCircleExclamationPoint],
  host: { '[class]': 'styles().root()' },
  templateUrl: './form-field.html',
})
export class FfFormField {
  readonly label = input.required<string>();
  /** Help text below the control. Replaced by `error` when there is one. */
  readonly help = input<string>();
  /** Error message. When set, the field and its control show the error state. */
  readonly error = input<string | null>();
  /** Shows the required marker and marks the control as required for assistive technology. */
  readonly required = input(false, { transform: booleanAttribute });

  private readonly id = `ff-field-${nextId++}`;
  /** Read by the control inside (ff-input, ff-textarea, ff-select). */
  readonly controlId = `${this.id}-control`;
  readonly messageId = `${this.id}-message`;
  readonly labelId = `${this.id}-label`;

  readonly invalid = computed(() => !!this.error());
  protected readonly message = computed(() => this.error() || this.help());
  /** The control's `aria-describedby`: only when there is a message to point at. */
  readonly describedBy = computed(() => (this.message() ? this.messageId : null));
  protected readonly styles = computed(() => formField({ invalid: this.invalid() }));

  /**
   * A label only focuses inputs and textareas by itself. For other controls (a select's trigger) it focuses
   * them here, without clicking them: clicking the label should not open a select.
   */
  protected focusControl(event: MouseEvent): void {
    const control = (event.currentTarget as HTMLElement).ownerDocument.getElementById(this.controlId);
    if (control && !(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)) {
      event.preventDefault();
      control.focus();
    }
  }
}
