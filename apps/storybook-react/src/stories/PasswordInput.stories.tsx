import type { Meta, StoryObj } from '@storybook/react-vite';
import { PasswordInput } from '@frankframework/ui-react';
import { flag, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/Form controls/Password input',
  component: PasswordInput,
  argTypes: { placeholder: text(), disabled: flag() },
  args: {
    placeholder: '',
    disabled: false,
    defaultValue: 'correct horse',
    'aria-label': 'Password',
    autoComplete: 'off',
  },
  decorators: [inBox('w-80')],
} satisfies Meta<typeof PasswordInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = { args: { disabled: true } };
