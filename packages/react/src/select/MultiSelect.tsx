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
} from 'react-aria-components';
import { chosenLabels, multiSelect } from '@frankframework/ui-styles/internal';
import { useFormField } from '../form-field/FormField.js';
import { useMessages } from '../messages/Messages.js';
import type { AriaNativeProps } from '../native-props.js';
import type { SelectOption } from './Select.js';

export interface MultiSelectProps extends AriaNativeProps {
  options: SelectOption[];
  /** Selected values (controlled). */
  value?: string[];
  /** Initially selected values (uncontrolled). */
  defaultValue?: string[];
  /** The selected values, in the order of the options. */
  onChange?: (value: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Submits every selected value with a native form, under this name. */
  name?: string;
  /** The button that opens the list, to focus it. */
  ref?: Ref<HTMLButtonElement>;
  /** Accessible name, required when there is no visible label. */
  'aria-label'?: string;
  className?: string;
}

/**
 * Choose any number of options from a list. It stays open while choosing; Escape, Tab or a click outside closes it. The
 * field shows the chosen labels. For a few options that fit on the page, use Checkboxes.
 *
 * ```tsx
 * <FormField label="Events">
 *   <MultiSelect options={events} value={chosen} onChange={setChosen} />
 * </FormField>
 * ```
 */
export function MultiSelect({
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  ref,
  className,
  ...props
}: MultiSelectProps) {
  // Inside a FormField: labelled, described and marked invalid by the field.
  const field = useFormField();
  const messages = useMessages();
  return (
    <AriaSelect
      {...props}
      selectionMode="multiple"
      aria-labelledby={field?.labelId}
      aria-describedby={field?.describedBy}
      isInvalid={field?.invalid}
      isRequired={field?.required}
      // Only marks it as required: native validation would stop the form without saying why.
      validationBehavior="aria"
      className={multiSelect().root({ class: className })}
      placeholder={placeholder ?? messages.multiSelectPlaceholder}
      isDisabled={disabled}
      value={value}
      defaultValue={defaultValue}
      onChange={(keys) => {
        const chosen = new Set(keys.map(String));
        onChange?.(options.map((option) => option.value).filter((option) => chosen.has(option)));
      }}
    >
      {({ isOpen }) => {
        const styles = multiSelect({ open: isOpen, disabled, invalid: field?.invalid });
        return (
          <>
            <AriaButton ref={ref} id={field?.controlId} className={styles.trigger()}>
              <SelectValue className={({ isPlaceholder }) => styles.value({ placeholder: isPlaceholder })}>
                {({ isPlaceholder, defaultChildren, state }) =>
                  isPlaceholder
                    ? defaultChildren
                    : chosenLabels(options, [...state.selectionManager.selectedKeys].map(String))
                }
              </SelectValue>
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
                    {({ isSelected, isDisabled }) => (
                      <>
                        <span aria-hidden="true" className={styles.box({ selected: isSelected, disabled: isDisabled })}>
                          {isSelected && <Check />}
                        </span>
                        {option.label}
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
