'use client';

import { useEffect, useId, useImperativeHandle, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { CalendarDays } from 'lucide-react';
import { Button as AriaButton, Dialog, DialogTrigger, Popover as AriaPopover, useLocale } from 'react-aria-components';
import {
  announce,
  dateProblem,
  datePicker,
  parseIsoDate,
  parseTypedDate,
  type DateProblem,
  type DateRange,
} from '@frankframework/ui-styles/internal';
import { useFieldControlProps, useFormField } from '../form-field/FormField.js';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';
import { Calendar } from './Calendar.js';

export type { DateProblem };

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
  /** Colours the days between these two: set by DateRangePicker. */
  range?: DateRange;
  /**
   * What was typed cannot be chosen: not a date, or before `min` or after `max`. The field explains it by itself,
   * unless its FormField shows an `error`.
   */
  onInvalidDate?: (text: string, problem: DateProblem) => void;
  /** Submits the date (or nothing, while it is invalid) with a native form. */
  name?: string;
}

/**
 * A date, typed or chosen in a calendar. Typing takes `YYYY-MM-DD` and the order of the user's language with a full
 * year (`21-12-2026`); the value is always ISO. The button opens the calendar in a popover with the
 * chosen (or today's) day focused; choosing a day closes it and focus returns to the button. Typed dates are
 * checked when the field is left or Enter is pressed; one that is not a date, or out of range, keeps its text to
 * correct, says what is wrong and makes the value null, so the old date is never submitted by mistake.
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
  range,
  onInvalidDate,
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
  const [problem, setProblem] = useState<DateProblem | null>(null);
  const { locale } = useLocale();
  const problemId = useId();
  const [open, setOpen] = useState(false);
  const group = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  // React Aria gives the focus back to what had it before. In Safari a click does not focus a button but what is around
  // it (the page, a modal), and on a busy computer the focus then goes back there.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (!open && wasOpen.current)
      requestAnimationFrame(() => {
        if (document.activeElement?.contains(button.current)) button.current?.focus();
      });
    wasOpen.current = open;
  }, [open]);
  useImperativeHandle(ref, () => input.current!);
  const control = useFieldControlProps(props);
  const invalid = problem !== null || control['aria-invalid'] === true;
  const explain = (reason: DateProblem) =>
    ({
      notADate: messages.dateNotADate,
      tooEarly: messages.dateTooEarly(min ?? ''),
      tooLate: messages.dateTooLate(max ?? ''),
    })[reason];
  // Not next to an error of the form field, which says it in the app's own words.
  const explanation = problem && !field?.invalid ? explain(problem) : null;
  const styles = datePicker({ invalid, disabled });

  // A new value from outside shows in the field (set while rendering, React's way to follow a prop). Not the null
  // that this field gave for a wrong date: then the text stays, to correct it.
  const [shownValue, setShownValue] = useState(value);
  if (shownValue !== value) {
    setShownValue(value);
    if (value !== null || !problem) {
      setText(value ?? '');
      setProblem(null);
    }
  }

  const set = (date: string | null) => {
    setOwn(date);
    if (date !== value) onChange?.(date);
  };

  const choose = (date: string | null) => {
    setText(date ?? '');
    setProblem(null);
    set(date);
  };

  const commit = () => {
    if (!text.trim()) return choose(null);
    const date = parseTypedDate(text, locale);
    const reason = dateProblem(date, min, max);
    if (!reason) return choose(date);
    // Once per mistake, not again each time the field is left.
    if (reason !== problem) announce(messages.fieldError(field?.label ?? props['aria-label'] ?? '', explain(reason)));
    setProblem(reason);
    onInvalidDate?.(text.trim(), reason);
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
          aria-describedby={
            [control['aria-describedby'], explanation && problemId].filter(Boolean).join(' ') || undefined
          }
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
          <AriaButton ref={button} aria-label={messages.chooseDate} isDisabled={disabled} className={styles.button()}>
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
                range={range}
                onChange={(date) => {
                  choose(date);
                  setOpen(false);
                }}
              />
            </Dialog>
          </AriaPopover>
        </DialogTrigger>
      </div>
      {explanation && (
        <p id={problemId} className={styles.problem()}>
          {explanation}
        </p>
      )}
    </div>
  );
}
