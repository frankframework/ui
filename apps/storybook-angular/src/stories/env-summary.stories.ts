import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfEnvSummary, FfEnvVersion } from '@frankframework/ui-angular';
import { environments, statuses } from '@frankframework/ui-styles';
import { choose } from '../../../storybook-shared/controls';

interface Args {
  environment: string;
  status: string;
}

const meta: Meta<Args> = {
  title: 'Environments/Env summary',
  component: FfEnvSummary,
  decorators: [moduleMetadata({ imports: [FfEnvVersion] })],
  argTypes: { environment: choose(environments), status: choose(statuses) },
  args: { environment: 'test', status: 'healthy' },
  render: (args) => ({
    props: args,
    template: `
      <div ff-env-summary class="w-110 rounded-lg border border-default" [environment]="environment" [status]="status">
        <div ff-env-version label="Configuration">1.1.0</div>
        <div ff-env-version label="Framework">10.3</div>
      </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
