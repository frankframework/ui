import type { Meta, StoryObj } from '@storybook/react-vite';
import { CountBadge } from '@frankframework/ui-react';
import { countBadge } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Feedback/Count badge',
  component: CountBadge,
  argTypes: {
    count: { control: 'number' },
    max: { control: 'number' },
    label: text('For screen readers.'),
    tone: choose(countBadge.variants.tone),
  },
  args: { count: 3, max: 99, label: '3 unread messages', tone: 'neutral' },
} satisfies Meta<typeof CountBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="flex gap-2">
      <CountBadge count={3} label="3 messages" />
      <CountBadge count={12} label="12 new" tone="action" />
      <CountBadge count={128} label="128 errors" tone="error" />
    </div>
  ),
};
