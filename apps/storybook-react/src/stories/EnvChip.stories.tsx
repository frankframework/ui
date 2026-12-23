import type { Meta, StoryObj } from '@storybook/react-vite';
import { EnvChip } from '@frankframework/ui-react';
import { envChip, environmentOrder, environments } from '@frankframework/ui-styles/internal';
import { choose } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Environments/Env chip',
  component: EnvChip,
  argTypes: { environment: choose(environments), size: choose(envChip.variants.size) },
  args: { environment: 'test', size: 'sm' },
} satisfies Meta<typeof EnvChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Environments: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {environmentOrder.map((environment) => (
        <EnvChip key={environment} {...args} environment={environment} />
      ))}
    </div>
  ),
};
