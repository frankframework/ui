'use client';

import type { MouseEvent, ReactNode } from 'react';
import { inputGroup } from '@frankframework/ui-styles/internal';
import type { NativeProps } from '../native-props.js';

export interface InputGroupProps extends NativeProps<'div'> {
  /** Before the text: an icon, or text like "https://". */
  start?: ReactNode;
  /** After the text: a unit like "ms", or a small IconButton. */
  end?: ReactNode;
  /** One TextInput. */
  children: ReactNode;
}

/**
 * A text input with something before or after it, inside its box. Works in a FormField. Screen readers do not connect the
 * text around the input to it, so name the unit in the label or the help too ("Timeout in ms").
 *
 * ```tsx
 * <FormField label="Timeout in ms">
 *   <InputGroup end="ms"><TextInput inputMode="numeric" /></InputGroup>
 * </FormField>
 * ```
 */
export function InputGroup({ start, end, className, onClick, children, ...props }: InputGroupProps) {
  const styles = inputGroup();
  return (
    // The whole box is the field for the mouse: a click on the unit focuses the input. The keyboard is there already.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      className={styles.root({ class: className })}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        focusInput(event);
      }}
    >
      {start && <span className={styles.start()}>{start}</span>}
      {children}
      {end && <span className={styles.end()}>{end}</span>}
    </div>
  );
}

function focusInput(event: MouseEvent<HTMLDivElement>) {
  if (!(event.target as Element).closest('button, a, input')) event.currentTarget.querySelector('input')?.focus();
}
