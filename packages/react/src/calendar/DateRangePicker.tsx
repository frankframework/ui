'use client';

import { useRef, useState } from 'react';
import { announce, clampIsoDate, dateFields, withRangeStart, type DateRange } from '@frankframework/ui-styles/internal';
import { FieldPart, fieldAria, useFormField } from '../form-field/FormField.js';
import { useFormReset } from '../form-field/useFormReset.js';
import { focusHandlers } from '../form-field/focus-handlers.js';
import { useMessages } from '../messages/Messages.js';
import type { FormOwnerProps, NativeProps } from '../native-props.js';
import { DatePicker } from './DatePicker.js';
import { useControlled } from '../use-controlled.js';

export type { DateRange };

export interface DateRangePickerProps extends NativeProps<'div', 'onChange' | 'defaultValue'>, FormOwnerProps {
  /** The first and last day (ISO), both included; null while there is none. */
  value?: DateRange;
  defaultValue?: DateRange;
  /** The new range. A range with only a start or only an end is fine: check it when the app needs both. */
  onChange?: (range: DateRange) => void;
  /** Earliest date that can be chosen (ISO). */
  min?: string;
  /** Latest date that can be chosen (ISO). */
  max?: string;
  /** First day of the week in the calendar: 0 Sunday, 1 Monday. Default: 1. */
  firstDay?: number;
  disabled?: boolean;
  /** Submits the first day with a native form, under this name. */
  startName?: string;
  /** Submits the last day with a native form, under this name. */
  endName?: string;
  /** Accessible name, needed outside a form field. */
  'aria-label'?: string;
}

const noRange: DateRange = { start: null, end: null };

/**
 * A first and a last day: two DatePickers that keep the order right. The end cannot be before the start; a new start
 * after the end empties the end. The calendars colour the days between them.
 *
 * ```tsx
 * <FormField label="Period"><DateRangePicker value={period} onChange={setPeriod} /></FormField>
 * ```
 */
export function DateRangePicker({
  value: valueProp,
  defaultValue = noRange,
  onChange,
  min,
  max,
  firstDay,
  disabled,
  startName,
  endName,
  form,
  className,
  'aria-label': ariaLabel = '',
  ...props
}: DateRangePickerProps) {
  const field = useFormField();
  const messages = useMessages();
  const [value, update] = useControlled(valueProp, defaultValue, onChange);
  const styles = dateFields();
  const label = field?.label ?? ariaLabel;
  const shared = { firstDay, disabled, form, range: value };

  const row = useRef<HTMLDivElement>(null);
  const [resets, setResets] = useState(0);
  useFormReset(row, form, () => {
    // New fields: without the wrong text that one may hold.
    setResets(resets + 1);
    // A value of the app is left to the app.
    if (valueProp === undefined && (value.start !== defaultValue.start || value.end !== defaultValue.end))
      update(defaultValue);
  });

  return (
    <div
      {...props}
      {...focusHandlers(props)}
      id={field?.controlId ?? props.id}
      role="group"
      aria-label={field ? undefined : ariaLabel || undefined}
      aria-labelledby={fieldAria(field, props)['aria-labelledby']}
      aria-disabled={disabled || undefined}
      className={styles.root({ class: className })}
    >
      <div key={resets} ref={row} className={styles.row()}>
        <div className={styles.date()}>
          <FieldPart label={messages.fieldPart(label, messages.startPart)}>
            <DatePicker
              {...shared}
              value={value.start}
              min={min}
              max={max}
              name={startName}
              onChange={(start) => {
                const range = withRangeStart(value, start);
                if (range.end !== value.end) announce(messages.rangeEndCleared);
                update(range);
              }}
            />
          </FieldPart>
        </div>
        <span aria-hidden="true" className={styles.dash()}>
          –
        </span>
        <div className={styles.date()}>
          <FieldPart label={messages.fieldPart(label, messages.endPart)}>
            <DatePicker
              {...shared}
              value={value.end}
              min={value.start ? clampIsoDate(value.start, min) : min}
              max={max}
              name={endName}
              onChange={(end) => update({ ...value, end })}
            />
          </FieldPart>
        </div>
      </div>
    </div>
  );
}
