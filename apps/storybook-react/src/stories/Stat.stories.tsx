import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stat } from '@frankframework/ui-react';
import { stat } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Data display/Stat',
  component: Stat,
  argTypes: {
    label: text(),
    value: text(),
    unit: text(),
    change: text(),
    trend: { control: 'select', options: ['up', 'down', 'flat'] },
    tone: choose(stat.variants.tone),
  },
  args: {
    label: 'Messages today',
    value: '12,480',
    unit: '',
    change: '8% more than yesterday',
    trend: 'up',
    tone: 'good',
  },
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="flex gap-10">
      <Stat label="Messages today" value="12,480" change="8% more than yesterday" trend="up" tone="good" />
      <Stat label="Errors" value={37} change="12 more than yesterday" trend="up" tone="bad" />
      <Stat label="Response time" value={218} unit="ms" change="No change" trend="flat" />
    </div>
  ),
};
