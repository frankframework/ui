'use client';

import { useContext, useEffect, useRef, type Key, type Ref, type RefObject } from 'react';
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  ComboBoxStateContext,
  Group,
  Input,
  ListBox,
  ListBoxItem,
  Popover,
} from 'react-aria-components';
import { Check, ChevronDown } from 'lucide-react';
import { combobox, matchesQuery } from '@frankframework/ui-styles/internal';
import { fieldAria, useFormField } from '../form-field/FormField.js';
import type { ControlFocusProps } from '../form-field/focus-handlers.js';
import { useMessages } from '../messages/Messages.js';
import type { AriaLabelling, AriaNativeProps, FormOwnerProps } from '../native-props.js';
import type { SelectOption } from '../select/Select.js';

/** What opened the list: typing (`input`), or the button or an arrow key (`manual`). */
type OpenedBy = 'focus' | 'input' | 'manual' | undefined;

export interface ComboBoxProps extends AriaNativeProps, AriaLabelling, FormOwnerProps, ControlFocusProps {
  options: SelectOption[];
  /** Value of the chosen option (controlled). */
  value?: string | null;
  /** Initially chosen value (uncontrolled). */
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Submits the chosen value with a native form. */
  name?: string;
  /** The input, to focus it. */
  ref?: Ref<HTMLInputElement>;
  /** Accessible name, required when there is no visible label. */
  'aria-label'?: string;
  className?: string;
}

/**
 * Type to filter a list of options, then pick one. Like a Select, for long lists.
 * Behaviour from React Aria, styles from @frankframework/ui-styles.
 *
 * Typing filters the list (label contains the text); the arrow keys or the chevron open the whole list.
 * While the list is open one option is highlighted; Enter or Tab picks it. Emptying the field clears the
 * choice and closes the list; Escape or leaving the field puts back the label of the chosen option.
 *
 * ```tsx
 * <FormField label="Application">
 *   <ComboBox options={applications} value={application} onChange={setApplication} />
 * </FormField>
 * ```
 */
export function ComboBox({
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  name,
  ref,
  className,
  ...props
}: ComboBoxProps) {
  // Inside a FormField: labelled, described and marked invalid by the field.
  const formField = useFormField();
  const aria = fieldAria(formField, props);
  const messages = useMessages();
  const openedBy = useRef<OpenedBy>(undefined);
  return (
    <AriaComboBox
      {...props}
      // React Aria submits it while disabled too; a native control does not.
      name={disabled ? undefined : name}
      // The field's label names the input by its id; next to a label of the app it has to be in aria-labelledby.
      aria-labelledby={props['aria-labelledby'] && aria['aria-labelledby']}
      aria-describedby={aria['aria-describedby']}
      isInvalid={formField?.invalid}
      isRequired={formField?.required}
      // Only marks it as required: native validation would stop the form without saying why.
      validationBehavior="aria"
      isDisabled={disabled}
      className={combobox().root({ class: className })}
      defaultItems={options}
      defaultFilter={(label, query) => matchesQuery(label, query)}
      selectedKey={value}
      defaultSelectedKey={defaultValue ?? undefined}
      onInputChange={() => (openedBy.current = 'input')}
      onOpenChange={(_isOpen, trigger) => (openedBy.current = trigger)}
      onSelectionChange={(key: Key | null) => onChange?.(key === null ? null : String(key))}
    >
      {({ isOpen }) => {
        const styles = combobox({ open: isOpen, disabled, invalid: formField?.invalid });
        return (
          <>
            {/* The list lines up with the group: the whole field, border included, as in Angular. */}
            <Group className={styles.field()}>
              <Input ref={ref} id={formField?.controlId} placeholder={placeholder} className={styles.input()} />
              <AriaButton aria-label={messages.showOptions} className={styles.button()}>
                <ChevronDown className={styles.icon()} aria-hidden />
              </AriaButton>
            </Group>
            <HighlightOption openedBy={openedBy} />
            <Popover
              offset={4}
              placement="bottom start"
              className={styles.popup()}
              style={{ width: 'var(--trigger-width)' }}
            >
              <ListBox className={styles.list()}>
                {(option: SelectOption) => (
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
    </AriaComboBox>
  );
}

/**
 * While the list is open, one option is highlighted: the chosen one, or else the first that is not
 * disabled. Enter then picks it, as in Angular Aria. React Aria highlights nothing until an arrow key.
 */
function HighlightOption({ openedBy }: { openedBy: RefObject<OpenedBy> }) {
  const state = useContext(ComboBoxStateContext);
  // The state is a new object every render; the effect below should only run when what it looks at changes.
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  });
  const isOpen = state?.isOpen;
  const inputValue = state?.inputValue;
  const size = state?.collection.size;
  useEffect(() => {
    const state = latest.current;
    if (!state?.isOpen) return;
    // In a microtask: after React Aria's own effects, which clear the highlight when the text changes,
    // but still before the next key press.
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      // Emptying the field closes the list (as in Angular), so Tab then leaves it empty. React Aria opens it for
      // every change of the text, also a render later. The button and the arrow keys do open it.
      if (inputValue === '' && openedBy.current === 'input') return state.close();
      if (state.selectionManager.focusedKey !== null) return;
      const keys = [...state.collection.getKeys()].filter(
        (key) => state.collection.getItem(key)?.type === 'item' && !state.selectionManager.isDisabled(key),
      );
      const key = keys.find((candidate) => candidate === state.selectedKey) ?? keys[0];
      if (key !== undefined) state.selectionManager.setFocusedKey(key);
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, inputValue, size, openedBy]);
  return null;
}
