import { type Meta, type StoryObj } from '@storybook/angular';
import { FfMultiSelect } from '@frankframework/ui-angular';
import { eventOptions } from '../../../playground-shared/events';
import { flag, text } from '../../../storybook-shared/controls';

const meta: Meta = {
  title: 'Form controls/Multi-select',
  component: FfMultiSelect,
  argTypes: { placeholder: text(), disabled: flag() },
  args: { placeholder: undefined, disabled: false },
  render: (args) => ({
    props: { ...args, options: eventOptions },
    template: `<ff-multi-select class="w-80" aria-label="Events" [options]="options" [value]="['error']" [placeholder]="placeholder" [disabled]="disabled" />`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Disabled: Story = { args: { disabled: true } };
