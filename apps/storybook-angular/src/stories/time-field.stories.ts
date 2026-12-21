import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfFormField, FfTimeField } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Form controls/Time field',
  component: FfTimeField,
  decorators: [moduleMetadata({ imports: [FfFormField, FfTimeField] })],
  render: () => ({
    template: `<ff-form-field label="Maintenance at" class="w-40"><input type="time" ff-time-field value="02:30" /></ff-form-field>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
