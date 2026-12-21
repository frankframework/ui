import { argsToTemplate, type Meta, type StoryObj } from '@storybook/angular';
import { FfEnvStripe } from '@frankframework/ui-angular';
import { environments } from '@frankframework/ui-styles';
import { choose } from '../../../storybook-shared/controls';

type Args = FfEnvStripe;

const meta: Meta<Args> = {
  title: 'Environments/Env stripe',
  component: FfEnvStripe,
  argTypes: { environment: choose(environments) },
  args: { environment: 'test' },
  render: (args) => ({ props: args, template: `<ff-env-stripe ${argsToTemplate(args)} />` }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
