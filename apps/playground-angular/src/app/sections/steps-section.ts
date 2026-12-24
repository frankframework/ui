import { Component, signal } from '@angular/core';
import { LucideRocket } from '@lucide/angular';
import { FfStepper, FfTimeline, FfTimelineItem } from '@frankframework/ui-angular';
import { deploySteps, failedSteps } from '../../../../playground-shared/steps';

@Component({
  selector: 'app-steps-section',
  imports: [FfStepper, FfTimeline, FfTimelineItem, LucideRocket],
  host: { class: 'contents' },
  template: `
    <section class="flex flex-col gap-4">
      <header class="flex flex-col gap-1">
        <h2 class="font-heading text-title-section">Stepper and timeline</h2>
        <p class="text-body text-secondary">Where someone is in a task of several steps, and what happened before.</p>
      </header>
      <div id="steppers" class="flex w-[860px] flex-col gap-6 p-1">
        <ol
          ff-stepper
          aria-label="Deploy"
          [steps]="steps"
          [current]="step()"
          selectable
          (stepSelect)="step.set($event)"
        ></ol>
        <div class="grid grid-cols-2 gap-6">
          <ol
            ff-stepper
            aria-label="Deploy with an error"
            [steps]="failed"
            current="approve"
            orientation="vertical"
          ></ol>
          <ol ff-stepper aria-label="Deployed" [steps]="steps" [current]="null" orientation="vertical"></ol>
        </div>
      </div>
      <div id="timelines" class="w-[420px] p-1">
        <ol ff-timeline aria-label="History of Orders 1.2.0">
          <li ff-timeline-item title="Deployed to Test" time="Today, 14:30" tone="success">
            <svg icon lucideRocket></svg>
            Took 42 seconds.
          </li>
          <li ff-timeline-item title="Check failed" time="Today, 14:12" tone="error">
            The property jdbc.url is empty.
          </li>
          <li ff-timeline-item title="Approval asked" time="Yesterday" tone="info"></li>
          <li ff-timeline-item title="Uploaded"></li>
        </ol>
      </div>
    </section>
  `,
})
export class StepsSection {
  protected readonly steps = deploySteps;
  protected readonly failed = failedSteps;
  protected readonly step = signal<string | null>('approve');
}
