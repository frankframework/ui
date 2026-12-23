import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppLogo, type AppLogoProduct } from '@frankframework/ui-react';
import { appLogoMarks } from '@frankframework/ui-styles/internal';
import { choose } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/App shell/App logo',
  component: AppLogo,
  argTypes: { product: choose(appLogoMarks), size: { control: 'select', options: [28, 40] } },
  args: { product: 'frank', size: 40 },
} satisfies Meta<typeof AppLogo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Products: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {(Object.keys(appLogoMarks) as AppLogoProduct[]).map((product) => (
        <AppLogo key={product} {...args} product={product} />
      ))}
    </div>
  ),
};
