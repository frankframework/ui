'use client';

import { useId, useState } from 'react';
import { radio, radioGroup, segmentedControl } from '@frankframework/ui-styles/internal';
import { useFieldControlProps, useFormField } from '../form-field/FormField.js';
import type { NativeProps } from '../native-props.js';
import type { SelectOption } from '../select/Select.js';

export interface RadioGroupProps extends NativeProps<'div', 'onChange' | 'defaultValue'> {
  /** The choices: `{ value, label, disabled? }`, the same shape as Select options. */
  options: SelectOption[];
  /** Selected value (controlled). */
  value?: string | null;
  /** Initially selected value (uncontrolled). */
  defaultValue?: string | null;
  onChange?: (value: string) => void;
  /** Form field name. Default: a generated one (radios need a shared name for the arrow keys). */
  name?: string;
  disabled?: boolean;
  /** Accessible name of the group, needed outside a FormField. */
  'aria-label'?: string;
  /** Marks the group as required; a FormField does this itself. */
  'aria-required'?: boolean;
  /** Default: `vertical`. Not for SegmentedControl, which is always a row. */
  orientation?: 'horizontal' | 'vertical';
}

/** The options as native radios. The browser moves between them with the arrow keys, because they share a name. */
function useRadios({
  options,
  value,
  defaultValue = null,
  onChange,
  name,
  disabled,
}: Pick<RadioGroupProps, 'options' | 'value' | 'defaultValue' | 'onChange' | 'name' | 'disabled'>) {
  const generatedName = useId();
  const [ownValue, setOwnValue] = useState(defaultValue);
  const current = value === undefined ? ownValue : value;
  return options.map((option) => ({
    option,
    input: {
      type: 'radio',
      name: name ?? generatedName,
      value: option.value,
      checked: option.value === current,
      disabled: disabled || option.disabled,
      onChange: () => {
        setOwnValue(option.value);
        onChange?.(option.value);
      },
    },
  }));
}

/** Inside a FormField the group is labelled, described and marked invalid or required by the field. */
function useGroupProps(props: NativeProps<'div', 'onChange' | 'defaultValue'>) {
  const field = useFormField();
  return { role: 'radiogroup', 'aria-labelledby': field?.labelId, ...useFieldControlProps(props) };
}

/**
 * Pick one of a few options, all visible. Spec: design-system/components/radio-group.md and radio.md
 *
 * ```tsx
 * <RadioGroup aria-label="Environment" options={environments} value={env} onChange={setEnv} />
 * ```
 */
export function RadioGroup({
  options,
  value,
  defaultValue,
  onChange,
  name,
  disabled,
  orientation = 'vertical',
  className,
  ...props
}: RadioGroupProps) {
  const radios = useRadios({ options, value, defaultValue, onChange, name, disabled });
  const styles = radio();
  return (
    <div
      {...useGroupProps(props)}
      aria-orientation={orientation}
      className={radioGroup({ orientation, class: className })}
    >
      {radios.map(({ option, input }) => (
        <label key={option.value} className={styles.root()}>
          <input {...input} className={styles.input()} />
          <span className={styles.box()} aria-hidden="true" />
          {option.label}
        </label>
      ))}
    </div>
  );
}

export type SegmentedControlProps = Omit<RadioGroupProps, 'orientation'>;

/**
 * Pick one of two or three options, shown as segments. Spec: design-system/components/segmented-control.md
 * It is a radio group underneath: arrow keys move the selection.
 *
 * ```tsx
 * <SegmentedControl aria-label="Period" options={periods} value={period} onChange={setPeriod} />
 * ```
 */
export function SegmentedControl({
  options,
  value,
  defaultValue,
  onChange,
  name,
  disabled,
  className,
  ...props
}: SegmentedControlProps) {
  const radios = useRadios({ options, value, defaultValue, onChange, name, disabled });
  const styles = segmentedControl();
  return (
    <div {...useGroupProps(props)} className={styles.root({ class: className })}>
      {radios.map(({ option, input }) => (
        <label key={option.value} className={styles.segment()}>
          <input {...input} className={styles.input()} />
          {option.label}
        </label>
      ))}
    </div>
  );
}
