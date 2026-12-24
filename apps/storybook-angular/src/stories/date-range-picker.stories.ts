import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfDateRangePicker, FfFormField } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Form controls/Date range picker',
  component: FfDateRangePicker,
  decorators: [moduleMetadata({ imports: [FfFormField] })],
  render: () => ({
    template: `<ff-form-field label="Period" class="w-90">
      <ff-date-range-picker [value]="{ start: '2026-12-07', end: '2026-12-18' }" />
    </ff-form-field>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
