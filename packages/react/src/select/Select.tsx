'use client';

import { Check } from 'lucide-react';
import { select } from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import { SelectFrame, type SelectBaseProps, type SelectOption } from './SelectFrame.js';

export type { SelectOption };

export interface SelectProps extends SelectBaseProps {
  /** Selected value (controlled). */
  value?: string | null;
  /** Initially selected value (uncontrolled). */
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  /** Submits the value with a native form. */
  name?: string;
}

/**
 * Single-value select. Behaviour from React Aria, styles from @frankframework/ui-styles.
 * Spec: design-system/components/select.md
 */
export function Select({ onChange, placeholder, ...props }: SelectProps) {
  const messages = useMessages();
  return (
    <SelectFrame<'single', ReturnType<typeof select>>
      {...props}
      recipe={select}
      placeholder={placeholder ?? messages.selectPlaceholder}
      onChange={(key) => onChange?.(key === null ? null : String(key))}
      renderOption={(option, { isSelected }, styles) => (
        <>
          {option.label}
          {isSelected && <Check className={styles.check()} aria-hidden />}
        </>
      )}
    />
  );
}
