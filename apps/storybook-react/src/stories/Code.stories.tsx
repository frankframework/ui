import type { Meta, StoryObj } from '@storybook/react-vite';
import { Code } from '@frankframework/ui-react';
import { flag, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Text & code/Code',
  component: Code,
  argTypes: { copyable: flag('With a button that copies the text.'), copyLabel: text() },
  args: { children: 'keystoreAlias', copyable: false },
} satisfies Meta<typeof Code>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Copyable: Story = { args: { copyable: true, copyLabel: 'Copy alias' } };
