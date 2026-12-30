import { type Meta, type StoryObj } from '@storybook/angular';
import { FfSearch } from '@frankframework/ui-angular';
import { flag, text } from '../../../storybook-shared/controls';

interface Args {
  placeholder: string;
  shortcut: string;
  value: string;
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Form controls/Search',
  component: FfSearch,
  argTypes: {
    placeholder: text(),
    shortcut: text('Key that focuses it from anywhere on the page, like / or Ctrl+K'),
    value: text(),
    disabled: flag(),
  },
  args: { placeholder: 'Search applications…', shortcut: '', value: '', disabled: false },
  render: (args) => ({
    props: args,
    template: `<ff-search class="w-60" [placeholder]="placeholder" [shortcut]="shortcut" [(value)]="value" [disabled]="disabled" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
