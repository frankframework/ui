import type { Meta, StoryObj } from '@storybook/react-vite';
import { Toggle } from '@frankframework/ui-react';
import { flag, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Form controls/Toggle',
  component: Toggle,
  argTypes: { children: text('The label.'), disabled: flag() },
  args: { children: 'Auto-restart', defaultChecked: true, disabled: false },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = { args: { children: 'Disabled on', disabled: true } };
