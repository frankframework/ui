import type { Meta, StoryObj } from '@storybook/react-vite';
import { Globe, X } from 'lucide-react';
import { IconButton, InputGroup, TextInput } from '@frankframework/ui-react';
import { text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/Form controls/Input group',
  component: InputGroup,
  argTypes: { start: text('Before the input.'), end: text('After the input.') },
  args: {
    start: 'https://',
    end: '/api',
    children: <TextInput aria-label="Address" defaultValue="frank.example.org" />,
  },
  decorators: [inBox('w-80')],
} satisfies Meta<typeof InputGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithIcon: Story = {
  args: {
    start: <Globe aria-hidden="true" />,
    end: undefined,
    children: <TextInput aria-label="Host name" placeholder="api.example.org" />,
  },
};

export const WithButton: Story = {
  args: {
    start: undefined,
    end: (
      <IconButton label="Clear branch" size="sm">
        <X />
      </IconButton>
    ),
    children: <TextInput aria-label="Branch" defaultValue="master" />,
  },
};
