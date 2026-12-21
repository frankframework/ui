import type { Meta, StoryObj } from '@storybook/react-vite';
import { EnvSummary, EnvVersion } from '@frankframework/ui-react';
import { environments, statuses } from '@frankframework/ui-styles';
import { choose } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/Environments/Env summary',
  component: EnvSummary,
  argTypes: { environment: choose(environments), status: choose(statuses) },
  args: { environment: 'test', status: 'healthy', className: 'rounded-lg border border-default' },
  decorators: [inBox('w-[440px]')],
  render: (args) => (
    <EnvSummary {...args}>
      <EnvVersion label="Configuration">1.1.0</EnvVersion>
      <EnvVersion label="Framework">10.3</EnvVersion>
    </EnvSummary>
  ),
} satisfies Meta<typeof EnvSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
