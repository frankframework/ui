'use client';

import { Check } from 'lucide-react';
import { chosenLabels, multiSelect } from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import { SelectFrame, type SelectBaseProps } from './SelectFrame.js';

export interface MultiSelectProps extends SelectBaseProps {
  /** Selected values (controlled). */
  value?: string[];
  /** Initially selected values (uncontrolled). */
  defaultValue?: string[];
  /** The selected values, in the order of the options. */
  onChange?: (value: string[]) => void;
  /** Submits every selected value with a native form, under this name. */
  name?: string;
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
export function MultiSelect({ onChange, placeholder, ...props }: MultiSelectProps) {
  const messages = useMessages();
  const { options } = props;
  return (
    <SelectFrame<'multiple', ReturnType<typeof multiSelect>>
      {...props}
      recipe={multiSelect}
      selectionMode="multiple"
      placeholder={placeholder ?? messages.multiSelectPlaceholder}
      onChange={(keys) => {
        const chosen = new Set(keys.map(String));
        onChange?.(options.map((option) => option.value).filter((option) => chosen.has(option)));
      }}
      renderOption={(option, { isSelected, isDisabled }, styles) => (
        <>
          <span aria-hidden="true" className={styles.box({ selected: isSelected, disabled: isDisabled })}>
            {isSelected && <Check />}
          </span>
          {option.label}
        </>
      )}
    >
      {({ isPlaceholder, defaultChildren, state }) =>
        isPlaceholder ? defaultChildren : chosenLabels(options, [...state.selectionManager.selectedKeys].map(String))
      }
    </SelectFrame>
  );
}
