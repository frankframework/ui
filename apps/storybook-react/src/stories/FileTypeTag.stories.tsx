import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileTypeTag } from '@frankframework/ui-react';
import { text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Feedback/File type tag',
  component: FileTypeTag,
  argTypes: { children: text('The file extension.') },
  args: { children: 'jar' },
} satisfies Meta<typeof FileTypeTag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
