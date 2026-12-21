import type { Meta, StoryObj } from '@storybook/react-vite';
import { Slider } from '@frankframework/ui-react';

const meta = {
  title: 'React/Form controls/Slider',
  component: Slider,
  args: {
    label: 'Retention',
    defaultValue: 30,
    max: 90,
    formatOptions: { style: 'unit', unit: 'day' },
    className: 'w-80',
  },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Range: Story = {
  args: {
    label: 'Response time',
    defaultValue: [200, 800],
    max: 2000,
    step: 50,
    formatOptions: undefined,
    thumbLabels: ['Fastest', 'Slowest'],
  },
};
