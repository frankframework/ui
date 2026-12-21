import { type Meta, type StoryObj } from '@storybook/angular';
import { FfTextarea } from '@frankframework/ui-angular';
import { flag, text } from '../../../storybook-shared/controls';

interface Args {
  placeholder: string;
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Form controls/Textarea',
  component: FfTextarea,
  argTypes: { placeholder: text(), disabled: flag() },
  args: { placeholder: 'Describe the change…', disabled: false },
  render: (args) => ({
    props: args,
    template: `<textarea ff-textarea class="w-80" aria-label="Change note" [placeholder]="placeholder" [disabled]="disabled"></textarea>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
