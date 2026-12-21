import type { Meta, StoryObj } from '@storybook/react-vite';
import { ComboBox } from '@frankframework/ui-react';
import { flag, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';
import { applications } from './data';

const meta = {
  title: 'React/Form controls/Combobox',
  component: ComboBox,
  argTypes: { placeholder: text(), disabled: flag() },
  args: {
    options: applications,
    'aria-label': 'Application',
    placeholder: 'Search applications…',
    disabled: false,
  },
  decorators: [inBox('w-60')],
} satisfies Meta<typeof ComboBox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = { args: { defaultValue: 'ladybug', disabled: true } };
