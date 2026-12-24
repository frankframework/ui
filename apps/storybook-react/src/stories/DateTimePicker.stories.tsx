import type { Meta, StoryObj } from '@storybook/react-vite';
import { DateTimePicker, FormField } from '@frankframework/ui-react';

const meta = {
  title: 'React/Form controls/Date-time picker',
  component: DateTimePicker,
  render: () => (
    <FormField label="Starts at" className="w-90">
      <DateTimePicker defaultValue="2026-12-21T14:30" />
    </FormField>
  ),
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
