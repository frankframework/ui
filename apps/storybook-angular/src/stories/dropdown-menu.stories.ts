import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucideChevronDown, LucideDownload, LucideRotateCcw, LucideTrash } from '@lucide/angular';
import { FfButton, FfMenu, FfMenuItem, FfMenuSeparator, FfMenuTrigger } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Menus & dialogs/Dropdown menu',
  component: FfMenu,
  decorators: [
    moduleMetadata({
      imports: [
        FfButton,
        FfMenuTrigger,
        FfMenuItem,
        FfMenuSeparator,
        LucideChevronDown,
        LucideDownload,
        LucideRotateCcw,
        LucideTrash,
      ],
    }),
  ],
  render: () => ({
    template: `
      <button ff-button variant="secondary" ff-menu-trigger [menu]="versionActions">
        Version actions <svg lucideChevronDown></svg>
      </button>
      <ng-template #versionActions>
        <div ff-menu>
          <button ff-menu-item><svg lucideRotateCcw></svg> Restore to Test</button>
          <button ff-menu-item><svg lucideRotateCcw></svg> Restore to Acceptance</button>
          <button ff-menu-item disabled><svg lucideRotateCcw></svg> Restore to Production</button>
          <button ff-menu-item><svg lucideDownload></svg> Download configuration</button>
          <div ff-menu-separator></div>
          <button ff-menu-item destructive><svg lucideTrash></svg> Delete version</button>
        </div>
      </ng-template>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
