import type { Meta, StoryObj } from '@storybook/react-vite';
import { Textarea } from '@frankframework/ui-react';
import { flag, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/Form controls/Textarea',
  component: Textarea,
  argTypes: { placeholder: text(), disabled: flag() },
  args: { placeholder: 'Describe the change…', disabled: false, 'aria-label': 'Change note' },
  decorators: [inBox('w-80')],
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
