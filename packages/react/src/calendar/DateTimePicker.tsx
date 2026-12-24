'use client';

import { useId, useRef, useState, type FocusEvent } from 'react';
import {
  announce,
  dateFields,
  dateTimeProblem,
  leavesGroup,
  splitDateTime,
  type DateTimeParts,
  type DateTimeProblem,
} from '@frankframework/ui-styles/internal';
import { FieldPart, useFormField } from '../form-field/FormField.js';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';
import { DatePicker } from './DatePicker.js';
import { TimeField } from './TimeField.js';

export type { DateTimeProblem };

export interface DateTimePickerProps extends NativeProps<'div', 'onChange' | 'defaultValue'> {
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
  className,
  onBlur,
  'aria-label': ariaLabel = '',
  ...props
}: DateTimePickerProps) {
  const field = useFormField();
  const messages = useMessages();
  const problemId = useId();
  const [own, setOwn] = useState(defaultValue);
  const value = valueProp === undefined ? own : valueProp;
  const [parts, setParts] = useState(() => splitDateTime(value));
  const [problem, setProblem] = useState<DateTimeProblem | null>(null);
  // The date field holds text that is no date, and says so itself.
  const wrongDate = useRef(false);
  const styles = dateFields();
  const label = field?.label ?? ariaLabel;

  // A new value from outside shows in the fields; not the one given from here, or a half-filled one would be lost.
  const [shownValue, setShownValue] = useState(value);
  if (shownValue !== value) {
    setShownValue(value);
    setParts(splitDateTime(value));
    setProblem(null);
  }

  const update = (next: DateTimeParts) => {
    setParts(next);
    const wrong = dateTimeProblem(next, min, max);
    if (!wrong) setProblem(null);
    const date = !wrong && next.date ? `${next.date}T${next.time}` : null;
    if (date === value) return;
    setShownValue(date);
    setOwn(date);
    onChange?.(date);
  };

  const explain = (reason: DateTimeProblem) =>
    ({
      notADate: messages.dateNotADate,
      incomplete: messages.dateTimeIncomplete,
      tooEarly: messages.dateTooEarly(min?.replace('T', ' ') ?? ''),
      tooLate: messages.dateTooLate(max?.replace('T', ' ') ?? ''),
    })[reason];

  const leave = (event: FocusEvent<HTMLDivElement>) => {
    if (!leavesGroup(event.currentTarget, event.relatedTarget)) return;
    onBlur?.(event);
    const wrong = wrongDate.current ? null : dateTimeProblem(parts, min, max);
    // Once per mistake, not again each time the fields are left.
    if (wrong && wrong !== problem) announce(messages.fieldError(label, explain(wrong)));
    setProblem(wrong);
  };

  const explanation = problem && !field?.invalid ? explain(problem) : null;
  const described = explanation ? problemId : undefined;

  return (
    <div
      {...props}
      id={field?.controlId ?? props.id}
      role="group"
      aria-label={field ? undefined : ariaLabel || undefined}
      aria-labelledby={field?.labelId}
      aria-disabled={disabled || undefined}
      className={styles.root({ class: className })}
      onBlur={leave}
    >
      <div className={styles.row()}>
        <div className={styles.date()} onInput={() => (wrongDate.current = false)}>
          <FieldPart label={messages.fieldPart(label, messages.datePart)} problemId={described}>
            <DatePicker
              value={parts.date}
              min={min?.slice(0, 10)}
              max={max?.slice(0, 10)}
              firstDay={firstDay}
              disabled={disabled}
              onChange={(date) => {
                if (date) wrongDate.current = false;
                update({ ...parts, date });
              }}
              onInvalidDate={() => (wrongDate.current = true)}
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
              onChange={(event) => update({ ...parts, time: event.target.value })}
            />
          </FieldPart>
        </div>
      </div>
      {name && <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />}
      {explanation && (
        <p id={problemId} className={styles.problem()}>
          {explanation}
        </p>
      )}
    </div>
  );
}
