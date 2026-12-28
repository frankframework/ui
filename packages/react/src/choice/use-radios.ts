'use client';

import { useId, useRef } from 'react';
import { useFormReset } from '../form-field/useFormReset.js';
import type { FormOwnerProps } from '../native-props.js';
import { useControlled } from '../use-controlled.js';

export interface RadiosProps<Value extends string> extends FormOwnerProps {
  options: readonly { value: Value; label: string; disabled?: boolean }[];
  /** Selected value (controlled). Null: none. */
  value?: Value | null;
  defaultValue?: Value | null;
  onChange?: (value: Value) => void;
  /** Default: a generated one. */
  name?: string;
  disabled?: boolean;
}

/** Options as native radios. The browser moves between them with the arrow keys, because they share a name. */
export function useRadios<Value extends string>({
  options,
  value,
  defaultValue = null,
  onChange,
  name,
  form,
  disabled,
}: RadiosProps<Value>) {
  const generatedName = useId();
  const [current, select, setOwn] = useControlled(value, defaultValue, onChange);
  const first = useRef<HTMLInputElement>(null);
  useFormReset(first, form, () => {
    // A value of the app is left to the app.
    if (value !== undefined || current === defaultValue) return;
    if (defaultValue !== null) select(defaultValue);
    else setOwn(null);
  });
  return options.map((option, index) => ({
    option,
    input: {
      ref: index === 0 ? first : undefined,
      type: 'radio',
      form,
      name: name ?? generatedName,
      value: option.value,
      checked: option.value === current,
      disabled: disabled || option.disabled,
      onChange: () => select(option.value),
    },
  }));
}
