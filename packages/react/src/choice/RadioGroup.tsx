import { useId, useState } from 'react';
import { radio, radioGroup, segmentedControl } from '@frankframework/ui-styles';
import type { SelectOption } from '../select/Select.js';

export interface RadioGroupProps {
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
  /** Accessible name of the group. */
  'aria-label'?: string;
  'aria-labelledby'?: string;
  className?: string;
  /** Default: `vertical`. Not for SegmentedControl, which is always a row. */
  orientation?: 'horizontal' | 'vertical';
}

/**
 * State and native radios shared by RadioGroup and SegmentedControl.
 * The browser moves between the radios with the arrow keys, because they share a name.
 */
function useRadios({ value, defaultValue = null, onChange, name }: RadioGroupProps) {
  const generatedName = useId();
  const [ownValue, setOwnValue] = useState(defaultValue);
  const current = value === undefined ? ownValue : value;
  return {
    name: name ?? generatedName,
    isChecked: (option: SelectOption) => option.value === current,
    select: (option: SelectOption) => {
      setOwnValue(option.value);
      onChange?.(option.value);
    },
  };
}

/**
 * Pick one of a few options, all visible. Spec: design-system/components/radio-group.md and radio.md
 *
 * ```tsx
 * <RadioGroup aria-label="Environment" options={environments} value={env} onChange={setEnv} />
 * ```
 */
export function RadioGroup(props: RadioGroupProps) {
  const { options, disabled, orientation, className } = props;
  const radios = useRadios(props);
  const styles = radio();
  return (
    <div
      role="radiogroup"
      aria-label={props['aria-label']}
      aria-labelledby={props['aria-labelledby']}
      aria-orientation={orientation ?? 'vertical'}
      className={radioGroup({ orientation, class: className })}
    >
      {options.map((option) => (
        <label key={option.value} className={styles.root()}>
          <input
            type="radio"
            name={radios.name}
            value={option.value}
            checked={radios.isChecked(option)}
            disabled={disabled || option.disabled}
            onChange={() => radios.select(option)}
            className={styles.input()}
          />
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
export function SegmentedControl(props: SegmentedControlProps) {
  const { options, disabled, className } = props;
  const radios = useRadios(props);
  const styles = segmentedControl();
  return (
    <div
      role="radiogroup"
      aria-label={props['aria-label']}
      aria-labelledby={props['aria-labelledby']}
      className={styles.root({ class: className })}
    >
      {options.map((option) => (
        <label key={option.value} className={styles.segment()}>
          <input
            type="radio"
            name={radios.name}
            value={option.value}
            checked={radios.isChecked(option)}
            disabled={disabled || option.disabled}
            onChange={() => radios.select(option)}
            className={styles.input()}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
