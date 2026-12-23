'use client';

import type { ComponentProps } from 'react';
import { textarea, textInput } from '@frankframework/ui-styles/internal';
import { useFieldControlProps } from '../form-field/FormField.js';

/**
 * Text input: a native `<input>` with the design-system styles. Spec: design-system/components/text-input.md
 * Inside a FormField it is connected to the label and message automatically.
 */
export function TextInput({ className, ...props }: ComponentProps<'input'>) {
  return <input {...useFieldControlProps(props)} className={textInput({ class: className })} />;
}

/**
 * Textarea: a native `<textarea>` with the design-system styles. Spec: design-system/components/textarea.md
 * Inside a FormField it is connected to the label and message automatically.
 */
export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea {...useFieldControlProps(props)} className={textarea({ class: className })} />;
}
