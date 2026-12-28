'use client';

import { createContext, use, useEffect, useId, useRef, type MouseEvent, type ReactNode } from 'react';
import { CircleExclamationPoint } from 'lucide-react';
import { announce, formField } from '@frankframework/ui-styles/internal';
import type { AriaLabelling, NativeProps } from '../native-props.js';
import { useMessages } from '../messages/Messages.js';

interface FieldContextValue {
  label: string;
  controlId: string;
  labelId: string;
  describedBy: string | undefined;
  invalid: boolean;
  required: boolean;
  /** The control is one of two in another control, which then takes care of the form. */
  isPart?: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

export interface FormFieldProps extends NativeProps<'div'> {
  label: string;
  /** Help text below the control. Replaced by `error` when there is one. */
  help?: string;
  /** Error message. When set, the field and its control show the error state. */
  error?: string | null;
  /** Shows the required marker and marks the control as required for assistive technology. */
  required?: boolean;
  /**
   * One control: TextInput, InputGroup, PasswordInput, Textarea, Search, Select, MultiSelect, ComboBox, NumberField, DatePicker, TimeField, Slider,
   * RadioGroup or SegmentedControl. DateTimePicker and DateRangePicker too. Checkbox and Toggle have a label of their own.
   */
  children: ReactNode;
}

/**
 * Label, required marker, help or error message around one control.
 * Spec: design-system/components/form-field.md
 *
 * ```tsx
 * <FormField label="Name" required help="Lowercase letters, numbers and dashes." error={nameError}>
 *   <TextInput value={name} onChange={setName} />
 * </FormField>
 * ```
 *
 * The control inside gets its id, `aria-describedby`, `aria-invalid` and `aria-required` from this field.
 * Disabled styling follows the control.
 */
export function FormField({ label, help, error, required = false, className, children, ...props }: FormFieldProps) {
  const id = useId();
  const controlId = `${id}-control`;
  const messageId = `${id}-message`;
  const labelId = `${id}-label`;
  const message = error || help;
  const invalid = !!error;
  const field = { label, controlId, labelId, describedBy: message ? messageId : undefined, invalid, required };
  const styles = formField({ invalid });

  // An error that comes later is read out: focus is often elsewhere by then. Not the ones the page starts with.
  const messages = useMessages();
  const shownError = useRef(error);
  useEffect(() => {
    if (error && error !== shownError.current) announce(messages.fieldError(label, error));
    shownError.current = error;
  }, [error, label, messages]);

  return (
    <div {...props} className={styles.root({ class: className })}>
      <div className={styles.labelRow()}>
        {/* Labels are not focusable; the keyboard reaches the control itself. */}
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
        <label id={labelId} htmlFor={controlId} className={styles.label()} onClick={focusControl}>
          {label}
        </label>
        {required && (
          <span className={styles.required()} aria-hidden="true">
            *
          </span>
        )}
      </div>

      <div className={styles.control()}>
        <FieldContext value={field}>{children}</FieldContext>
        {invalid && <CircleExclamationPoint className={styles.errorIcon()} aria-hidden="true" />}
      </div>

      {message && (
        <p id={messageId} className={styles.message()}>
          {message}
        </p>
      )}
    </div>
  );
}

/**
 * A label only focuses inputs and textareas by itself. Other controls are focused here: a select's trigger, without
 * clicking it (that would open it); in a group (radios, a slider) the checked or else the first input.
 */
function focusControl(event: MouseEvent<HTMLLabelElement>) {
  const control = event.currentTarget.htmlFor && document.getElementById(event.currentTarget.htmlFor);
  if (control && !(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)) {
    event.preventDefault();
    const input = control.querySelector<HTMLElement>('input:checked') ?? control.querySelector<HTMLElement>('input');
    (control.matches('[role=group], [role=radiogroup]') && input ? input : control).focus();
  }
}

/**
 * One of the fields of a control that has two (a date and a time). It is wired up like the control of a form field, with
 * a name of its own. Internal.
 */
export function FieldPart({ label, problemId, children }: { label: string; problemId?: string; children: ReactNode }) {
  const field = use(FieldContext);
  const id = useId();
  const part: FieldContextValue = {
    label,
    controlId: `${id}-part`,
    labelId: `${id}-part-label`,
    describedBy: ids(field?.describedBy, problemId),
    invalid: !!field?.invalid || !!problemId,
    required: !!field?.required,
    isPart: true,
  };
  return (
    <FieldContext value={part}>
      <span id={part.labelId} hidden>
        {label}
      </span>
      {children}
    </FieldContext>
  );
}

/** The form field around a control, or null. For controls that wire themselves up, like Select. */
export function useFormField() {
  return use(FieldContext);
}

/**
 * Props for a control inside a form field. Props set on the control itself are kept: inside a field the
 * field's id wins (so the label stays connected), descriptions are combined, and the control is invalid
 * when either says so. Outside a field the props pass through unchanged.
 */
export function useFieldControlProps<P extends FieldControlProps>(props: P): P {
  const field = use(FieldContext);
  if (!field) return props;
  return {
    ...props,
    id: field.controlId,
    'aria-describedby': ids(field.describedBy, props['aria-describedby']),
    'aria-invalid': field.invalid || isTrue(props['aria-invalid']) || undefined,
    'aria-required': field.required || props['aria-required'],
  };
}

/**
 * `aria-labelledby` and `aria-describedby` for a control that wires itself up: those of the field first, then the app's
 * own. Internal.
 */
export function fieldAria(field: FieldContextValue | null, own: AriaLabelling): AriaLabelling {
  return {
    'aria-labelledby': ids(field?.labelId, own['aria-labelledby']),
    'aria-describedby': ids(field?.describedBy, own['aria-describedby']),
  };
}

/** Ids for an ARIA attribute, or `undefined` when there are none. */
function ids(...parts: (string | undefined)[]): string | undefined {
  return parts.filter(Boolean).join(' ') || undefined;
}

interface FieldControlProps {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling';
  'aria-required'?: boolean | 'true' | 'false';
}

function isTrue(value: FieldControlProps['aria-invalid']): boolean {
  return value === true || value === 'true';
}
