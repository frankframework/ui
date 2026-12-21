import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormField, TimeField } from '@frankframework/ui-react';

const meta = {
  title: 'React/Form controls/Time field',
  component: TimeField,
  args: { defaultValue: '02:30' },
  render: (args) => (
    <FormField label="Maintenance at" className="w-40">
      <TimeField {...args} />
    </FormField>
  ),
} satisfies Meta<typeof TimeField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
