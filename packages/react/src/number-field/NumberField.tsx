'use client';

import type { Ref } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Button as AriaButton, Group, Input, NumberField as AriaNumberField } from 'react-aria-components';
import { numberField } from '@frankframework/ui-styles/internal';
import { fieldAria, useFormField } from '../form-field/FormField.js';
import type { ControlFocusProps } from '../form-field/focus-handlers.js';
import { useMessages } from '../messages/Messages.js';
import type { AriaLabelling, AriaNativeProps, FormOwnerProps } from '../native-props.js';

export interface NumberFieldProps extends AriaNativeProps, AriaLabelling, FormOwnerProps, ControlFocusProps {
  /** The number (controlled); null when empty. */
  value?: number | null;
  defaultValue?: number | null;
  /** Called when the number is committed: on blur, Enter, or a step with the keys or buttons. Null when empty. */
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** Default: 1. Typed numbers are rounded to a step when committed. */
  step?: number;
  /** How the number shows, as for `Intl.NumberFormat`: `{ style: 'percent' }`, `{ maximumFractionDigits: 2 }`. */
  formatOptions?: Intl.NumberFormatOptions;
  placeholder?: string;
  disabled?: boolean;
  /** Accessible name, needed outside a FormField. */
  'aria-label'?: string;
  /** Submits the number with a native form. */
  name?: string;
  /** The input, to focus it. */
  ref?: Ref<HTMLInputElement>;
  className?: string;
}

/**
 * A number, typed or stepped. Behaviour from React Aria: the input is a text box, not a spin button; Up and Down step, Page Up
 * and Page Down step by ten, Home and End go to the minimum and maximum; the − and + buttons do the same with the
 * pointer and are not in the Tab order. Typing is free; the number is parsed, clamped and rounded to a step when
 * the field is left or Enter is pressed. Shared with Angular (ADR 0003).
 *
 * ```tsx
 * <FormField label="Replicas"><NumberField min={0} max={10} defaultValue={2} /></FormField>
 * ```
 */
export function NumberField({
  value,
  defaultValue,
  onChange,
  min,
  max,
  step,
  formatOptions,
  placeholder,
  disabled,
  ref,
  className,
  ...props
}: NumberFieldProps) {
  // Inside a FormField: labelled, described and marked invalid by the field.
  const field = useFormField();
  const messages = useMessages();
  const name = props['aria-label'] ?? field?.label ?? '';
  const styles = numberField({ invalid: field?.invalid, disabled });
  return (
    <AriaNumberField
      {...props}
      decrementAriaLabel={messages.decrease(name)}
      incrementAriaLabel={messages.increase(name)}
      {...fieldAria(field, props)}
      isInvalid={field?.invalid}
      isRequired={field?.required}
      // Only marks it as required: native validation would stop the form without saying why.
      validationBehavior="aria"
      // React Aria's empty number is NaN.
      value={value === null ? NaN : value}
      defaultValue={defaultValue ?? undefined}
      onChange={(number) => onChange?.(Number.isNaN(number) ? null : number)}
      minValue={min}
      maxValue={max}
      step={step}
      formatOptions={formatOptions}
      isDisabled={disabled}
      className={className}
    >
      <Group className={styles.group()}>
        <Input ref={ref} id={field?.controlId} placeholder={placeholder} className={styles.input()} />
        <AriaButton slot="decrement" className={styles.button()}>
          <Minus aria-hidden="true" />
        </AriaButton>
        <AriaButton slot="increment" className={styles.button()}>
          <Plus aria-hidden="true" />
        </AriaButton>
      </Group>
    </AriaNumberField>
  );
}
