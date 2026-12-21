import { type Meta, type StoryObj } from '@storybook/angular';
import { FfEnvSwitcher } from '@frankframework/ui-angular';
import { environments } from '@frankframework/ui-styles';
import { choose, text } from '../../../storybook-shared/controls';

interface Args {
  value: string;
  label: string;
}

const meta: Meta<Args> = {
  title: 'Environments/Env switcher',
  component: FfEnvSwitcher,
  argTypes: { value: choose(environments), label: text('Name for screen readers.') },
  args: { value: 'test', label: 'Environment' },
  render: (args) => ({ props: args, template: `<ff-env-switcher [(value)]="value" [label]="label" />` }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
