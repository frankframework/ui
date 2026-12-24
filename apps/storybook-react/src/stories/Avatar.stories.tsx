import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar } from '@frankframework/ui-react';
import { avatar } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Data display/Avatar',
  component: Avatar,
  argTypes: {
    name: text(),
    src: text('Address of the picture.'),
    size: choose(avatar.variants.size),
  },
  args: { name: 'Frank de Vries', size: 'md' },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Avatar name="Frank de Vries" size="sm" />
      <Avatar name="Frank de Vries" />
      <Avatar name="Frank de Vries" size="lg" />
    </div>
  ),
};
