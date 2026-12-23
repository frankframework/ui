import type { Meta, StoryObj } from '@storybook/react-vite';
import { Settings } from 'lucide-react';
import { IconButton } from '@frankframework/ui-react';
import { iconButton } from '@frankframework/ui-styles/internal';
import { choose, flag, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Actions/Icon button',
  component: IconButton,
  argTypes: {
    variant: choose(iconButton.variants.variant),
    size: choose(iconButton.variants.size),
    label: text('The name for screen readers; there is no visible text.'),
    disabled: flag(),
  },
  args: { label: 'Settings', variant: 'ghost', size: 'md', disabled: false },
  render: (args) => (
    <IconButton {...args}>
      <Settings />
    </IconButton>
  ),
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-3">
      {Object.keys(iconButton.variants.variant).map((variant) => (
        <IconButton key={variant} {...args} variant={variant as never}>
          <Settings />
        </IconButton>
      ))}
    </div>
  ),
};
