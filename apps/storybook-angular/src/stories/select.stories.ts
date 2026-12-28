import { type Meta, type StoryObj } from '@storybook/angular';
import { FfSelect, type SelectOption } from '@frankframework/ui-angular';
import { flag, text } from '../../../storybook-shared/controls';

const ranges: SelectOption[] = [
  { value: '15m', label: 'Last 15 minutes' },
  { value: '1h', label: 'Last hour' },
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days', disabled: true },
];

interface Args {
  placeholder: string;
  value: string | null;
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Form controls/Select',
  component: FfSelect,
  argTypes: {
    placeholder: text('Shown while nothing is chosen.'),
    value: { control: 'select', options: [null, ...ranges.map((range) => range.value)] },
    disabled: flag(),
  },
  args: { placeholder: 'Choose a time range', value: '15m', disabled: false },
  render: (args) => ({
    props: { ...args, ranges },
    template: `<ff-select class="w-60" aria-label="Time range" [options]="ranges" [placeholder]="placeholder" [(value)]="value" [disabled]="disabled" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Disabled: Story = { args: { value: '1h', disabled: true } };
