import { type Meta, type StoryObj } from '@storybook/angular';
import { FfStepper } from '@frankframework/ui-angular';
import { stepper } from '@frankframework/ui-styles/internal';
import { deploySteps, failedSteps } from '../../../playground-shared/steps';
import { choose } from '../../../storybook-shared/controls';

const meta: Meta = {
  title: 'Data display/Stepper',
  component: FfStepper,
  argTypes: {
    orientation: choose(stepper.variants.orientation),
    current: { control: 'select', options: deploySteps.map(({ id }) => id) },
  },
  args: { steps: deploySteps, current: 'approve', orientation: 'horizontal' },
  render: (args) => ({
    props: args,
    template: `<ol ff-stepper aria-label="Deploy" [steps]="steps" [current]="current" [orientation]="orientation"></ol>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Vertical: Story = { args: { orientation: 'vertical', steps: failedSteps } };
