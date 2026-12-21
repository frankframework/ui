import type { Meta, StoryObj } from '@storybook/react-vite';
import { Disclosure } from '@frankframework/ui-react';
import { flag, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Data display/Disclosure',
  component: Disclosure,
  argTypes: { title: text(), disabled: flag() },
  args: { title: 'Advanced settings', disabled: false },
  render: (args) => (
    <Disclosure {...args}>
      <p>Timeouts, retries and the size of the thread pool.</p>
    </Disclosure>
  ),
} satisfies Meta<typeof Disclosure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
