'use client';

import type { ComponentProps } from 'react';
import { textarea, textInput } from '@frankframework/ui-styles/internal';
import { useFieldControlProps } from '../form-field/FormField.js';

/** The text of a control: `''` when it is empty. */
export interface TextValueProps {
  /** The text (controlled). */
  value?: string;
  defaultValue?: string;
  /** The new text, not the event. */
  onChange?: (value: string) => void;
}

export interface TextInputProps extends Omit<ComponentProps<'input'>, keyof TextValueProps>, TextValueProps {}

/**
 * Text input: a native `<input>` with the design-system styles. Spec: design-system/components/text-input.md
 * Inside a FormField it is connected to the label and message automatically.
 *
 * ```tsx
 * <FormField label="Name"><TextInput value={name} onChange={setName} /></FormField>
 * ```
 *
 * `onChange` gets the text, as on every form control here. So react-hook-form's `{...register('name')}`, which wants the
 * event, does not fit: use its `<Controller>`, with `<TextInput {...field} />`.
 */
export function TextInput({ className, onChange, ...props }: TextInputProps) {
  return (
    <input
      {...useFieldControlProps(props)}
      className={textInput({ class: className })}
      onChange={(event) => onChange?.(event.target.value)}
    />
  );
}

export interface TextareaProps extends Omit<ComponentProps<'textarea'>, keyof TextValueProps>, TextValueProps {}

/**
 * Textarea: a native `<textarea>` with the design-system styles. Spec: design-system/components/textarea.md
 * Inside a FormField it is connected to the label and message automatically. `onChange` gets the text.
 */
export function Textarea({ className, onChange, ...props }: TextareaProps) {
  return (
    <textarea
      {...useFieldControlProps(props)}
      className={textarea({ class: className })}
      onChange={(event) => onChange?.(event.target.value)}
    />
  );
}
