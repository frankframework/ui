import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusBadge, type Status } from '@frankframework/ui-react';
import { statusBadge, statuses } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Feedback/Status badge',
  component: StatusBadge,
  argTypes: {
    status: choose(statuses),
    size: choose(statusBadge.variants.size),
    label: text('Replaces the status name.'),
  },
  args: { status: 'healthy', size: 'sm' },
} satisfies Meta<typeof StatusBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Statuses: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      {(Object.keys(statuses) as Status[]).map((status) => (
        <StatusBadge key={status} {...args} status={status} />
      ))}
    </div>
  ),
};
