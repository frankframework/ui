import type { Meta, StoryObj } from '@storybook/react-vite';
import { EnvSwitcher } from '@frankframework/ui-react';
import { text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Environments/Env switcher',
  component: EnvSwitcher,
  argTypes: { label: text('The name for screen readers.') },
  args: { defaultValue: 'test' },
} satisfies Meta<typeof EnvSwitcher>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
