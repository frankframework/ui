import { Avatar, CountBadge, Panel, ProgressBar, Skeleton, Stat } from '@frankframework/ui-react';
import { picture } from '../../../playground-shared/display';

export function DisplaySection() {
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h2 className="font-heading text-title-section">Progress, numbers and people</h2>
        <p className="text-body text-secondary">
          How far a task is, shapes while content loads, a person, a count, and one number that matters.
        </p>
      </header>
      <div id="progress-bars" className="grid w-[640px] grid-cols-2 gap-6 p-1">
        <ProgressBar label="Uploading configuration" value={45} />
        <ProgressBar label="Deploying to Test" />
        <ProgressBar label="Checking files" value={100} valueText="Done, 8 files" tone="success" />
        <ProgressBar label="Restoring backup" value={62} valueText="Failed at 62%" tone="error" />
      </div>
      <div id="display" className="flex w-[640px] flex-col gap-6 p-1">
        <div className="flex items-center gap-3">
          <Avatar name="Frank de Vries" size="sm" />
          <Avatar name="Frank de Vries" />
          <Avatar name="frank" size="lg" />
          <Avatar name="With a picture" src={picture} size="lg" />
          <Avatar name="Broken picture" src="/no-such-picture.png" />
          <CountBadge count={3} label="3 messages" />
          <CountBadge count={12} label="12 new" tone="action" />
          <CountBadge count={128} label="128 errors" tone="error" />
        </div>
        <div className="flex items-center gap-3" aria-busy="true">
          <Skeleton shape="circle" />
          <span className="flex w-60 flex-col gap-2">
            <Skeleton className="w-40" />
            <Skeleton />
          </span>
          <Skeleton shape="block" className="h-16 w-40" />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Panel>
            <Stat label="Messages today" value="12,480" change="8% more than yesterday" trend="up" tone="good" />
          </Panel>
          <Panel>
            <Stat label="Errors" value={37} change="12 more than yesterday" trend="up" tone="bad" />
          </Panel>
          <Panel>
            <Stat label="Response time" value={218} unit="ms" change="No change" trend="flat" />
          </Panel>
        </div>
      </div>
    </section>
  );
}
