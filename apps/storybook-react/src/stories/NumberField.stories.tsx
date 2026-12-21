import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormField, NumberField } from '@frankframework/ui-react';

const meta = {
  title: 'React/Form controls/Number field',
  component: NumberField,
  args: { min: 0, max: 10, defaultValue: 2 },
  render: (args) => (
    <FormField label="Replicas" help="0 to 10" className="w-60">
      <NumberField {...args} />
    </FormField>
  ),
} satisfies Meta<typeof NumberField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Percent: Story = {
  args: { min: 0, max: 1, step: 0.05, defaultValue: 0.25, formatOptions: { style: 'percent' } },
};
