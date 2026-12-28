import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfButton, FfDivider, FfStack } from '@frankframework/ui-angular';
import { divider } from '@frankframework/ui-styles/internal';
import { choose } from '../../../storybook-shared/controls';

interface Args {
  orientation: string;
}

const meta: Meta<Args> = {
  title: 'Layout/Divider',
  component: FfDivider,
  decorators: [moduleMetadata({ imports: [FfButton, FfStack] })],
  argTypes: { orientation: choose(divider.variants.orientation) },
  args: { orientation: 'horizontal' },
  render: (args) => ({
    props: args,
    template: `
      <div ff-stack class="w-110">
        <p class="text-body">Health and versions of the application.</p>
        <hr ff-divider [orientation]="orientation" />
        <p class="text-body">Secrets and their values per environment.</p>
      </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Vertical: Story = {
  render: () => ({
    template: `
      <div ff-stack direction="horizontal" gap="sm" alignItems="center">
        <button ff-button>Deploy</button>
        <button ff-button variant="secondary">Restart</button>
        <hr ff-divider orientation="vertical" />
        <button ff-button variant="danger-outline">Delete</button>
      </div>`,
  }),
};
