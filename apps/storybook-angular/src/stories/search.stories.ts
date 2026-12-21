import { type Meta, type StoryObj } from '@storybook/angular';
import { FfSearch } from '@frankframework/ui-angular';
import { flag, text } from '../../../storybook-shared/controls';

interface Args {
  placeholder: string;
  value: string;
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Form controls/Search',
  component: FfSearch,
  argTypes: { placeholder: text(), value: text(), disabled: flag() },
  args: { placeholder: 'Search applications…', value: '', disabled: false },
  render: (args) => ({
    props: args,
    template: `<ff-search class="w-60" [placeholder]="placeholder" [(value)]="value" [disabled]="disabled" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
