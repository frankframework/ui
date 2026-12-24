import { Component, signal } from '@angular/core';
import { FfFormField, FfMultiSelect } from '@frankframework/ui-angular';
import { eventOptions } from '../../../../playground-shared/events';

@Component({
  selector: 'app-multi-select-section',
  imports: [FfFormField, FfMultiSelect],
  host: { class: 'contents' },
  template: `
    <section class="flex flex-col gap-4">
      <header class="flex flex-col gap-1">
        <h2 class="font-heading text-title-section">Multi-select</h2>
        <p class="text-body text-secondary">
          Any number of options from a list that stays open while choosing. For a few options, use checkboxes.
        </p>
      </header>
      <div id="multi-selects" class="grid w-[760px] grid-cols-3 gap-4 p-1">
        <ff-form-field label="Events" [help]="events().length + ' chosen'">
          <ff-multi-select [options]="options" [(value)]="events" />
        </ff-form-field>
        <ff-form-field label="Alarms" required error="Choose at least one.">
          <ff-multi-select [options]="options" />
        </ff-form-field>
        <ff-form-field label="Archived">
          <ff-multi-select [options]="options" [value]="archived" disabled />
        </ff-form-field>
      </div>
    </section>
  `,
})
export class MultiSelectSection {
  protected readonly options = eventOptions;
  protected readonly events = signal(['error', 'timeout']);
  protected readonly archived = ['started', 'stopped', 'opened', 'closed'];
}
