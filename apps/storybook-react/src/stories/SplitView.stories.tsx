import type { Meta, StoryObj } from '@storybook/react-vite';
import { SplitView } from '@frankframework/ui-react';

const meta = {
  title: 'React/Layout/Split view',
  component: SplitView,
  args: {
    label: 'Adapters',
    className: 'h-60 w-xl rounded-md border border-default',
    start: <p className="p-3 text-body text-secondary">Adapters</p>,
    end: <p className="p-3 text-body text-secondary">Details</p>,
  },
} satisfies Meta<typeof SplitView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Vertical: Story = { args: { orientation: 'vertical', label: 'Log', defaultSize: 60 } };
