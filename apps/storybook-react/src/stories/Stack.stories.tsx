import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Divider, Stack } from '@frankframework/ui-react';
import { stack } from '@frankframework/ui-styles/internal';
import { choose, flag } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Layout/Stack',
  component: Stack,
  argTypes: {
    direction: choose(stack.variants.direction),
    gap: choose(stack.variants.gap),
    alignItems: choose(stack.variants.align),
    justifyContent: choose(stack.variants.justify),
    wrap: flag(),
  },
  args: { direction: 'horizontal', gap: 'sm', alignItems: 'center', wrap: true },
  render: (args) => (
    <Stack {...args}>
      <Button>Deploy</Button>
      <Button variant="secondary">Restart</Button>
      <Divider orientation="vertical" />
      <Button variant="danger-outline">Delete</Button>
    </Stack>
  ),
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
