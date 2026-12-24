import { useState } from 'react';
import { FormField, MultiSelect } from '@frankframework/ui-react';
import { eventOptions } from '../../../playground-shared/events';

export function MultiSelectSection() {
  const [events, setEvents] = useState(['error', 'timeout']);
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h2 className="font-heading text-title-section">Multi-select</h2>
        <p className="text-body text-secondary">
          Any number of options from a list that stays open while choosing. For a few options, use checkboxes.
        </p>
      </header>
      <div id="multi-selects" className="grid w-[760px] grid-cols-3 gap-4 p-1">
        <FormField label="Events" help={`${events.length} chosen`}>
          <MultiSelect options={eventOptions} value={events} onChange={setEvents} />
        </FormField>
        <FormField label="Alarms" required error="Choose at least one.">
          <MultiSelect options={eventOptions} />
        </FormField>
        <FormField label="Archived">
          <MultiSelect options={eventOptions} defaultValue={['started', 'stopped', 'opened', 'closed']} disabled />
        </FormField>
      </div>
    </section>
  );
}
