import { type Meta, type StoryObj } from '@storybook/angular';
import { FfCode } from '@frankframework/ui-angular';
import { flag, text } from '../../../storybook-shared/controls';

interface Args {
  copyable: boolean;
  copyLabel: string | undefined;
}

const meta: Meta<Args> = {
  title: 'Text & code/Code',
  component: FfCode,
  argTypes: { copyable: flag('With a button that copies the text.'), copyLabel: text() },
  args: { copyable: false, copyLabel: undefined },
  render: (args) => ({
    props: args,
    template: `<code ff-code [copyable]="copyable" [copyLabel]="copyLabel">keystoreAlias</code>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Copyable: Story = { args: { copyable: true, copyLabel: 'Copy alias' } };
