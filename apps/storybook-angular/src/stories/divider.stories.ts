import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfButton, FfDivider, FfStack } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Layout/Divider',
  component: FfDivider,
  decorators: [moduleMetadata({ imports: [FfButton, FfStack] })],
  render: () => ({
    template: `
      <div ff-stack class="w-110">
        <p class="text-body">Health and versions of the application.</p>
        <hr ff-divider />
        <p class="text-body">Secrets and their values per environment.</p>
      </div>`,
  }),
};

export default meta;
type Story = StoryObj;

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
