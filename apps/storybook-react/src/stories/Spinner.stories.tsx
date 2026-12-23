import type { Meta, StoryObj } from '@storybook/react-vite';
import { Spinner, type SpinnerSize } from '@frankframework/ui-react';
import { spinner } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Feedback/Spinner',
  component: Spinner,
  argTypes: { size: choose(spinner.variants.size), label: text('For screen readers. Default: Loading.') },
  args: { size: 'md' },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {(Object.keys(spinner.variants.size) as SpinnerSize[]).map((size) => (
        <Spinner key={size} {...args} size={size} />
      ))}
    </div>
  ),
};
