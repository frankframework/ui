import { Minus, Plus } from 'lucide-react';
import { Button as AriaButton, Group, Input, NumberField as AriaNumberField } from 'react-aria-components';
import { numberField } from '@frankframework/ui-styles';
import { useFormField } from '../form-field/FormField.js';

export interface NumberFieldProps {
  /** The number (controlled). `NaN` when empty. */
  value?: number;
  defaultValue?: number;
  /** Called when the number is committed: on blur, Enter, or a step with the keys or buttons. */
  onChange?: (value: number) => void;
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
  id?: string;
  className?: string;
}

/**
 * A number, typed or stepped. Behaviour from React Aria: the input is a spin button; Up and Down step, Page Up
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
  id,
  className,
  ...aria
}: NumberFieldProps) {
  // Inside a FormField: labelled, described and marked invalid by the field.
  const field = useFormField();
  const styles = numberField({ invalid: field?.invalid, disabled });
  return (
    <AriaNumberField
      {...aria}
      id={id}
      aria-labelledby={field?.labelId}
      aria-describedby={field?.describedBy}
      isInvalid={field?.invalid}
      isRequired={field?.required}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={min}
      maxValue={max}
      step={step}
      formatOptions={formatOptions}
      isDisabled={disabled}
      className={className}
    >
      <Group className={styles.group()}>
        <Input id={field?.controlId} placeholder={placeholder} className={styles.input()} />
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
