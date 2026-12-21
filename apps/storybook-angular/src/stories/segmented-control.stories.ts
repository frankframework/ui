import { type Meta, type StoryObj } from '@storybook/angular';
import { FfSegmentedControl, type SelectOption } from '@frankframework/ui-angular';

const periods: SelectOption[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];

interface Args {
  value: string | null;
}

const meta: Meta<Args> = {
  title: 'Form controls/Segmented control',
  component: FfSegmentedControl,
  argTypes: { value: { control: 'select', options: periods.map((period) => period.value) } },
  args: { value: 'day' },
  render: (args) => ({
    props: { ...args, periods },
    template: `<ff-segmented-control aria-label="Period" [options]="periods" [(value)]="value" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
