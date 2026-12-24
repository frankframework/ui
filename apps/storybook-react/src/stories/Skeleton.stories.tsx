import type { Meta, StoryObj } from '@storybook/react-vite';
import { Skeleton } from '@frankframework/ui-react';
import { skeleton } from '@frankframework/ui-styles/internal';
import { choose } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/Feedback/Skeleton',
  component: Skeleton,
  argTypes: {
    shape: choose(skeleton.variants.shape),
  },
  args: { shape: 'text' },
  decorators: [inBox('w-80')],
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Shapes: Story = {
  render: () => (
    <div className="flex flex-col gap-4" aria-busy="true">
      <Skeleton shape="circle" />
      <Skeleton className="w-40" />
      <Skeleton shape="block" />
    </div>
  ),
};
