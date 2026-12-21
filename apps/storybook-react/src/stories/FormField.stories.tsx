import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormField, TextInput } from '@frankframework/ui-react';
import { flag, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Form controls/Form field',
  component: FormField,
  argTypes: {
    label: text(),
    help: text('A hint below the control.'),
    error: text('Replaces the hint and marks the control invalid.'),
    required: flag(),
  },
  // The control is in the render function.
  args: { label: 'Name', help: 'Lowercase letters, numbers and dashes.', required: true, children: null },
  render: (args) => (
    <div className="w-80">
      <FormField {...args}>
        <TextInput placeholder="my-app" />
      </FormField>
    </div>
  ),
} satisfies Meta<typeof FormField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithError: Story = {
  args: { help: undefined, error: 'Use only lowercase letters, numbers and dashes.' },
  render: (args) => (
    <div className="w-80">
      <FormField {...args}>
        <TextInput defaultValue="My App" />
      </FormField>
    </div>
  ),
};
