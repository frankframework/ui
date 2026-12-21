import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucideCopy, LucidePencil, LucideTrash } from '@lucide/angular';
import { FfContextMenu, FfMenu, FfMenuItem, FfMenuSeparator } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Menus & dialogs/Context menu',
  component: FfContextMenu,
  decorators: [
    moduleMetadata({ imports: [FfMenu, FfMenuItem, FfMenuSeparator, LucideCopy, LucidePencil, LucideTrash] }),
  ],
  render: () => ({
    template: `
      <div
        tabindex="0"
        ff-context-menu
        [menu]="actions"
        class="w-fit rounded-md border border-dashed border-strong px-4 py-2 text-body text-secondary outline-focus focus-visible:outline-2"
      >
        Right-click: Orders
      </div>
      <ng-template #actions>
        <div ff-menu aria-label="Actions for Orders">
          <button ff-menu-item><svg lucidePencil></svg> Rename</button>
          <button ff-menu-item><svg lucideCopy></svg> Duplicate</button>
          <div ff-menu-separator></div>
          <button ff-menu-item destructive><svg lucideTrash></svg> Delete</button>
        </div>
      </ng-template>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
