import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tree } from '@frankframework/ui-react';
import { adapterTree } from '../../../storybook-shared/data';

const meta = {
  title: 'React/Data display/Tree',
  component: Tree,
  args: { 'aria-label': 'Adapters', items: adapterTree, defaultSelected: 'orders-validate', className: 'w-72' },
} satisfies Meta<typeof Tree>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
