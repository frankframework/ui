import type { Meta, StoryObj } from '@storybook/react-vite';
import { Grid, Panel } from '@frankframework/ui-react';
import { grid } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Layout/Grid',
  component: Grid,
  argTypes: {
    columns: { control: 'select', options: ['auto', 1, 2, 3, 4, 6, 12] },
    gap: choose(grid.variants.gap),
    minColumnWidth: text('With auto columns: the narrowest a column may get (default 16rem).'),
  },
  args: { columns: 'auto', gap: 'sm', minColumnWidth: '12rem' },
  render: (args) => (
    <Grid {...args}>
      <Panel padding="sm">Test</Panel>
      <Panel padding="sm">Acceptance</Panel>
      <Panel padding="sm">Production</Panel>
      <Panel padding="sm">Development</Panel>
      <Panel padding="sm">Sandbox</Panel>
    </Grid>
  ),
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Columns: Story = {
  args: { columns: 3, gap: 'md', minColumnWidth: undefined },
  render: (args) => (
    <Grid {...args}>
      <Panel padding="sm">Surface, small padding</Panel>
      <Panel background="subtle">Subtle, medium padding</Panel>
      <Panel background="canvas" padding="lg">
        Canvas, large padding
      </Panel>
    </Grid>
  ),
};
