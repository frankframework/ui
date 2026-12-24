import { computed, Directive, inject, input } from '@angular/core';
import { FfFormField } from './form-field';

let nextId = 0;

/**
 * One of the fields of a control that has two (a date and a time). It is wired up like the control of a form field, with
 * a name of its own: to the control on this element it is the form field. Internal.
 */
@Directive({
  selector: '[ff-field-part]',
  exportAs: 'ffFieldPart',
  providers: [{ provide: FfFormField, useExisting: FieldPart }],
})
export class FieldPart implements Pick<
  FfFormField,
  'label' | 'controlId' | 'labelId' | 'describedBy' | 'invalid' | 'required'
> {
  private readonly field = inject(FfFormField, { optional: true, skipSelf: true });
  private readonly id = `ff-field-part-${nextId++}`;

  readonly label = input.required<string>({ alias: 'ff-field-part' });
  /** The element that says what is wrong, while something is. */
  readonly problemId = input<string | null>(null);

  readonly controlId = this.id;
  /** The template around it puts the label in a hidden element with this id. */
  readonly labelId = `${this.id}-label`;
  readonly describedBy = computed(
    () => [this.field?.describedBy(), this.problemId()].filter(Boolean).join(' ') || null,
  );
  readonly invalid = computed(() => !!this.field?.invalid() || !!this.problemId());
  readonly required = computed(() => !!this.field?.required()) as FfFormField['required'];
}
