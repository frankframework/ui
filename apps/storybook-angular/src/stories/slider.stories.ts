import { type Meta, type StoryObj } from '@storybook/angular';
import { FfSlider } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Form controls/Slider',
  component: FfSlider,
  render: () => ({
    template: `<ff-slider label="Retention" class="w-80" [value]="30" [max]="90" [formatOptions]="{ style: 'unit', unit: 'day' }" />`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Range: Story = {
  render: () => ({
    template: `<ff-slider label="Response time" class="w-80" [value]="[200, 800]" [max]="2000" [step]="50" [thumbLabels]="['Fastest', 'Slowest']" />`,
  }),
};
