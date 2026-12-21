import type { Meta, StoryObj } from '@storybook/react-vite';
import { EnvStripe } from '@frankframework/ui-react';
import { environments } from '@frankframework/ui-styles';
import { choose } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Environments/Env stripe',
  component: EnvStripe,
  argTypes: { environment: choose(environments) },
  args: { environment: 'prod' },
} satisfies Meta<typeof EnvStripe>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
