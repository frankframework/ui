import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from '@frankframework/ui-react';
import { flag, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Form controls/Checkbox',
  component: Checkbox,
  argTypes: { children: text('The label.'), indeterminate: flag(), disabled: flag() },
  args: { children: 'Notify me', indeterminate: false, disabled: false },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = { args: { children: 'Disabled checked', defaultChecked: true, disabled: true } };
