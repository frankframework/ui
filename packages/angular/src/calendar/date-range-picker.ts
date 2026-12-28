import {
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  untracked,
  viewChild,
} from '@angular/core';
import { NG_VALIDATORS, NG_VALUE_ACCESSOR, type ValidationErrors, type Validator } from '@angular/forms';
import {
  mergeClasses,
  announce,
  clampIsoDate,
  dateFields,
  leavesGroup,
  withRangeStart,
  type DateRange,
} from '@frankframework/ui-styles/internal';
import { FieldPart } from '../form-field/field-part';
import { FfFormField } from '../form-field/form-field';
import { FormControlBase } from '../forms/form-control';
import { FF_MESSAGES } from '../messages/messages';
import { FfDatePicker } from './calendar';

export type { DateRange };

const noRange: DateRange = { start: null, end: null };

/**
 * A first and a last day: two date pickers that keep the order right. The end cannot be before the start; a new start
 * after the end empties the end. The calendars colour the days between them. A range with only a start or only an end is
 * fine: check it when the app needs both. Works with `[(value)]` and with Angular forms.
 *
 * ```html
 * <ff-form-field label="Period"><ff-date-range-picker formControlName="period" /></ff-form-field>
 * ```
 */
@Component({
  selector: 'ff-date-range-picker',
  imports: [FfDatePicker, FieldPart],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfDateRangePicker), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => FfDateRangePicker), multi: true },
  ],
  host: {
    role: 'group',
    '[attr.id]': 'field?.controlId ?? null',
    '[attr.aria-label]': 'field ? null : ariaLabel()',
    '[attr.aria-labelledby]': 'field?.labelId ?? null',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '[class]': 'hostClasses()',
    '(focusout)': 'leave($event)',
  },
  template: `
    <div [class]="styles.row()">
      <div [class]="styles.date()">
        <ff-date-picker
          #start
          #startPart="ffFieldPart"
          [ff-field-part]="messages().fieldPart(label(), messages().startPart)"
          [value]="value().start"
          [min]="min()"
          [max]="max()"
          [firstDay]="firstDay()"
          [range]="value()"
          [name]="startName()"
          [disabled]="isDisabled()"
          (invalidDate)="check()"
          (valueChange)="setStart($event)"
        />
        <span [id]="startPart.labelId" hidden>{{ startPart.label() }}</span>
      </div>
      <span aria-hidden="true" [class]="styles.dash()">–</span>
      <div [class]="styles.date()">
        <ff-date-picker
          #end
          #endPart="ffFieldPart"
          [ff-field-part]="messages().fieldPart(label(), messages().endPart)"
          [value]="value().end"
          [min]="endMin()"
          [max]="max()"
          [firstDay]="firstDay()"
          [range]="value()"
          [name]="endName()"
          [disabled]="isDisabled()"
          (invalidDate)="check()"
          (valueChange)="setEnd($event)"
        />
        <span [id]="endPart.labelId" hidden>{{ endPart.label() }}</span>
      </div>
    </div>
  `,
})
export class FfDateRangePicker extends FormControlBase<DateRange> implements Validator {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles.root(), this.hostClass()));

  /** The first and last day (ISO), both included; null while there is none. Two-way bindable: `[(value)]`. */
  readonly value = model<DateRange>(noRange);
  /** Earliest date that can be chosen (ISO). */
  readonly min = input<string>();
  /** Latest date that can be chosen (ISO). */
  readonly max = input<string>();
  /** First day of the week in the calendar: 0 Sunday, 1 Monday. */
  readonly firstDay = input(1);
  /** Submits the first day with a native form, under this name. */
  readonly startName = input<string>();
  /** Submits the last day with a native form, under this name. */
  readonly endName = input<string>();
  /** Accessible name, needed outside a form field. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly field = inject(FfFormField, { optional: true });
  protected readonly styles = dateFields();
  protected readonly label = computed(() => this.field?.label() ?? this.ariaLabel() ?? '');
  protected readonly endMin = computed(() => {
    const { start } = this.value();
    return start ? clampIsoDate(start, this.min()) : this.min();
  });

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly startPicker = viewChild<FfDatePicker>('start');
  private readonly endPicker = viewChild<FfDatePicker>('end');
  /** Text in a field that is no date, or one that cannot be chosen; the field says so itself. */
  private readonly wrong = computed(
    // With the limits as they are now: the fields get them at the next render.
    () =>
      this.startPicker()?.wrong(this.min(), this.max()) ?? this.endPicker()?.wrong(this.endMin(), this.max()) ?? null,
  );

  constructor() {
    super();
    effect(() => {
      this.wrong();
      untracked(() => this.check());
    });
  }

  protected setStart(start: string | null): void {
    // Already in the value: it came from here, not from the user.
    if (start === this.value().start) return;
    const range = withRangeStart(this.value(), start);
    if (range.end !== this.value().end) announce(this.messages().rangeEndCleared);
    this.update(range);
  }

  protected setEnd(end: string | null): void {
    // Already in the value: it came from here, or a new start emptied it.
    if (end !== this.value().end) this.update({ ...this.value(), end });
  }

  private update(range: DateRange): void {
    this.value.set(range);
    this.onChange(range);
  }

  /** Asks the form to look again, when what is wrong is not what it knows. */
  protected check(): void {
    if (JSON.stringify(this.wrong()) !== this.reported) this.onValidatorChange();
  }

  protected leave(event: FocusEvent): void {
    if (!leavesGroup(this.element, event.relatedTarget)) return;
    this.onTouched();
    this.check();
  }

  writeValue(value: DateRange | null): void {
    this.value.set(value ?? noRange);
    // Also when a date was null already: a form that resets clears wrong text too.
    this.startPicker()?.writeValue(this.value().start);
    this.endPicker()?.writeValue(this.value().end);
  }

  // ── Validator: a form with a wrong date is invalid ──
  private onValidatorChange: () => void = () => undefined;
  private reported = 'null';

  validate(): ValidationErrors | null {
    const wrong = this.wrong();
    this.reported = JSON.stringify(wrong);
    return wrong && { ffDate: wrong };
  }
  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
}
