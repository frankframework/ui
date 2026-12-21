import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextInput } from '@frankframework/ui-react';
import { flag, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/Form controls/Text input',
  component: TextInput,
  argTypes: { placeholder: text(), disabled: flag() },
  args: { placeholder: 'my-app', disabled: false, 'aria-label': 'Name' },
  decorators: [inBox('w-80')],
} satisfies Meta<typeof TextInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = { args: { defaultValue: 'frank-app', disabled: true } };
