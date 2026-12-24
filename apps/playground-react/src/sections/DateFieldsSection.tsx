import { useState } from 'react';
import { DateRangePicker, DateTimePicker, FormField, type DateRange } from '@frankframework/ui-react';

export function DateFieldsSection() {
  const [start, setStart] = useState<string | null>('2026-12-21T02:30');
  const [period, setPeriod] = useState<DateRange>({ start: '2026-12-07', end: '2026-12-18' });
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h2 className="font-heading text-title-section">Date and time, and date range</h2>
        <p className="text-body text-secondary">
          Two fields that give one value: null until a date and time are both filled in; a range whose end is never
          before its start.
        </p>
      </header>
      <div id="date-fields" className="grid w-[860px] grid-cols-2 items-start gap-4 p-1">
        <FormField label="Maintenance" help={`From 3 December 2026, 09:00. Now: ${start ?? 'none'}`}>
          <DateTimePicker value={start} onChange={setStart} min="2026-12-03T09:00" />
        </FormField>
        <FormField label="Period" help={`Now: ${period.start ?? 'none'} to ${period.end ?? 'none'}`}>
          <DateRangePicker value={period} onChange={setPeriod} min="2026-12-03" />
        </FormField>
        <FormField label="Deployed at" required error="Choose when it was deployed.">
          <DateTimePicker />
        </FormField>
        <FormField label="Archived period">
          <DateRangePicker defaultValue={{ start: '2026-01-01', end: null }} disabled />
        </FormField>
      </div>
    </section>
  );
}
