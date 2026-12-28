import { Directive, computed, input } from '@angular/core';
import { mergeClasses, textarea, textInput, timeField } from '@frankframework/ui-styles/internal';
import { FfFieldControl } from '../form-field/field-control';

/*
 * Directives, not components: a component replaces the element's content with its template,
 * which would wipe a textarea's initial text.
 */

/**
 * Text input: a native `<input>` with the design-system styles. Spec: design-system/components/text-input.md
 *
 * ```html
 * <input ff-input formControlName="name" placeholder="my-app" />
 * ```
 */
@Directive({
  selector: 'input[ff-input]',
  host: { '[class]': 'hostClasses()' },
})
export class FfTextInput extends FfFieldControl {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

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
  host: { '[class]': 'hostClasses()' },
})
export class FfTextarea extends FfFieldControl {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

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
  host: { '[class]': 'hostClasses()' },
})
export class FfTimeField extends FfFieldControl {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  protected readonly classes = timeField();
}
