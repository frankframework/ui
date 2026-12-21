import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfFormField, FfTextInput } from '@frankframework/ui-angular';
import { flag, text } from '../../../storybook-shared/controls';

type Args = FfFormField;

const meta: Meta<Args> = {
  title: 'Form controls/Form field',
  component: FfFormField,
  decorators: [moduleMetadata({ imports: [FfTextInput] })],
  argTypes: {
    label: text(),
    help: text('Help text below the control.'),
    error: text('Replaces the help text and marks the control as invalid.'),
    required: flag(),
  },
  args: { label: 'Name', help: 'Lowercase letters, numbers and dashes.', required: true },
  render: (args) => ({
    props: args,
    template: `<ff-form-field class="w-80" ${argsToTemplate(args)}><input ff-input placeholder="my-app" /></ff-form-field>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const WithError: Story = {
  args: { help: undefined, error: 'Use only lowercase letters, numbers and dashes.' },
};
