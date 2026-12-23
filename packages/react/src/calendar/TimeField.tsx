'use client';

import type { ComponentProps } from 'react';
import { timeField } from '@frankframework/ui-styles/internal';
import { useFieldControlProps } from '../form-field/FormField.js';

export type TimeFieldProps = Omit<ComponentProps<'input'>, 'type'>;

/**
 * A time of day: the browser's own time input (`HH:mm`, or with `step` seconds), styled like the text input. Every
 * native attribute works (`min`, `max`, `step`, `name`, `required`), and so do forms. The browser handles the keys
 * and screen readers, the same in React and Angular.
 */
export function TimeField({ className, ...props }: TimeFieldProps) {
  return <input type="time" {...useFieldControlProps(props)} className={timeField({ class: className })} />;
}
