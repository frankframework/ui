import { type Meta, type StoryObj } from '@storybook/angular';
import { FfCodeBlock } from '@frankframework/ui-angular';
import { command, yaml } from '../../../playground-shared/code';
import { flag, text } from '../../../storybook-shared/controls';

interface Args {
  title: string | undefined;
  label: string | undefined;
  code: string;
  wrap: boolean;
  hideCopy: boolean;
}

const meta: Meta<Args> = {
  title: 'Text & code/Code block',
  component: FfCodeBlock,
  argTypes: { title: text(), code: text(), wrap: flag('Long lines wrap.'), hideCopy: flag() },
  args: { title: 'apisix.yaml', label: undefined, code: yaml, wrap: false, hideCopy: false },
  render: (args) => ({
    props: args,
    template: `<ff-code-block class="w-120" [title]="title" [aria-label]="label" [code]="code" [wrap]="wrap" [hideCopy]="hideCopy" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Command: Story = { args: { title: undefined, label: 'DNS record', code: command } };

export const Wrapped: Story = { args: { wrap: true } };
