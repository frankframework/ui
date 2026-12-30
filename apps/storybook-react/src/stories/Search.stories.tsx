import type { Meta, StoryObj } from '@storybook/react-vite';
import { Search } from '@frankframework/ui-react';
import { flag, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/Form controls/Search',
  component: Search,
  argTypes: {
    placeholder: text(),
    shortcut: text('Key that focuses it from anywhere on the page, like / or Ctrl+K'),
    disabled: flag(),
  },
  args: { placeholder: 'Search applications…', shortcut: '', disabled: false },
  decorators: [inBox('w-60')],
} satisfies Meta<typeof Search>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
