import { type Meta, type StoryObj } from '@storybook/angular';
import { FfCheckbox } from '@frankframework/ui-angular';
import { flag, text } from '../../../storybook-shared/controls';

interface Args {
  label: string;
  checked: boolean;
  indeterminate: boolean;
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Form controls/Checkbox',
  component: FfCheckbox,
  argTypes: { label: text(), checked: flag(), indeterminate: flag('Some, not all, of a group.'), disabled: flag() },
  args: { label: 'Notifications', checked: true, indeterminate: false, disabled: false },
  render: (args) => ({
    props: args,
    template: `<ff-checkbox [(checked)]="checked" [indeterminate]="indeterminate" [disabled]="disabled">{{ label }}</ff-checkbox>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Disabled: Story = { args: { label: 'Disabled checked', disabled: true } };
