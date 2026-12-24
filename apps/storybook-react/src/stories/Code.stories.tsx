import type { Meta, StoryObj } from '@storybook/react-vite';
import { Code } from '@frankframework/ui-react';

const meta = {
  title: 'React/Text & code/Code',
  component: Code,
  args: { children: 'keystoreAlias' },
} satisfies Meta<typeof Code>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
