import type { Meta, StoryObj } from '@storybook/react-vite';
import { Container, Panel, type ContainerSize } from '@frankframework/ui-react';
import { container } from '@frankframework/ui-styles/internal';
import { choose } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Layout/Container',
  component: Container,
  argTypes: { size: choose(container.variants.size) },
  args: { size: 'default' },
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <Container {...args}>
      <Panel>The content of the page, centred, with room on the sides.</Panel>
    </Container>
  ),
} satisfies Meta<typeof Container>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4 py-4">
      {(Object.keys(container.variants.size) as ContainerSize[]).map((size) => (
        <Container key={size} {...args} size={size}>
          <Panel padding="sm">{size}</Panel>
        </Container>
      ))}
    </div>
  ),
};
