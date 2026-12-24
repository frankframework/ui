import { Component, signal } from '@angular/core';
import { FfDateRangePicker, FfDateTimePicker, FfFormField, type DateRange } from '@frankframework/ui-angular';

@Component({
  selector: 'app-date-fields-section',
  imports: [FfDateRangePicker, FfDateTimePicker, FfFormField],
  host: { class: 'contents' },
  template: `
    <section class="flex flex-col gap-4">
      <header class="flex flex-col gap-1">
        <h2 class="font-heading text-title-section">Date and time, and date range</h2>
        <p class="text-body text-secondary">
          Two fields that give one value: null until a date and time are both filled in; a range whose end is never
          before its start.
        </p>
      </header>
      <div id="date-fields" class="grid w-[860px] grid-cols-2 items-start gap-4 p-1">
        <ff-form-field label="Maintenance" [help]="'From 3 December 2026, 09:00. Now: ' + (start() ?? 'none')">
          <ff-date-time-picker [(value)]="start" min="2026-12-03T09:00" />
        </ff-form-field>
        <ff-form-field label="Period" [help]="'Now: ' + (period().start ?? 'none') + ' to ' + (period().end ?? 'none')">
          <ff-date-range-picker [(value)]="period" min="2026-12-03" />
        </ff-form-field>
        <ff-form-field label="Deployed at" required error="Choose when it was deployed.">
          <ff-date-time-picker />
        </ff-form-field>
        <ff-form-field label="Archived period">
          <ff-date-range-picker [value]="archived" disabled />
        </ff-form-field>
      </div>
    </section>
  `,
})
export class DateFieldsSection {
  protected readonly start = signal<string | null>('2026-12-21T02:30');
  protected readonly period = signal<DateRange>({ start: '2026-12-07', end: '2026-12-18' });
  protected readonly archived: DateRange = { start: '2026-01-01', end: null };
}
