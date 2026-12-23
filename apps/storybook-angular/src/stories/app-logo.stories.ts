import { type Meta, type StoryObj } from '@storybook/angular';
import { FfAppLogo } from '@frankframework/ui-angular';
import { appLogo, appLogoMarks } from '@frankframework/ui-styles/internal';
import { choose } from '../../../storybook-shared/controls';

interface Args {
  product: string;
  size: string;
}

const meta: Meta<Args> = {
  title: 'App shell/App logo',
  component: FfAppLogo,
  argTypes: { product: choose(appLogoMarks), size: choose(appLogo.variants.size) },
  args: { product: 'framework', size: '40' },
  render: (args) => ({ props: args, template: `<ff-app-logo [product]="product" [size]="size" />` }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Products: Story = {
  render: () => ({
    template: `
      <div class="flex items-center gap-3">
        <ff-app-logo product="framework" />
        <ff-app-logo product="framework" size="28" />
        <ff-app-logo product="gateway" />
        <ff-app-logo product="gateway" size="28" />
        <ff-app-logo product="frank" />
        <ff-app-logo product="frank" size="28" />
      </div>`,
  }),
};
