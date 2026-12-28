'use client';

import type { ComponentProps } from 'react';
import { timeField } from '@frankframework/ui-styles/internal';
import type { TextValueProps } from '../text-field/TextInput.js';
import { useFieldControlProps } from '../form-field/FormField.js';

export type TimeFieldProps = Omit<ComponentProps<'input'>, 'type' | keyof TextValueProps> & TextValueProps;

/**
 * A time of day: the browser's own time input (`HH:mm`, or with `step` seconds), styled like the text input. Every
 * native attribute works (`min`, `max`, `step`, `name`, `required`), and so do forms. The browser handles the keys
 * and screen readers, the same in React and Angular. The value is text (`14:30`), and `''` when it is empty or half filled.
 */
export function TimeField({ className, onChange, ...props }: TimeFieldProps) {
  return (
    <input
      {...useFieldControlProps(props)}
      type="time"
      className={timeField({ class: className })}
      onChange={(event) => onChange?.(event.target.value)}
    />
  );
}
