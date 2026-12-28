import {
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NG_VALIDATORS, NG_VALUE_ACCESSOR, type ValidationErrors, type Validator } from '@angular/forms';
import {
  mergeClasses,
  announce,
  dateFields,
  dateTimeProblem,
  leavesGroup,
  splitDateTime,
  type DateTimeParts,
  type DateTimeProblem,
} from '@frankframework/ui-styles/internal';
import { FieldPart } from '../form-field/field-part';
import { FfFormField } from '../form-field/form-field';
import { FormControlBase } from '../forms/form-control';
import { FF_MESSAGES } from '../messages/messages';
import { FfTimeField } from '../text-field/text-field';
import { FfDatePicker } from './calendar';

export type { DateTimeProblem };

let nextId = 0;

/** The value of two filled fields; null while one is empty. */
function joined({ date, time }: DateTimeParts): string | null {
  return date && time ? `${date}T${time}` : null;
}

/**
 * A date and a time together: a date picker and a time field that give one value. The value is null until both are filled
 * in; leaving it half filled, or outside `min` and `max`, says so, and gives an Angular form control the error `ffDate`.
 * Without a time zone: name the zone in the label or help when it matters.
 *
 * ```html
 * <ff-form-field label="Starts at"><ff-date-time-picker formControlName="start" /></ff-form-field>
 * ```
 */
@Component({
  selector: 'ff-date-time-picker',
  imports: [FfDatePicker, FfTimeField, FieldPart],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfDateTimePicker), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => FfDateTimePicker), multi: true },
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
          #datePart="ffFieldPart"
          [ff-field-part]="messages().fieldPart(label(), messages().datePart)"
          [problemId]="explanation() ? problemId : null"
          [value]="parts().date"
          [min]="min()?.slice(0, 10)"
          [max]="max()?.slice(0, 10)"
          [firstDay]="firstDay()"
          [disabled]="isDisabled()"
          (invalidDate)="check()"
          (valueChange)="setDate($event)"
        />
        <span [id]="datePart.labelId" hidden>{{ datePart.label() }}</span>
      </div>
      <div [class]="styles.time()">
        <input
          #time
          type="time"
          ff-time-field
          [ff-field-part]="messages().fieldPart(label(), messages().timePart)"
          [problemId]="explanation() ? problemId : null"
          [attr.aria-label]="messages().fieldPart(label(), messages().timePart)"
          [attr.step]="step() ?? null"
          [disabled]="isDisabled()"
          [value]="parts().time"
          (input)="update({ date: parts().date, time: time.value })"
        />
      </div>
    </div>
    @if (name(); as name) {
      <input type="hidden" [name]="name" [value]="value() ?? ''" [disabled]="isDisabled()" />
    }
    @if (explanation(); as explanation) {
      <p [id]="problemId" [class]="styles.problem()">{{ explanation }}</p>
    }
  `,
})
export class FfDateTimePicker extends FormControlBase<string | null> implements Validator {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles.root(), this.hostClass()));

  /** The date and time, as ISO without a time zone (`2026-12-21T14:30`), or null. Two-way bindable: `[(value)]`. */
  readonly value = model<string | null>(null);
  /** Earliest date and time that can be chosen (`2026-12-21T09:00`). */
  readonly min = input<string>();
  /** Latest date and time that can be chosen. */
  readonly max = input<string>();
  /** Steps of the time in seconds, as on a native time input. Below 60 it also asks for seconds. */
  readonly step = input(undefined, { transform: numberAttribute });
  /** First day of the week in the calendar: 0 Sunday, 1 Monday. */
  readonly firstDay = input(1);
  /** Submits the date and time (or nothing) with a native form. */
  readonly name = input<string>();
  /** Accessible name, needed outside a form field. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly field = inject(FfFormField, { optional: true });
  protected readonly styles = dateFields();
  protected readonly problemId = `ff-date-time-picker-${nextId++}-problem`;
  protected readonly label = computed(() => this.field?.label() ?? this.ariaLabel() ?? '');

  /** What the two fields hold. Half-filled fields, which made the value null, stay as they are. */
  protected readonly parts = linkedSignal<string | null, DateTimeParts>({
    source: this.value,
    computation: (value, previous) =>
      value === null && previous && joined(previous.value) !== previous.source ? previous.value : splitDateTime(value),
  });
  private readonly datePicker = viewChild(FfDatePicker);
  /** Text in the date field that cannot be chosen; the field says so itself. */
  private readonly wrongDate = computed(
    () => this.datePicker()?.wrong(this.min()?.slice(0, 10), this.max()?.slice(0, 10)) ?? null,
  );
  /** What is wrong with the two together. */
  private readonly problem = computed(() =>
    this.wrongDate() ? null : dateTimeProblem(this.parts(), this.min(), this.max()),
  );
  private readonly wrong = computed(() => {
    const { date, time } = this.parts();
    const problem = this.problem();
    return this.wrongDate() ?? (problem && { text: [date, time].filter(Boolean).join(' '), problem });
  });
  /** The user left the fields since the problem is there. */
  private readonly left = signal(false);
  /** What to show: not while the user is still busy, but always for a value from the app. */
  private readonly shownProblem = computed(() => (this.left() || this.value() !== null ? this.problem() : null));
  protected readonly explanation = computed(() => {
    const problem = this.shownProblem();
    return problem && !this.field?.invalid() ? this.explain(problem) : null;
  });

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly changeDetector = inject(ChangeDetectorRef);

  constructor() {
    super();
    effect(() => {
      const problem = this.problem();
      this.wrongDate();
      untracked(() => {
        // A new `min` or `max` made the fields right: now they are the value.
        if (!problem && !this.wrongDate() && this.value() === null && joined(this.parts())) this.update(this.parts());
        this.check();
      });
    });
  }

  protected setDate(date: string | null): void {
    // Already in the fields: it came from here, not from the user.
    if (date !== this.parts().date) this.update({ date, time: this.parts().time });
  }

  protected update(parts: DateTimeParts): void {
    if (!this.shownProblem()) this.left.set(false);
    this.parts.set(parts);
    const value = dateTimeProblem(parts, this.min(), this.max()) ? null : joined(parts);
    if (value !== this.value()) {
      this.value.set(value);
      this.onChange(value);
    }
    this.check();
  }

  /** Asks the form to look again, when what is wrong is not what it knows. */
  protected check(): void {
    if (JSON.stringify(this.wrong()) !== this.reported) this.onValidatorChange();
  }

  protected leave(event: FocusEvent): void {
    if (!leavesGroup(this.element, event.relatedTarget)) return;
    this.onTouched();
    const shown = this.shownProblem();
    this.left.set(true);
    const problem = this.problem();
    // Once per mistake, not again each time the fields are left.
    if (problem && problem !== shown) announce(this.messages().fieldError(this.label(), this.explain(problem)));
    this.check();
    this.changeDetector.markForCheck();
  }

  private explain(problem: DateTimeProblem): string {
    const messages = this.messages();
    if (problem === 'incomplete') return messages.dateTimeIncomplete;
    if (problem === 'tooEarly') return messages.dateTooEarly(this.min()?.replace('T', ' ') ?? '');
    if (problem === 'tooLate') return messages.dateTooLate(this.max()?.replace('T', ' ') ?? '');
    return messages.dateNotADate;
  }

  writeValue(value: string | null): void {
    this.left.set(false);
    this.value.set(value ?? null);
    // Also when the value was null already: a form that resets clears half-filled fields too.
    this.parts.set(splitDateTime(value));
    this.datePicker()?.writeValue(this.parts().date);
  }

  // ── Validator: a form with half a date and time is invalid ──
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
