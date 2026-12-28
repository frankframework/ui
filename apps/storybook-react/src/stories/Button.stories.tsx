import type { Meta, StoryObj } from '@storybook/react-vite';
import { Upload } from 'lucide-react';
import { Button, ButtonLink } from '@frankframework/ui-react';
import { button } from '@frankframework/ui-styles/internal';
import { choose, flag } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Actions/Button',
  component: Button,
  argTypes: {
    variant: choose(button.variants.variant),
    size: choose(button.variants.size),
    loading: flag('Shows a spinner and ignores clicks.'),
    disabled: flag(),
  },
  args: { children: 'Deploy', variant: 'primary', size: 'md', loading: false, disabled: false },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithIcon: Story = {
  args: { variant: 'secondary' },
  render: (args) => (
    <Button {...args}>
      <Upload /> Upload
    </Button>
  ),
};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-3">
      {Object.keys(button.variants.variant).map((variant) => (
        <Button key={variant} {...args} variant={variant as never}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const AsLink: Story = {
  render: ({ variant, size }) => (
    <ButtonLink href="#" variant={variant} size={size}>
      New instance
    </ButtonLink>
  ),
};
