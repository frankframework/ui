import type { Meta, StoryObj } from '@storybook/react-vite';
import { SegmentedControl } from '@frankframework/ui-react';
import { periods } from './data';

const meta = {
  title: 'React/Form controls/Segmented control',
  component: SegmentedControl,
  args: { options: periods, 'aria-label': 'Period', defaultValue: 'day' },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
