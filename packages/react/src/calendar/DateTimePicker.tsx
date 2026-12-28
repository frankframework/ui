'use client';

import { useEffect, useId, useRef, useState, type FocusEvent } from 'react';
import {
  announce,
  dateFields,
  dateProblem,
  dateTimeProblem,
  splitDateTime,
  type DateTimeParts,
  type DateTimeProblem,
} from '@frankframework/ui-styles/internal';
import { FieldPart, fieldAria, useFormField } from '../form-field/FormField.js';
import { useFormReset } from '../form-field/useFormReset.js';
import { focusHandlers } from '../form-field/focus-handlers.js';
import { useMessages } from '../messages/Messages.js';
import type { FormOwnerProps, NativeProps } from '../native-props.js';
import { DatePicker } from './DatePicker.js';
import { TimeField } from './TimeField.js';
import { useControlled } from '../use-controlled.js';

export type { DateTimeProblem };

export interface DateTimePickerProps extends NativeProps<'div', 'onChange' | 'defaultValue'>, FormOwnerProps {
  /** The date and time, as ISO without a time zone (`2026-12-21T14:30`), or null. */
  value?: string | null;
  defaultValue?: string | null;
  /** The new date and time; null until both are filled in, and while they cannot be chosen. */
  onChange?: (value: string | null) => void;
  /** Earliest date and time that can be chosen (`2026-12-21T09:00`). */
  min?: string;
  /** Latest date and time that can be chosen. */
  max?: string;
  /** Steps of the time in seconds, as on a native time input. Below 60 it also asks for seconds. */
  step?: number;
  /** First day of the week in the calendar: 0 Sunday, 1 Monday. Default: 1. */
  firstDay?: number;
  disabled?: boolean;
  /** Submits the date and time (or nothing) with a native form. */
  name?: string;
  /** Accessible name, needed outside a form field. */
  'aria-label'?: string;
}

/**
 * A date and a time together: a DatePicker and a TimeField that give one value. The value is null until both are filled
 * in; leaving it half filled, or outside `min` and `max`, says so. Without a time zone: name the zone in the label or
 * help when it matters.
 *
 * ```tsx
 * <FormField label="Starts at"><DateTimePicker value={start} onChange={setStart} /></FormField>
 * ```
 */
export function DateTimePicker({
  value: valueProp,
  defaultValue = null,
  onChange,
  min,
  max,
  step,
  firstDay,
  disabled,
  name,
  form,
  className,
  onFocus,
  onBlur,
  'aria-label': ariaLabel = '',
  ...props
}: DateTimePickerProps) {
  const field = useFormField();
  const messages = useMessages();
  const problemId = useId();
  const [value, setValue] = useControlled(valueProp, defaultValue, onChange);
  const [parts, setParts] = useState(() => splitDateTime(value));
  // What is filled in was left without giving a value: only then it says why, not while someone is still busy.
  const [left, setLeft] = useState(false);
  // The date field holds text that is no date, and says so itself.
  const [wrongDate, setWrongDate] = useState(false);
  const minDate = min?.slice(0, 10);
  const maxDate = max?.slice(0, 10);
  const styles = dateFields();
  const label = field?.label ?? ariaLabel;

  // A new value from outside shows in the fields; not the one given from here, or a half-filled one would be lost.
  const [shownValue, setShownValue] = useState(value);
  if (shownValue !== value) {
    setShownValue(value);
    setParts(splitDateTime(value));
    setLeft(false);
  }

  const wrong = dateTimeProblem(parts, min, max);
  // A value from the app that is out of range says so at once, but stays: only a change by the user changes it.
  const problem = wrongDate || !(value || left) ? null : wrong;

  const update = (next: DateTimeParts) => {
    setParts(next);
    const wrong = dateTimeProblem(next, min, max);
    if (!wrong) setLeft(false);
    const date = !wrong && next.date ? `${next.date}T${next.time}` : null;
    if (date === value) return;
    setShownValue(date);
    setValue(date);
  };

  const explain = (reason: DateTimeProblem) =>
    ({
      notADate: messages.dateNotADate,
      incomplete: messages.dateTimeIncomplete,
      tooEarly: messages.dateTooEarly(min?.replace('T', ' ') ?? ''),
      tooLate: messages.dateTooLate(max?.replace('T', ' ') ?? ''),
    })[reason];

  // A problem that comes later is read out. Not the one the page starts with, once per mistake, and not when the date
  // alone is out of range: the date field says that.
  const saidProblem = useRef(problem);
  useEffect(() => {
    const byDate = parts.date && dateProblem(parts.date, minDate, maxDate);
    if (problem && problem !== saidProblem.current && !byDate) announce(messages.fieldError(label, explain(problem)));
    saidProblem.current = problem;
  });

  // A new min or max can make what is filled in fine after all.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- it has to tell the app, which is not for rendering
    if (left && !value && parts.date && !wrong) update(parts);
  });

  const row = useRef<HTMLDivElement>(null);
  const [resets, setResets] = useState(0);
  useFormReset(row, form, () => {
    // New fields: without the wrong text that one may hold. A value of the app is left to the app.
    setResets(resets + 1);
    setWrongDate(false);
    setLeft(false);
    const first = valueProp === undefined ? defaultValue : value;
    setParts(splitDateTime(first));
    if (first === value) return;
    setShownValue(first);
    setValue(first);
  });

  const correctDate = () => {
    if (!wrongDate) return;
    setWrongDate(false);
    setLeft(false);
  };

  const leave = (event: FocusEvent) => {
    onBlur?.(event as FocusEvent<HTMLDivElement>);
    setLeft(!!wrong);
  };

  const explanation = problem && !field?.invalid ? explain(problem) : null;
  const described = explanation ? problemId : undefined;

  return (
    <div
      {...props}
      {...focusHandlers({ onFocus, onBlur: leave })}
      id={field?.controlId ?? props.id}
      role="group"
      aria-label={field ? undefined : ariaLabel || undefined}
      aria-labelledby={fieldAria(field, props)['aria-labelledby']}
      aria-disabled={disabled || undefined}
      className={styles.root({ class: className })}
    >
      <div key={resets} ref={row} className={styles.row()}>
        <div className={styles.date()} onInput={correctDate}>
          <FieldPart label={messages.fieldPart(label, messages.datePart)} problemId={described}>
            <DatePicker
              value={parts.date}
              min={minDate}
              max={maxDate}
              firstDay={firstDay}
              disabled={disabled}
              onChange={(date) => {
                if (date) setWrongDate(false);
                update({ ...parts, date });
              }}
              onInvalidDate={() => setWrongDate(true)}
            />
          </FieldPart>
        </div>
        <div className={styles.time()}>
          <FieldPart label={messages.fieldPart(label, messages.timePart)} problemId={described}>
            <TimeField
              aria-label={messages.fieldPart(label, messages.timePart)}
              step={step}
              disabled={disabled}
              value={parts.time}
              onChange={(time) => update({ ...parts, time })}
            />
          </FieldPart>
        </div>
      </div>
      {name && <input type="hidden" name={name} form={form} value={value ?? ''} disabled={disabled} />}
      {explanation && (
        <p id={problemId} className={styles.problem()}>
          {explanation}
        </p>
      )}
    </div>
  );
}
