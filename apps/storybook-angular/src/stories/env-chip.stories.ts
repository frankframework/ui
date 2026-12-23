import { argsToTemplate, type Meta, type StoryObj } from '@storybook/angular';
import { FfEnvChip } from '@frankframework/ui-angular';
import { envChip, environmentOrder, environments } from '@frankframework/ui-styles/internal';
import { choose } from '../../../storybook-shared/controls';

type Args = FfEnvChip;

const meta: Meta<Args> = {
  title: 'Environments/Env chip',
  component: FfEnvChip,
  argTypes: { environment: choose(environments), size: choose(envChip.variants.size) },
  args: { environment: 'test', size: 'sm' },
  render: (args) => ({ props: args, template: `<ff-env-chip ${argsToTemplate(args)} />` }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Environments: Story = {
  render: () => ({
    props: { environmentOrder, sizes: Object.keys(envChip.variants.size) },
    template: `
      <div class="flex flex-col gap-3">
        @for (size of sizes; track size) {
          <div class="flex flex-wrap items-center gap-3">
            @for (environment of environmentOrder; track environment) {
              <ff-env-chip [environment]="environment" [size]="size" />
            }
          </div>
        }
      </div>`,
  }),
};
