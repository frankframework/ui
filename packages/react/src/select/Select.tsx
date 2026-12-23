'use client';

import type { Ref } from 'react';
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
import { select } from '@frankframework/ui-styles/internal';
import { useFormField } from '../form-field/FormField.js';
import { useMessages } from '../messages/Messages.js';
import type { AriaNativeProps } from '../native-props.js';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends AriaNativeProps {
  options: SelectOption[];
  /** Selected value (controlled). */
  value?: string | null;
  /** Initially selected value (uncontrolled). */
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Submits the value with a native form. */
  name?: string;
  /** The button that opens the list, to focus it. */
  ref?: Ref<HTMLButtonElement>;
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
  placeholder,
  disabled,
  ref,
  className,
  ...props
}: SelectProps) {
  // Inside a FormField: labelled, described and marked invalid by the field.
  const field = useFormField();
  const messages = useMessages();
  return (
    <AriaSelect
      {...props}
      aria-labelledby={field?.labelId}
      aria-describedby={field?.describedBy}
      isInvalid={field?.invalid}
      isRequired={field?.required}
      // Only marks it as required: native validation would stop the form without saying why.
      validationBehavior="aria"
      className={select().root({ class: className })}
      placeholder={placeholder ?? messages.selectPlaceholder}
      isDisabled={disabled}
      selectedKey={value}
      defaultSelectedKey={defaultValue ?? undefined}
      onSelectionChange={(key: Key | null) => onChange?.(key === null ? null : String(key))}
    >
      {({ isOpen }) => {
        const styles = select({ open: isOpen, disabled, invalid: field?.invalid });
        return (
          <>
            <AriaButton ref={ref} id={field?.controlId} className={styles.trigger()}>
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
