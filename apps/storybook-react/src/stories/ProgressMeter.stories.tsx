import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProgressMeter } from '@frankframework/ui-react';
import { progressMeter } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/Feedback/Progress meter',
  component: ProgressMeter,
  argTypes: {
    label: text(),
    value: { control: { type: 'range', min: 0, max: 100 } },
    valueText: text(),
    level: choose(progressMeter.variants.level, 'Follows the value unless set.'),
  },
  args: { label: 'Processor (CPU)', value: 45, valueText: '45% of 500m' },
  decorators: [inBox('w-[300px]')],
} satisfies Meta<typeof ProgressMeter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Levels: Story = {
  decorators: [inBox('w-[640px]')],
  render: () => (
    <div className="grid grid-cols-2 gap-6">
      <ProgressMeter label="Processor (CPU)" value={45} valueText="45% of 500m" />
      <ProgressMeter label="Memory (RAM)" value={72} valueText="72% of 1 GiB" />
      <ProgressMeter label="Memory (RAM)" value={88} valueText="88% of 1 GiB" />
      <ProgressMeter label="Storage" value={100} valueText="10 of 10 GiB" />
    </div>
  ),
};
