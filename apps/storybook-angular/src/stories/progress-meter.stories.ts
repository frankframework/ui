import { type Meta, type StoryObj } from '@storybook/angular';
import { FfProgressMeter } from '@frankframework/ui-angular';
import { progressMeter } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

interface Args {
  label: string;
  value: number;
  valueText: string;
  level?: string;
}

const meta: Meta<Args> = {
  title: 'Feedback/Progress meter',
  component: FfProgressMeter,
  argTypes: {
    label: text(),
    value: { control: { type: 'range', min: 0, max: 100 }, description: 'Percentage; the level follows it.' },
    valueText: text('The value in words, like "45% of 500m".'),
    level: choose(progressMeter.variants.level, 'Follows the value unless set.'),
  },
  args: { label: 'Processor (CPU)', value: 45, valueText: '45% of 500m' },
  render: (args) => ({
    props: args,
    template: `<ff-progress-meter class="w-80" [label]="label" [value]="value" [valueText]="valueText" [level]="level" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Levels: Story = {
  render: () => ({
    template: `
      <div class="grid w-160 grid-cols-2 gap-6">
        <ff-progress-meter label="Processor (CPU)" [value]="45" valueText="45% of 500m" />
        <ff-progress-meter label="Memory (RAM)" [value]="72" valueText="72% of 1 GiB" />
        <ff-progress-meter label="Memory (RAM)" [value]="88" valueText="88% of 1 GiB" />
        <ff-progress-meter label="Storage" [value]="100" valueText="10 of 10 GiB" />
      </div>`,
  }),
};
