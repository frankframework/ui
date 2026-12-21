import type { Meta, StoryObj } from '@storybook/react-vite';
import { Inbox, Upload } from 'lucide-react';
import { Button, EmptyState } from '@frankframework/ui-react';
import { text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/Feedback/Empty state',
  component: EmptyState,
  argTypes: { title: text(), description: text() },
  args: {
    title: 'No configuration yet',
    description: 'Upload a .jar to Test. From there you promote it to Acceptance and Production.',
  },
  decorators: [inBox('w-[480px] rounded-lg border border-default bg-surface')],
  render: (args) => (
    <EmptyState {...args} icon={<Inbox />}>
      <Button>
        <Upload /> Upload configuration
      </Button>
    </EmptyState>
  ),
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
