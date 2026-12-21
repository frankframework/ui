import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from '@frankframework/ui-react';
import { flag, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';
import { ranges } from './data';

const meta = {
  title: 'React/Form controls/Select',
  component: Select,
  argTypes: { placeholder: text(), disabled: flag() },
  args: { options: ranges, 'aria-label': 'Time range', placeholder: 'Choose a time range', disabled: false },
  decorators: [inBox('w-60')],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = { args: { defaultValue: '1h', disabled: true } };
