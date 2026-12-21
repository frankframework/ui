import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfDatePicker, FfFormField } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Form controls/Date picker',
  component: FfDatePicker,
  decorators: [moduleMetadata({ imports: [FfFormField] })],
  render: () => ({
    template: `<ff-form-field label="Start date" help="From 3 December 2026" class="w-60">
      <ff-date-picker value="2026-12-21" min="2026-12-03" max="2027-03-31" />
    </ff-form-field>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
