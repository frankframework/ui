import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfStat } from '@frankframework/ui-angular';
import { stat } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

const meta: Meta = {
  title: 'Data display/Stat',
  component: FfStat,
  decorators: [moduleMetadata({ imports: [FfStat] })],
  argTypes: {
    label: text(),
    value: text(),
    unit: text(),
    change: text(),
    trend: { control: 'select', options: ['up', 'down', 'flat'] },
    tone: choose(stat.variants.tone),
  },
  args: {
    label: 'Messages today',
    value: '12,480',
    unit: '',
    change: '8% more than yesterday',
    trend: 'up',
    tone: 'good',
  },
  render: (args) => ({
    props: args,
    template: `<ff-stat [label]="label" [value]="value" [unit]="unit" [change]="change" [trend]="trend" [tone]="tone" />`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Tones: Story = {
  render: () => ({
    template: `<div class="flex gap-10"><ff-stat label="Messages today" value="12,480" change="8% more than yesterday" trend="up" tone="good" /><ff-stat label="Errors" [value]="37" change="12 more than yesterday" trend="up" tone="bad" /><ff-stat label="Response time" [value]="218" unit="ms" change="No change" trend="flat" /></div>`,
  }),
};
