import { useRef, useState, type KeyboardEvent } from 'react';
import { CalendarDays } from 'lucide-react';
import { Button as AriaButton, Dialog, DialogTrigger, Popover as AriaPopover } from 'react-aria-components';
import { datePicker, isOutOfRange, parseIsoDate } from '@frankframework/ui-styles';
import { useFormField } from '../form-field/FormField.js';
import { Calendar } from './Calendar.js';

export interface DatePickerProps {
  /** The date, as ISO (`2026-12-21`), or null when empty. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (date: string | null) => void;
  min?: string;
  max?: string;
  /** First day of the week in the calendar: 0 Sunday, 1 Monday. Default: 1. */
  firstDay?: number;
  disabled?: boolean;
  /** Accessible name, needed outside a FormField. */
  'aria-label'?: string;
  className?: string;
}

/**
 * A date, typed as `YYYY-MM-DD` or chosen in a calendar. The button opens the calendar in a popover with the
 * chosen (or today's) day focused; choosing a day closes it and focus returns to the button. Typed dates are
 * checked when the field is left or Enter is pressed; one that is not a date, or out of range, marks the field
 * invalid and keeps the text to correct. Shared with Angular (ADR 0003).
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
  className,
  ...aria
}: DatePickerProps) {
  const field = useFormField();
  const [own, setOwn] = useState(defaultValue);
  const value = valueProp === undefined ? own : valueProp;
  const [text, setText] = useState(value ?? '');
  const [wrong, setWrong] = useState(false);
  const [open, setOpen] = useState(false);
  const group = useRef<HTMLDivElement>(null);
  const invalid = wrong || !!field?.invalid;
  const styles = datePicker({ invalid, disabled });

  // A new value from outside shows in the field (set while rendering, React's way to follow a prop).
  const [shownValue, setShownValue] = useState(value);
  if (shownValue !== value) {
    setShownValue(value);
    setText(value ?? '');
    setWrong(false);
  }

  const set = (date: string | null) => {
    setOwn(date);
    setText(date ?? '');
    setWrong(false);
    if (date !== value) onChange?.(date);
  };

  const commit = () => {
    const typed = text.trim();
    if (!typed) return set(null);
    const date = parseIsoDate(typed) ? typed : null;
    if (date && !isOutOfRange(date, min, max)) set(date);
    else setWrong(true);
  };

  return (
    <div className={styles.root({ class: className })}>
      <div ref={group} role="group" aria-disabled={disabled || undefined} className={styles.group()}>
        <input
          type="text"
          id={field?.controlId}
          aria-label={aria['aria-label']}
          aria-labelledby={field?.labelId}
          aria-describedby={field?.describedBy}
          aria-invalid={invalid || undefined}
          aria-required={field?.required || undefined}
          placeholder="YYYY-MM-DD"
          autoComplete="off"
          spellCheck="false"
          disabled={disabled}
          className={styles.input()}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={commit}
          onKeyDown={(event: KeyboardEvent) => event.key === 'Enter' && commit()}
        />
        <DialogTrigger isOpen={open} onOpenChange={setOpen}>
          <AriaButton aria-label="Choose date" isDisabled={disabled} className={styles.button()}>
            <CalendarDays aria-hidden="true" />
          </AriaButton>
          <AriaPopover triggerRef={group} offset={4} placement="bottom start">
            <Dialog aria-label="Choose date" className={styles.popover()}>
              <Calendar
                autoFocus
                value={parseIsoDate(value) ? value : null}
                min={min}
                max={max}
                firstDay={firstDay}
                onChange={(date) => {
                  set(date);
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
