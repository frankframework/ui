import { type Meta, type StoryObj } from '@storybook/angular';
import { FfRadioGroup, type SelectOption } from '@frankframework/ui-angular';
import { flag } from '../../../storybook-shared/controls';

const environments: SelectOption[] = [
  { value: 'test', label: 'Test' },
  { value: 'acceptance', label: 'Acceptance' },
  { value: 'production', label: 'Production' },
];

interface Args {
  value: string | null;
  orientation: 'vertical' | 'horizontal';
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Form controls/Radio group',
  component: FfRadioGroup,
  argTypes: {
    value: { control: 'select', options: environments.map((environment) => environment.value) },
    orientation: { control: 'select', options: ['vertical', 'horizontal'] },
    disabled: flag(),
  },
  args: { value: 'test', orientation: 'vertical', disabled: false },
  render: (args) => ({
    props: { ...args, environments },
    template: `<ff-radio-group aria-label="Environment" [options]="environments" [(value)]="value" [orientation]="orientation" [disabled]="disabled" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Disabled: Story = { args: { disabled: true } };
