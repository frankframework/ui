import { type Meta, type StoryObj } from '@storybook/angular';
import { FfSplitView } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Layout/Split view',
  component: FfSplitView,
  render: () => ({
    template: `<ff-split-view label="Adapters" class="h-60 w-xl rounded-md border border-default">
      <p start class="p-3 text-body text-secondary">Adapters</p>
      <p end class="p-3 text-body text-secondary">Details</p>
    </ff-split-view>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Vertical: Story = {
  render: () => ({
    template: `<ff-split-view label="Log" orientation="vertical" [size]="60" class="h-60 w-xl rounded-md border border-default">
      <p start class="p-3 text-body text-secondary">Adapters</p>
      <p end class="p-3 text-body text-secondary">Details</p>
    </ff-split-view>`,
  }),
};
