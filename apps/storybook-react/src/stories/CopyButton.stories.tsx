import type { Meta, StoryObj } from '@storybook/react-vite';
import { CopyButton } from '@frankframework/ui-react';

const meta = {
  title: 'React/Text & code/Copy button',
  component: CopyButton,
  args: { value: '7f3a-91', label: 'Copy client id' },
} satisfies Meta<typeof CopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
