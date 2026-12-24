import { useState } from 'react';
import { Rocket } from 'lucide-react';
import { Stepper, Timeline, TimelineItem } from '@frankframework/ui-react';
import { deploySteps, failedSteps } from '../../../playground-shared/steps';

export function StepsSection() {
  const [step, setStep] = useState<string | null>('approve');
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h2 className="font-heading text-title-section">Stepper and timeline</h2>
        <p className="text-body text-secondary">
          Where someone is in a task of several steps, and what happened before.
        </p>
      </header>
      <div id="steppers" className="flex w-[860px] flex-col gap-6 p-1">
        <Stepper aria-label="Deploy" steps={deploySteps} current={step} onStepSelect={setStep} />
        <div className="grid grid-cols-2 gap-6">
          <Stepper aria-label="Deploy with an error" steps={failedSteps} current="approve" orientation="vertical" />
          <Stepper aria-label="Deployed" steps={deploySteps} current={null} orientation="vertical" />
        </div>
      </div>
      <div id="timelines" className="w-[420px] p-1">
        <Timeline aria-label="History of Orders 1.2.0">
          <TimelineItem title="Deployed to Test" time="Today, 14:30" tone="success" icon={<Rocket />}>
            Took 42 seconds.
          </TimelineItem>
          <TimelineItem title="Check failed" time="Today, 14:12" tone="error">
            The property jdbc.url is empty.
          </TimelineItem>
          <TimelineItem title="Approval asked" time="Yesterday" tone="info" />
          <TimelineItem title="Uploaded" />
        </Timeline>
      </div>
    </section>
  );
}
