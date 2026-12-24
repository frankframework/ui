import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProgressBar } from '@frankframework/ui-react';
import { progressBar } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/Feedback/Progress bar',
  component: ProgressBar,
  argTypes: {
    label: text(),
    value: { control: { type: 'range', min: 0, max: 100 } },
    tone: choose(progressBar.variants.tone),
  },
  args: { label: 'Uploading configuration', value: 45, tone: 'action' },
  decorators: [inBox('w-80')],
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <ProgressBar label="Uploading configuration" value={45} />
      <ProgressBar label="Checking files" value={100} valueText="Done, 8 files" tone="success" />
      <ProgressBar label="Restoring backup" value={62} valueText="Failed at 62%" tone="error" />
    </div>
  ),
};

export const Indeterminate: Story = {
  render: () => <ProgressBar label="Deploying to Test" />,
};
