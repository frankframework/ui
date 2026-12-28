'use client';

import { useRef, type ReactNode, type Ref } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  Button as AriaButton,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
  type SelectProps as AriaSelectProps,
  type SelectValueProps,
} from 'react-aria-components';
import type { multiSelect, select } from '@frankframework/ui-styles/internal';
import { fieldAria, useFormField } from '../form-field/FormField.js';
import { useFormReset } from '../form-field/useFormReset.js';
import type { ControlFocusProps } from '../form-field/focus-handlers.js';
import type { AriaLabelling, AriaNativeProps, FormOwnerProps } from '../native-props.js';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/** The props that Select and MultiSelect share. */
export interface SelectBaseProps extends AriaNativeProps, AriaLabelling, FormOwnerProps, ControlFocusProps {
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  /** The button that opens the list, to focus it. */
  ref?: Ref<HTMLButtonElement>;
  /** Accessible name, required when there is no visible label. */
  'aria-label'?: string;
  className?: string;
}

type Selection<Mode extends 'single' | 'multiple'> = Pick<
  AriaSelectProps<SelectOption, Mode>,
  'selectionMode' | 'value' | 'defaultValue' | 'onChange'
>;

type SelectFrameProps<Mode extends 'single' | 'multiple', Styles> = SelectBaseProps &
  Selection<Mode> & {
    recipe: (state: { open?: boolean; disabled?: boolean; invalid?: boolean }) => Styles;
    /** What the field shows. Default: the label of the chosen option. */
    children?: SelectValueProps<SelectOption>['children'];
    /** An option in the list. */
    renderOption: (
      option: SelectOption,
      state: { isSelected: boolean; isDisabled: boolean },
      styles: Styles,
    ) => ReactNode;
  };

/** What Select and MultiSelect share: the field and the list that opens from it. Not exported. */
export function SelectFrame<
  Mode extends 'single' | 'multiple',
  Styles extends ReturnType<typeof select> | ReturnType<typeof multiSelect>,
>({ recipe, options, disabled, ref, className, children, renderOption, ...props }: SelectFrameProps<Mode, Styles>) {
  // Inside a FormField: labelled, described and marked invalid by the field.
  const field = useFormField();
  const root = useRef<HTMLDivElement>(null);
  // React Aria resets the choice; this puts it in its hidden select again.
  useFormReset(root, props.form);
  return (
    <AriaSelect<SelectOption, Mode>
      {...props}
      ref={root}
      {...fieldAria(field, props)}
      isInvalid={field?.invalid}
      isRequired={field?.required}
      // Only marks it as required: native validation would stop the form without saying why.
      validationBehavior="aria"
      className={recipe({}).root({ class: className })}
      isDisabled={disabled}
    >
      {({ isOpen }) => {
        const styles = recipe({ open: isOpen, disabled, invalid: field?.invalid });
        return (
          <>
            <AriaButton ref={ref} id={field?.controlId} className={styles.trigger()}>
              <SelectValue<SelectOption>
                className={({ isPlaceholder }) => styles.value({ placeholder: isPlaceholder })}
              >
                {children}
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
                    {(state) => renderOption(option, state, styles)}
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
