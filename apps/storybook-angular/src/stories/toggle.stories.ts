import { type Meta, type StoryObj } from '@storybook/angular';
import { FfToggle } from '@frankframework/ui-angular';
import { flag, text } from '../../../storybook-shared/controls';

interface Args {
  label: string;
  checked: boolean;
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Form controls/Toggle',
  component: FfToggle,
  argTypes: { label: text(), checked: flag(), disabled: flag() },
  args: { label: 'Auto-restart', checked: true, disabled: false },
  render: (args) => ({
    props: args,
    template: `<ff-toggle [(checked)]="checked" [disabled]="disabled">{{ label }}</ff-toggle>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Disabled: Story = { args: { label: 'Disabled on', disabled: true } };
