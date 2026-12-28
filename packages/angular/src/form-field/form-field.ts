import { booleanAttribute, Component, computed, input, effect, inject, untracked } from '@angular/core';
import { LucideCircleExclamationPoint } from '@lucide/angular';
import { mergeClasses, announce, formField } from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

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
 * Disabled styling follows the control, also when an Angular form disables it. One control per field: every input,
 * select, slider, radio group and segmented control here. Checkbox and toggle have a label of their own.
 */
@Component({
  selector: 'ff-form-field',
  imports: [LucideCircleExclamationPoint],
  host: { '[class]': 'hostClasses()' },
  templateUrl: './form-field.html',
})
export class FfFormField {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  readonly label = input.required<string>();
  /** Help text below the control. Replaced by `error` when there is one. */
  readonly help = input<string>();
  /** Error message. When set, the field and its control show the error state. */
  readonly error = input<string | null>();
  /** Shows the required marker and marks the control as required for assistive technology. */
  readonly required = input(false, { transform: booleanAttribute });

  private readonly id = `ff-field-${nextId++}`;
  /** Read by the control inside. */
  readonly controlId = `${this.id}-control`;
  readonly messageId = `${this.id}-message`;
  readonly labelId = `${this.id}-label`;

  readonly invalid = computed(() => !!this.error());
  protected readonly message = computed(() => this.error() || this.help());
  /** The control's `aria-describedby`: only when there is a message to point at. */
  readonly describedBy = computed(() => (this.message() ? this.messageId : null));
  protected readonly styles = computed(() => formField({ invalid: this.invalid() }));

  constructor() {
    // An error that comes later is read out: focus is often elsewhere by then. Not the ones the page starts with.
    const messages = inject(FF_MESSAGES);
    let first = true;
    effect(() => {
      const error = this.error();
      if (error && !first) announce(untracked(messages).fieldError(untracked(this.label), error));
      first = false;
    });
  }

  /**
   * A label only focuses inputs and textareas by itself. Other controls are focused here: a select's trigger,
   * without clicking it (that would open it); in a group (radios, a slider) the checked or else the first input.
   */
  protected focusControl(event: MouseEvent): void {
    const control = (event.currentTarget as HTMLElement).ownerDocument.getElementById(this.controlId);
    if (control && !(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)) {
      event.preventDefault();
      const input = control.querySelector<HTMLElement>('input:checked') ?? control.querySelector<HTMLElement>('input');
      (control.matches('[role=group], [role=radiogroup]') && input ? input : control).focus();
    }
  }
}
