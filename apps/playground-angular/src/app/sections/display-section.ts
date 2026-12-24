import { Component } from '@angular/core';
import { FfAvatar, FfCountBadge, FfPanel, FfProgressBar, FfSkeleton, FfStat } from '@frankframework/ui-angular';
import { picture } from '../../../../playground-shared/display';

@Component({
  selector: 'app-display-section',
  imports: [FfAvatar, FfCountBadge, FfPanel, FfProgressBar, FfSkeleton, FfStat],
  host: { class: 'contents' },
  template: `
    <section class="flex flex-col gap-4">
      <header class="flex flex-col gap-1">
        <h2 class="font-heading text-title-section">Progress, numbers and people</h2>
        <p class="text-body text-secondary">
          How far a task is, shapes while content loads, a person, a count, and one number that matters.
        </p>
      </header>
      <div id="progress-bars" class="grid w-[640px] grid-cols-2 gap-6 p-1">
        <ff-progress-bar label="Uploading configuration" [value]="45" />
        <ff-progress-bar label="Deploying to Test" />
        <ff-progress-bar label="Checking files" [value]="100" valueText="Done, 8 files" tone="success" />
        <ff-progress-bar label="Restoring backup" [value]="62" valueText="Failed at 62%" tone="error" />
      </div>
      <div id="display" class="flex w-[640px] flex-col gap-6 p-1">
        <div class="flex items-center gap-3">
          <ff-avatar name="Frank de Vries" size="sm" />
          <ff-avatar name="Frank de Vries" />
          <ff-avatar name="frank" size="lg" />
          <ff-avatar name="With a picture" [src]="picture" size="lg" />
          <ff-avatar name="Broken picture" src="/no-such-picture.png" />
          <ff-count-badge [count]="3" label="3 messages" />
          <ff-count-badge [count]="12" label="12 new" tone="action" />
          <ff-count-badge [count]="128" label="128 errors" tone="error" />
        </div>
        <div class="flex items-center gap-3" aria-busy="true">
          <ff-skeleton shape="circle" />
          <span class="flex w-60 flex-col gap-2">
            <ff-skeleton class="w-40" />
            <ff-skeleton />
          </span>
          <ff-skeleton shape="block" class="h-16 w-40" />
        </div>
        <div class="grid grid-cols-3 gap-4">
          <div ff-panel>
            <ff-stat label="Messages today" value="12,480" change="8% more than yesterday" trend="up" tone="good" />
          </div>
          <div ff-panel>
            <ff-stat label="Errors" [value]="37" change="12 more than yesterday" trend="up" tone="bad" />
          </div>
          <div ff-panel>
            <ff-stat label="Response time" [value]="218" unit="ms" change="No change" trend="flat" />
          </div>
        </div>
      </div>
    </section>
  `,
})
export class DisplaySection {
  protected readonly picture = picture;
}
