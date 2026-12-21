import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfButton, FfPopoverTrigger } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Menus & dialogs/Popover',
  component: FfPopoverTrigger,
  decorators: [moduleMetadata({ imports: [FfButton] })],
  render: () => ({
    template: `
      <button ff-button variant="secondary" ff-popover-trigger [popover]="details" popoverLabel="Deployment details">
        Details
      </button>
      <ng-template #details>
        <p class="text-body-strong">Version 1.2.0</p>
        <p class="text-body-small text-secondary">Deployed to Test on 7 Aug 2026 by Frank.</p>
      </ng-template>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
