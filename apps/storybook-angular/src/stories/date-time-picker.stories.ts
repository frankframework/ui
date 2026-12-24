import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfDateTimePicker, FfFormField } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Form controls/Date-time picker',
  component: FfDateTimePicker,
  decorators: [moduleMetadata({ imports: [FfFormField] })],
  render: () => ({
    template: `<ff-form-field label="Starts at" class="w-90">
      <ff-date-time-picker value="2026-12-21T14:30" />
    </ff-form-field>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
