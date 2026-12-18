import { Check, ChevronDown } from 'lucide-react';
import {
  Button as AriaButton,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
  type Key,
} from 'react-aria-components';
import { select } from '@frankframework/ui-styles';
import { useFormField } from '../form-field/FormField.js';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  /** Selected value (controlled). */
  value?: string | null;
  /** Initially selected value (uncontrolled). */
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  /** Accessible name, required when there is no visible label. */
  'aria-label'?: string;
  className?: string;
}

/**
 * Single-value select. Behaviour from React Aria, styles from @frankframework/ui-styles.
 * Spec: design-system/components/select.md
 */
export function Select({
  options,
  value,
  defaultValue,
  onChange,
  placeholder = 'Select an option',
  disabled,
  className,
  ...aria
}: SelectProps) {
  // Inside a FormField: labelled, described and marked invalid by the field.
  const field = useFormField();
  return (
    <AriaSelect
      {...aria}
      aria-labelledby={field?.labelId}
      aria-describedby={field?.describedBy}
      isInvalid={field?.invalid}
      isRequired={field?.required}
      className={select().root({ class: className })}
      placeholder={placeholder}
      isDisabled={disabled}
      selectedKey={value}
      defaultSelectedKey={defaultValue ?? undefined}
      onSelectionChange={(key: Key | null) => onChange?.(key === null ? null : String(key))}
    >
      {({ isOpen }) => {
        const styles = select({ open: isOpen, disabled, invalid: field?.invalid });
        return (
          <>
            <AriaButton id={field?.controlId} className={styles.trigger()}>
              <SelectValue className={({ isPlaceholder }) => styles.value({ placeholder: isPlaceholder })} />
              <ChevronDown className={styles.icon()} aria-hidden />
            </AriaButton>
            <Popover
              offset={4}
              placement="bottom start"
              className={styles.popup()}
              style={{ width: 'var(--trigger-width)' }}
            >
              <ListBox items={options} className={styles.list()}>
                {(option) => (
                  <ListBoxItem
                    id={option.value}
                    textValue={option.label}
                    isDisabled={option.disabled}
                    className={({ isFocused, isSelected, isDisabled }) =>
                      styles.option({ active: isFocused, selected: isSelected, disabled: isDisabled })
                    }
                  >
                    {({ isSelected }) => (
                      <>
                        {option.label}
                        {isSelected && <Check className={styles.check()} aria-hidden />}
                      </>
                    )}
                  </ListBoxItem>
                )}
              </ListBox>
            </Popover>
          </>
        );
      }}
    </AriaSelect>
  );
}
