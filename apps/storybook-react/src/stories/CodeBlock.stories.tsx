import type { Meta, StoryObj } from '@storybook/react-vite';
import { CodeBlock } from '@frankframework/ui-react';
import { command, yaml } from '../../../playground-shared/code';
import { flag, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/Text & code/Code block',
  component: CodeBlock,
  argTypes: { title: text(), code: text(), wrap: flag('Long lines wrap.'), hideCopy: flag() },
  args: { title: 'apisix.yaml', code: yaml, wrap: false, hideCopy: false },
  decorators: [inBox('w-[480px]')],
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Command: Story = { args: { title: undefined, 'aria-label': 'DNS record', code: command } };

export const Wrapped: Story = { args: { wrap: true } };
