import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stepper } from '@frankframework/ui-react';
import { stepper } from '@frankframework/ui-styles/internal';
import { deploySteps, failedSteps } from '../../../playground-shared/steps';
import { choose } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Data display/Stepper',
  component: Stepper,
  argTypes: {
    orientation: choose(stepper.variants.orientation),
    current: { control: 'select', options: deploySteps.map(({ id }) => id) },
  },
  args: { 'aria-label': 'Deploy', steps: deploySteps, current: 'approve', orientation: 'horizontal' },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Vertical: Story = { args: { orientation: 'vertical', steps: failedSteps } };
