import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfFormField, FfNumberField } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Form controls/Number field',
  component: FfNumberField,
  decorators: [moduleMetadata({ imports: [FfFormField] })],
  render: () => ({
    template: `<ff-form-field label="Replicas" help="0 to 10" class="w-60">
      <ff-number-field [min]="0" [max]="10" [value]="2" />
    </ff-form-field>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Percent: Story = {
  render: () => ({
    template: `<ff-form-field label="Replicas" help="0 to 10" class="w-60">
      <ff-number-field [min]="0" [max]="1" [step]="0.05" [value]="0.25" [formatOptions]="{ style: 'percent' }" />
    </ff-form-field>`,
  }),
};
