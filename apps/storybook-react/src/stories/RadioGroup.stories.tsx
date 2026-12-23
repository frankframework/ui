import type { Meta, StoryObj } from '@storybook/react-vite';
import { RadioGroup } from '@frankframework/ui-react';
import { radioGroup } from '@frankframework/ui-styles/internal';
import { choose, flag } from '../../../storybook-shared/controls';
import { environments } from './data';

const meta = {
  title: 'React/Form controls/Radio group',
  component: RadioGroup,
  argTypes: { orientation: choose(radioGroup.variants.orientation), disabled: flag() },
  args: {
    options: environments,
    'aria-label': 'Environment',
    defaultValue: 'test',
    orientation: 'vertical',
    disabled: false,
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = { args: { disabled: true } };
