import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Overlay, type OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  forwardRef,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  TemplateRef,
  viewChild,
  ViewContainerRef,
  untracked,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, NG_VALIDATORS, type ValidationErrors, type Validator } from '@angular/forms';
import { LucideCalendarDays, LucideChevronLeft, LucideChevronRight } from '@lucide/angular';
import {
  addMonths,
  calendar,
  calendarKeyAction,
  calendarLabels,
  clampIsoDate,
  datePicker,
  monthGrid,
  parseIsoDate,
  todayIso,
  hasModifier,
  isInsideRange,
  isOutOfRange,
  announce,
  dateProblem,
  parseTypedDate,
  type DateProblem,
  type DateRange,
} from '@frankframework/ui-styles/internal';
import { FfFormField } from '../form-field/form-field';
import { FF_MESSAGES } from '../messages/messages';
import { FormControlBase } from '../forms/form-control';
import { onOverlayEscape } from '../overlay/overlay-escape';

export type { DateProblem };

let nextId = 0;
const browserLocale = () => (typeof navigator !== 'undefined' ? navigator.language : 'en-US');

/**
 * A month to choose a day from: the WAI-ARIA date picker grid. One Tab stop in the grid; arrows move by a day and
 * a week, Home and End to the start and end of the week, Page Up and Page Down by a month (with Shift a year),
 * Enter or Space chooses. Dates are ISO strings. Our own code in both frameworks on the shared model in
 * @frankframework/ui-styles (ADR 0003).
 *
 * ```html
 * <ff-calendar aria-label="Release date" [(value)]="release" min="2026-01-01" />
 * ```
 */
@Component({
  selector: 'ff-calendar',
  imports: [LucideChevronLeft, LucideChevronRight],
  host: {
    '[attr.role]': "ariaLabel() ? 'group' : null",
    '[attr.aria-label]': 'ariaLabel() ?? null',
    '[class]': 'styles.root()',
  },
  template: `
    <div [class]="styles.header()">
      <button type="button" [attr.aria-label]="messages().previousMonth" [class]="styles.nav()" (click)="month(-1)">
        <svg lucideChevronLeft aria-hidden="true"></svg>
      </button>
      <h2 [id]="id + '-heading'" aria-live="polite" [class]="styles.heading()">{{ labels().heading }}</h2>
      <button type="button" [attr.aria-label]="messages().nextMonth" [class]="styles.nav()" (click)="month(1)">
        <svg lucideChevronRight aria-hidden="true"></svg>
      </button>
    </div>
    <!-- eslint-disable-next-line @angular-eslint/template/interactive-supports-focus -- keys bubble up from the focused day -->
    <table
      #grid
      role="grid"
      [attr.aria-labelledby]="id + '-heading'"
      [class]="styles.grid()"
      (keydown)="onKeydown($event)"
    >
      <thead>
        <tr>
          @for (day of labels().weekdays; track day.long) {
            <th scope="col" [attr.abbr]="day.long" [class]="styles.weekday()">{{ day.short }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (week of weeks(); track $index) {
          <tr>
            @for (date of week; track $index) {
              @if (date) {
                <td
                  [attr.data-date]="date"
                  [tabIndex]="date === focused() ? 0 : -1"
                  [attr.aria-label]="labels().dayLabel(date)"
                  [attr.aria-selected]="date === value() || null"
                  [attr.aria-current]="date === today ? 'date' : null"
                  [attr.aria-disabled]="outOfRange(date) || null"
                  [attr.data-in-range]="inRange(date) || null"
                  [class]="styles.day()"
                  (focus)="focused.set(date)"
                  (click)="choose(date)"
                >
                  {{ dayOf(date) }}
                </td>
              } @else {
                <td [class]="styles.weekday()"></td>
              }
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class FfCalendar {
  /** The chosen date, as ISO (`2026-12-21`), or null. Two-way bindable: `[(value)]`. */
  readonly value = model<string | null>(null);
  /** Earliest date that can be chosen (ISO). */
  readonly min = input<string>();
  /** Latest date that can be chosen (ISO). */
  readonly max = input<string>();
  /** First day of the week: 0 Sunday, 1 Monday. */
  readonly firstDay = input(1);
  /** Colours the days between these two: set by the date range picker. */
  readonly range = input<DateRange>();
  /** Name of the calendar on its own; in a date picker the popover has one. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** A day was chosen (also when it was already the value). */
  readonly chosen = output<string>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly id = `ff-calendar-${nextId++}`;
  protected readonly styles = calendar();
  protected readonly today = todayIso();
  /** The day with the Tab stop; its month is shown. It follows a new value, and stays when that is null. */
  readonly focused = linkedSignal<string | null, string>({
    source: this.value,
    computation: (value, previous) => clampIsoDate(value ?? previous?.value ?? todayIso(), this.min(), this.max()),
  });
  protected readonly labels = computed(() => calendarLabels(browserLocale(), this.focused(), this.firstDay()));
  protected readonly weeks = computed(() => monthGrid(this.focused(), this.firstDay()));
  private readonly grid = viewChild.required<ElementRef<HTMLTableElement>>('grid');
  private readonly changeDetector = inject(ChangeDetectorRef);

  protected dayOf(date: string): number {
    return Number(date.slice(8));
  }

  protected inRange(date: string): boolean {
    return isInsideRange(date, this.range());
  }

  protected outOfRange(date: string): boolean {
    return isOutOfRange(date, this.min(), this.max());
  }

  /** Gives the focused day focus, after rendering its month. */
  focusDay(): void {
    this.changeDetector.detectChanges();
    this.grid().nativeElement.querySelector<HTMLElement>(`[data-date="${this.focused()}"]`)?.focus();
  }

  protected choose(date: string): void {
    if (this.outOfRange(date)) return;
    this.focused.set(date);
    this.value.set(date);
    this.chosen.emit(date);
    this.changeDetector.detectChanges();
  }

  protected month(by: number): void {
    this.focused.set(clampIsoDate(addMonths(this.focused(), by), this.min(), this.max()));
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (hasModifier(event)) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.choose(this.focused());
      return;
    }
    const next = calendarKeyAction(event.key, event.shiftKey, this.focused(), this.firstDay());
    if (!next) return;
    event.preventDefault();
    const date = clampIsoDate(next, this.min(), this.max());
    // At a limit the day stays: nothing to move focus to.
    if (date === this.focused()) return;
    this.focused.set(date);
    this.focusDay();
  }
}

/**
 * A date, typed as `YYYY-MM-DD` or chosen in a calendar. The button opens the calendar in a popover with the
 * chosen (or today's) day focused; choosing a day closes it and focus returns to the button. Typed dates are
 * checked when the field is left or Enter is pressed; one that is not a date, or out of range, keeps its text to
 * correct, marks the field invalid and makes the value null, so the old date is never submitted by mistake. In an
 * Angular form the control then has the error `ffDate`. Works with `[(value)]` too. Shared with React (ADR 0003).
 *
 * ```html
 * <ff-form-field label="Start date"><ff-date-picker min="2026-01-01" [(value)]="start" /></ff-form-field>
 * ```
 */
@Component({
  selector: 'ff-date-picker',
  imports: [FfCalendar, CdkTrapFocus, LucideCalendarDays],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfDatePicker), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => FfDatePicker), multi: true },
  ],
  host: { '[class]': 'styles().root()', '[attr.aria-label]': 'null' },
  template: `
    <div #group role="group" [attr.aria-disabled]="isDisabled() || null" [class]="styles().group()">
      <input
        type="text"
        [attr.id]="field?.controlId ?? null"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="field?.labelId ?? null"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-invalid]="invalid() || null"
        [attr.aria-required]="field?.required() || null"
        [attr.placeholder]="messages().datePlaceholder"
        autocomplete="off"
        spellcheck="false"
        [disabled]="isDisabled()"
        [class]="styles().input()"
        [value]="text()"
        (input)="text.set($any($event.target).value)"
        (blur)="commit()"
        (keydown.enter)="commit()"
      />
      @if (name(); as name) {
        <input type="hidden" [name]="name" [value]="value() ?? ''" [disabled]="isDisabled()" />
      }
      <button
        #button
        type="button"
        [attr.aria-label]="messages().chooseDate"
        aria-haspopup="dialog"
        [attr.aria-expanded]="open()"
        [disabled]="isDisabled()"
        [class]="styles().button()"
        (click)="toggle()"
      >
        <svg lucideCalendarDays aria-hidden="true"></svg>
      </button>
    </div>
    @if (explanation(); as explanation) {
      <p [id]="problemId" [class]="styles().problem()">{{ explanation }}</p>
    }
    <ng-template #panel>
      <div
        role="dialog"
        [attr.aria-label]="messages().chooseDate"
        tabindex="-1"
        cdkTrapFocus
        [class]="styles().popover()"
      >
        <ff-calendar
          [value]="validValue()"
          [min]="min()"
          [max]="max()"
          [firstDay]="firstDay()"
          [range]="range()"
          (chosen)="choose($event); close()"
        />
      </div>
    </ng-template>
  `,
})
export class FfDatePicker extends FormControlBase<string | null> implements Validator {
  /** The date, as ISO (`2026-12-21`), or null when empty. Two-way bindable: `[(value)]`. */
  readonly value = model<string | null>(null);
  readonly min = input<string>();
  readonly max = input<string>();
  /** First day of the week in the calendar: 0 Sunday, 1 Monday. */
  readonly firstDay = input(1);
  /** Colours the days between these two: set by the date range picker. */
  readonly range = input<DateRange>();
  /**
   * What was typed cannot be chosen: not a date, or before `min` or after `max`. The field explains it by itself,
   * unless its form field shows an `error`. An Angular form gets the error `ffDate`.
   */
  readonly invalidDate = output<{ text: string; problem: DateProblem }>();
  /** Submits the date (or nothing, while it is invalid) with a native form. */
  readonly name = input<string>();
  /** Accessible name, needed outside a form field. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly field = inject(FfFormField, { optional: true });
  /** Why what was typed cannot be chosen. Until the next date, or a new value from outside. */
  private readonly problem = linkedSignal<string | null, DateProblem | null>({
    source: this.value,
    computation: (value, previous) => (value === null ? (previous?.value ?? null) : null),
  });
  /** Not next to an error of the form field, which says it in the app's own words. */
  protected readonly explanation = computed(() => {
    const problem = this.problem();
    return problem && !this.field?.invalid() ? this.explain(problem) : null;
  });
  protected readonly problemId = `ff-date-picker-${nextId++}-problem`;
  protected readonly describedBy = computed(
    () => [this.field?.describedBy(), this.explanation() && this.problemId].filter(Boolean).join(' ') || null,
  );
  /** What the field shows: the value, or what is being typed. Wrong text stays, to correct it. */
  protected readonly text = linkedSignal<string | null, string>({
    source: this.value,
    computation: (value, previous) => (previous && untracked(this.problem) ? previous.value : (value ?? '')),
  });
  protected readonly invalid = computed(() => this.problem() !== null || !!this.field?.invalid());
  protected readonly validValue = computed(() => (parseIsoDate(this.value()) ? this.value() : null));
  protected readonly styles = computed(() => datePicker({ invalid: this.invalid(), disabled: this.isDisabled() }));
  protected readonly open = signal(false);

  private readonly group = viewChild.required<ElementRef<HTMLElement>>('group');
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('button');
  private readonly panel = viewChild.required<TemplateRef<unknown>>('panel');
  private readonly overlay = inject(Overlay);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly viewContainer = inject(ViewContainerRef);
  private overlayRef: OverlayRef | null = null;

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => this.overlayRef?.dispose());
  }

  protected choose(date: string | null): void {
    this.problem.set(null);
    this.set(date);
    this.text.set(date ?? '');
  }

  protected commit(): void {
    this.onTouched();
    const typed = this.text().trim();
    const date = parseTypedDate(typed, browserLocale());
    const problem = typed ? dateProblem(date, this.min(), this.max()) : null;
    if (!problem) {
      this.choose(date);
    } else {
      // Once per mistake, not again each time the field is left.
      if (problem !== this.problem())
        announce(this.messages().fieldError(this.field?.label() ?? this.ariaLabel() ?? '', this.explain(problem)));
      this.problem.set(problem);
      this.invalidDate.emit({ text: typed, problem });
      this.set(null);
    }
    // Render now, as React does, so the field is marked before the next key.
    this.changeDetector.detectChanges();
  }

  private explain(problem: DateProblem): string {
    const messages = this.messages();
    if (problem === 'tooEarly') return messages.dateTooEarly(this.min() ?? '');
    if (problem === 'tooLate') return messages.dateTooLate(this.max() ?? '');
    return messages.dateNotADate;
  }

  private set(date: string | null): void {
    if (date !== this.value()) {
      this.value.set(date);
      this.onChange(date);
    }
    // Also when the value stays null: the text may have become wrong, or right.
    this.onValidatorChange();
  }

  protected toggle(): void {
    if (this.overlayRef) this.close();
    else this.show();
  }

  private show(): void {
    const ref = this.overlay.create({
      hasBackdrop: true,
      // Invisible: it only catches the click outside.
      backdropClass: 'bg-transparent',
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(this.group())
        .withPositions([
          { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
          { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
        ]),
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });
    const view = ref.attach(new TemplatePortal(this.panel(), this.viewContainer));
    ref.backdropClick().subscribe(() => this.close());
    onOverlayEscape(ref, () => this.close());
    this.overlayRef = ref;
    this.open.set(true);
    // The chosen (or today's) day gets focus, as in React Aria's popover.
    view.detectChanges();
    ref.overlayElement.querySelector<HTMLElement>('[tabindex="0"][data-date]')?.focus();
  }

  protected close(): void {
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.open.set(false);
    this.button().nativeElement.focus();
  }

  writeValue(value: string | null): void {
    this.problem.set(null);
    this.value.set(value ?? null);
    // Also when the value was null already: a form that resets clears wrong text too.
    this.text.set(value ?? '');
  }

  // ── Validator: a form with a wrong date is invalid ──
  private onValidatorChange: () => void = () => undefined;

  validate(): ValidationErrors | null {
    const problem = this.problem();
    return problem ? { ffDate: { text: this.text(), problem } } : null;
  }
  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
}
