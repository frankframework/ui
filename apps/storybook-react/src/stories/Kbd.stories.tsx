import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kbd } from '@frankframework/ui-react';

const meta = {
  title: 'React/Text & code/Keyboard key',
  component: Kbd,
  render: () => (
    <span className="inline-flex items-center gap-1">
      <Kbd>Ctrl</Kbd>
      <Kbd>K</Kbd>
    </span>
  ),
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
