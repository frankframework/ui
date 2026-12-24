import type { Meta, StoryObj } from '@storybook/react-vite';
import { DateRangePicker, FormField } from '@frankframework/ui-react';

const meta = {
  title: 'React/Form controls/Date range picker',
  component: DateRangePicker,
  render: () => (
    <FormField label="Period" className="w-90">
      <DateRangePicker defaultValue={{ start: '2026-12-07', end: '2026-12-18' }} />
    </FormField>
  ),
} satisfies Meta<typeof DateRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
