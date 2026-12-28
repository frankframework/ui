'use client';

import { useEffect, useId, useImperativeHandle, useRef, useState, type KeyboardEvent } from 'react';
import { CalendarDays } from 'lucide-react';
import { Button as AriaButton, Dialog, DialogTrigger, Popover as AriaPopover, useLocale } from 'react-aria-components';
import {
  announce,
  dateProblem,
  datePicker,
  parseTypedDate,
  type DateProblem,
  type DateRange,
} from '@frankframework/ui-styles/internal';
import { useFieldControlProps, useFormField } from '../form-field/FormField.js';
import { useFormReset } from '../form-field/useFormReset.js';
import { focusHandlers } from '../form-field/focus-handlers.js';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';
import { Calendar } from './Calendar.js';
import { useControlled } from '../use-controlled.js';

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
 * correct, says what is wrong and makes the value null, so the old date is never submitted by mistake. A date from the
 * app that is out of range says so too, but stays: only typing changes a value.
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
  onFocus,
  onBlur,
  onKeyDown,
  ref,
  ...props
}: DatePickerProps) {
  const field = useFormField();
  const messages = useMessages();
  const [given, setValue] = useControlled(valueProp, defaultValue, onChange);
  // An empty string is no date, as on a native input.
  const value = given || null;
  const [text, setText] = useState(value ?? '');
  // The text as it came with the value or was last checked. The problem follows from it, so also from a new min or max.
  const [checked, setChecked] = useState(text);
  // That text was typed and cannot be chosen: the value is null because of it.
  const [refused, setRefused] = useState(false);
  const { locale } = useLocale();
  const problem = checked ? dateProblem(parseTypedDate(checked, locale), min, max) : null;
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
  const fixed = disabled || !!props.readOnly;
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

  const label = field?.label ?? props['aria-label'] ?? '';

  // A problem that comes later is read out. Not the one the page starts with, and once per mistake.
  const saidProblem = useRef(problem);
  useEffect(() => {
    if (problem && problem !== saidProblem.current) announce(messages.fieldError(label, explain(problem)));
    saidProblem.current = problem;
  });

  function show(date: string | null) {
    setText(date ?? '');
    setChecked(date ?? '');
    setRefused(false);
  }

  // A new value from outside shows in the field (set while rendering, React's way to follow a prop). Not the null
  // that this field gave for a wrong date: then the text stays, to correct it.
  const [shownValue, setShownValue] = useState(value);
  if (shownValue !== value) {
    setShownValue(value);
    if (value !== null || !refused) show(value);
  }

  const set = (date: string | null) => {
    if (date !== value) setValue(date);
  };

  const choose = (date: string | null) => {
    show(date);
    set(date);
  };

  // A new min or max can make the typed date fine after all. Not while it is being changed.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- it has to tell the app, which is not for rendering
    if (refused && !problem && text.trim() === checked) choose(parseTypedDate(checked, locale));
  });

  useFormReset(input, props.form, () => {
    // In a DateRangePicker or DateTimePicker those put back both fields.
    if (field?.isPart) return;
    // A value of the app is left to the app, but wrong text goes.
    if (valueProp === undefined) choose(defaultValue || null);
    else show(value);
  });

  const commit = () => {
    const typed = text.trim();
    // Only passed through, or the same mistake: a date from the app is not lost because someone tabs past it.
    if (typed === checked) return;
    if (!typed) return choose(null);
    const date = parseTypedDate(typed, locale);
    const reason = dateProblem(date, min, max);
    if (!reason) return choose(date);
    setChecked(typed);
    setRefused(true);
    onInvalidDate?.(typed, reason);
    set(null);
  };

  return (
    <div className={styles.root({ class: className })} {...focusHandlers({ onFocus, onBlur })}>
      <div ref={group} role="group" aria-disabled={disabled || undefined} className={styles.group()}>
        <input
          {...control}
          type="text"
          aria-labelledby={control['aria-labelledby'] ?? field?.labelId}
          placeholder={control.placeholder ?? messages.datePlaceholder}
          autoComplete={control.autoComplete ?? 'off'}
          spellCheck={control.spellCheck ?? 'false'}
          ref={input}
          aria-invalid={invalid || undefined}
          aria-describedby={
            [control['aria-describedby'], explanation && problemId].filter(Boolean).join(' ') || undefined
          }
          disabled={disabled}
          className={styles.input()}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={commit}
          onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
            onKeyDown?.(event);
            if (event.key === 'Enter') commit();
          }}
        />
        {name && <input type="hidden" name={name} form={props.form} value={value ?? ''} disabled={disabled} />}
        <DialogTrigger isOpen={open} onOpenChange={setOpen}>
          <AriaButton
            ref={button}
            aria-label={messages.chooseDate(label)}
            isDisabled={fixed}
            className={styles.button()}
          >
            <CalendarDays aria-hidden="true" />
          </AriaButton>
          <AriaPopover triggerRef={group} offset={4} placement="bottom start">
            <Dialog aria-label={messages.chooseDate(label)} className={styles.popover()}>
              <Calendar
                autoFocus
                value={value}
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
