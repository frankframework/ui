import { type Meta, type StoryObj } from '@storybook/angular';
import { FfTextInput } from '@frankframework/ui-angular';
import { flag, text } from '../../../storybook-shared/controls';

interface Args {
  placeholder: string;
  value: string;
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Form controls/Text input',
  component: FfTextInput,
  argTypes: { placeholder: text(), value: text(), disabled: flag() },
  args: { placeholder: 'my-app', value: '', disabled: false },
  render: (args) => ({
    props: args,
    template: `<input ff-input class="w-80" aria-label="Name" [placeholder]="placeholder" [value]="value" [disabled]="disabled" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Disabled: Story = { args: { value: 'frank-app', disabled: true } };
