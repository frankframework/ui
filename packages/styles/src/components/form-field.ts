import { tv } from '../tv.js';

/**
 * Form field: label, required marker, the control, and a help or error message.
 * Spec: design-system/components/form-field.md
 *
 *   const styles = formField({ invalid });
 *   styles.root()  styles.labelRow()  styles.label()  styles.required()
 *   styles.control()   wraps the projected input; positions the error icon
 *   styles.errorIcon() styles.message()
 *
 * Disabled needs no variant: when the control inside is disabled (also by an Angular form),
 * `group-has-[…]` mutes the label and message. `aria-disabled` covers controls that are not native
 * form elements, like the Angular select's trigger.
 */
export const formField = tv({
  slots: {
    root: 'group/field flex flex-col gap-1.5',
    labelRow: 'flex items-center gap-1',
    label: 'text-body-strong text-primary group-has-[:disabled,[aria-disabled=true]]/field:text-muted',
    required: 'text-body-strong text-error-solid',
    control: 'relative',
    // Inside text inputs only, which are right in the field: textareas and selects have no error icon in the design, and
    // the other controls have a button or an icon of their own there.
    errorIcon: [
      'pointer-events-none absolute top-1/2 right-inset-sm hidden size-icon-md -translate-y-1/2 text-error-solid',
      '[input[aria-invalid=true]:not([type=time])~&]:block',
    ],
    message: 'text-body-small text-secondary group-has-[:disabled,[aria-disabled=true]]/field:text-muted',
  },
  variants: {
    invalid: {
      true: { message: 'text-error' },
    },
  },
});
