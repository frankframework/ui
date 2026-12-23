import type { Meta, StoryObj } from '@storybook/react-vite';
import { Panel, type LayoutBackground } from '@frankframework/ui-react';
import { panel } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Layout/Panel',
  component: Panel,
  argTypes: {
    padding: choose(panel.variants.padding),
    background: choose(panel.variants.background),
    children: text(),
  },
  args: { padding: 'md', background: 'surface', children: 'Test, Acceptance and Production.' },
} satisfies Meta<typeof Panel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Backgrounds: Story = {
  render: (args) => (
    <div className="grid grid-cols-3 gap-4">
      {(Object.keys(panel.variants.background) as LayoutBackground[]).map((background) => (
        <Panel key={background} {...args} background={background}>
          {background}
        </Panel>
      ))}
    </div>
  ),
};
