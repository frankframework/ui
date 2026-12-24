import type { Meta, StoryObj } from '@storybook/react-vite';
import { Rocket } from 'lucide-react';
import { Timeline, TimelineItem } from '@frankframework/ui-react';

const meta = {
  title: 'React/Data display/Timeline',
  component: Timeline,
  args: {
    'aria-label': 'History',
    className: 'w-100',
    children: (
      <>
        <TimelineItem title="Deployed to Test" time="Today, 14:30" tone="success" icon={<Rocket />}>
          Took 42 seconds.
        </TimelineItem>
        <TimelineItem title="Check failed" time="Today, 14:12" tone="error">
          The property jdbc.url is empty.
        </TimelineItem>
        <TimelineItem title="Uploaded" time="Yesterday" />
      </>
    ),
  },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
