import type { Meta, StoryObj } from '@storybook/react-vite';
import { Calendar } from '@frankframework/ui-react';

const meta = {
  title: 'React/Form controls/Calendar',
  component: Calendar,
  args: { 'aria-label': 'Release date', defaultValue: '2026-12-21', min: '2026-12-03' },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
