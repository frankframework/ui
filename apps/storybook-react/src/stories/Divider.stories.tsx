import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Divider } from '@frankframework/ui-react';
import { divider } from '@frankframework/ui-styles/internal';
import { choose } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Layout/Divider',
  component: Divider,
  argTypes: { orientation: choose(divider.variants.orientation) },
  args: { orientation: 'horizontal' },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => (
    <div className="flex items-center gap-2">
      <Button variant="secondary">Restart</Button>
      <Divider {...args} />
      <Button variant="danger-outline">Delete</Button>
    </div>
  ),
};
