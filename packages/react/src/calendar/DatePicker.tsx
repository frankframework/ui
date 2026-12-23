'use client';

import { useImperativeHandle, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { CalendarDays } from 'lucide-react';
import { Button as AriaButton, Dialog, DialogTrigger, Popover as AriaPopover } from 'react-aria-components';
import { datePicker, isValidDate, parseIsoDate } from '@frankframework/ui-styles/internal';
import { useFieldControlProps, useFormField } from '../form-field/FormField.js';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';
import { Calendar } from './Calendar.js';

export interface DatePickerProps extends NativeProps<
  'input',
  'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max'
> {
  /** The date, as ISO (`2026-12-21`), or null when empty. */
  value?: string | null;
  defaultValue?: string | null;
  /** The new date; null when the field is emptied, or when what was typed is not a date that can be chosen. */
  onChange?: (date: string | null) => void;
  /** Earliest date that can be chosen (ISO). */
  min?: string;
  /** Latest date that can be chosen (ISO). */
  max?: string;
  /** First day of the week in the calendar: 0 Sunday, 1 Monday. Default: 1. */
  firstDay?: number;
  /** Submits the date (or nothing, while it is invalid) with a native form. */
  name?: string;
}

/**
 * A date, typed as `YYYY-MM-DD` or chosen in a calendar. The button opens the calendar in a popover with the
 * chosen (or today's) day focused; choosing a day closes it and focus returns to the button. Typed dates are
 * checked when the field is left or Enter is pressed; one that is not a date, or out of range, keeps its text to
 * correct, marks the field invalid and makes the value null, so the old date is never submitted by mistake.
 * Shared with Angular (ADR 0003).
 *
 * ```tsx
 * <FormField label="Start date"><DatePicker min="2026-01-01" onChange={setStart} /></FormField>
 * ```
 */
export function DatePicker({
  value: valueProp,
  defaultValue = null,
  onChange,
  min,
  max,
  firstDay,
  disabled,
  name,
  className,
  onBlur,
  onKeyDown,
  ref,
  ...props
}: DatePickerProps) {
  const field = useFormField();
  const messages = useMessages();
  const [own, setOwn] = useState(defaultValue);
  const value = valueProp === undefined ? own : valueProp;
  const [text, setText] = useState(value ?? '');
  const [wrong, setWrong] = useState(false);
  const [open, setOpen] = useState(false);
  const group = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  const control = useFieldControlProps(props);
  const invalid = wrong || control['aria-invalid'] === true;
  const styles = datePicker({ invalid, disabled });

  // A new value from outside shows in the field (set while rendering, React's way to follow a prop). Not the null
  // that this field gave for a wrong date: then the text stays, to correct it.
  const [shownValue, setShownValue] = useState(value);
  if (shownValue !== value) {
    setShownValue(value);
    if (value !== null || !wrong) {
      setText(value ?? '');
      setWrong(false);
    }
  }

  const set = (date: string | null) => {
    setOwn(date);
    if (date !== value) onChange?.(date);
  };

  const choose = (date: string | null) => {
    setText(date ?? '');
    setWrong(false);
    set(date);
  };

  const commit = () => {
    const typed = text.trim();
    if (!typed || isValidDate(typed, min, max)) return choose(typed || null);
    setWrong(true);
    set(null);
  };

  return (
    <div className={styles.root({ class: className })}>
      <div ref={group} role="group" aria-disabled={disabled || undefined} className={styles.group()}>
        <input
          type="text"
          aria-labelledby={field?.labelId}
          placeholder={messages.datePlaceholder}
          autoComplete="off"
          spellCheck="false"
          {...control}
          ref={input}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          className={styles.input()}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={(event: FocusEvent<HTMLInputElement>) => {
            commit();
            onBlur?.(event);
          }}
          onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
            onKeyDown?.(event);
            if (event.key === 'Enter') commit();
          }}
        />
        {name && <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />}
        <DialogTrigger isOpen={open} onOpenChange={setOpen}>
          <AriaButton aria-label={messages.chooseDate} isDisabled={disabled} className={styles.button()}>
            <CalendarDays aria-hidden="true" />
          </AriaButton>
          <AriaPopover triggerRef={group} offset={4} placement="bottom start">
            <Dialog aria-label={messages.chooseDate} className={styles.popover()}>
              <Calendar
                autoFocus
                value={parseIsoDate(value) ? value : null}
                min={min}
                max={max}
                firstDay={firstDay}
                onChange={(date) => {
                  choose(date);
                  setOpen(false);
                }}
              />
            </Dialog>
          </AriaPopover>
        </DialogTrigger>
      </div>
    </div>
  );
}
