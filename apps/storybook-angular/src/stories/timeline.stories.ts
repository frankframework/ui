import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucideRocket } from '@lucide/angular';
import { FfTimeline, FfTimelineItem } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Data display/Timeline',
  component: FfTimeline,
  decorators: [moduleMetadata({ imports: [FfTimelineItem, LucideRocket] })],
  render: () => ({
    template: `
      <ol ff-timeline aria-label="History" class="w-100">
        <li ff-timeline-item title="Deployed to Test" time="Today, 14:30" tone="success">
          <svg icon lucideRocket></svg> Took 42 seconds.
        </li>
        <li ff-timeline-item title="Check failed" time="Today, 14:12" tone="error">The property jdbc.url is empty.</li>
        <li ff-timeline-item title="Uploaded" time="Yesterday"></li>
      </ol>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
