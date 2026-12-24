import type { Meta, StoryObj } from '@storybook/react-vite';
import { MultiSelect } from '@frankframework/ui-react';
import { eventOptions } from '../../../playground-shared/events';
import { flag, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/Form controls/Multi-select',
  component: MultiSelect,
  argTypes: { placeholder: text(), disabled: flag() },
  args: { options: eventOptions, defaultValue: ['error'], disabled: false, 'aria-label': 'Events' },
  decorators: [inBox('w-80')],
} satisfies Meta<typeof MultiSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = { args: { disabled: true } };
