import type { Meta, StoryObj } from '@storybook/react-vite';
import { DatePicker, FormField } from '@frankframework/ui-react';

const meta = {
  title: 'React/Form controls/Date picker',
  component: DatePicker,
  args: { defaultValue: '2026-12-21', min: '2026-12-03', max: '2027-03-31' },
  render: (args) => (
    <FormField label="Start date" help="From 3 December 2026" className="w-60">
      <DatePicker {...args} />
    </FormField>
  ),
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
