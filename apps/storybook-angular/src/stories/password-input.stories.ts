import { type Meta, type StoryObj } from '@storybook/angular';
import { FfPasswordInput } from '@frankframework/ui-angular';
import { flag, text } from '../../../storybook-shared/controls';

const meta: Meta = {
  title: 'Form controls/Password input',
  component: FfPasswordInput,
  argTypes: { placeholder: text(), disabled: flag() },
  args: { placeholder: '', disabled: false },
  render: (args) => ({
    props: args,
    template: `<ff-password-input class="w-80" aria-label="Password" autocomplete="off" value="correct horse" [placeholder]="placeholder" [disabled]="disabled" />`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Disabled: Story = { args: { disabled: true } };
