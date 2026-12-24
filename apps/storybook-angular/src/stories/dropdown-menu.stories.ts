import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucideChevronDown, LucideDownload, LucideRotateCcw, LucideTrash } from '@lucide/angular';
import {
  FfButton,
  FfMenu,
  FfMenuGroup,
  FfMenuItem,
  FfMenuSeparator,
  FfMenuTrigger,
  FfSubmenu,
} from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Menus & dialogs/Dropdown menu',
  component: FfMenu,
  decorators: [
    moduleMetadata({
      imports: [
        FfButton,
        FfMenuTrigger,
        FfMenuGroup,
        FfMenuItem,
        FfMenuSeparator,
        FfSubmenu,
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

export const WithSubmenu: Story = {
  render: () => ({
    template: `
      <button ff-button variant="secondary" ff-menu-trigger [menu]="file">File <svg lucideChevronDown></svg></button>
      <ng-template #file>
        <div ff-menu>
          <button ff-menu-item shortcut="Ctrl+S">Save</button>
          <button ff-menu-item ff-submenu [menu]="formats"><svg lucideDownload></svg> Export as</button>
        </div>
      </ng-template>
      <ng-template #formats>
        <div ff-menu>
          <button ff-menu-item>CSV</button>
          <button ff-menu-item>JSON</button>
        </div>
      </ng-template>`,
  }),
};

export const Checkable: Story = {
  render: () => ({
    props: { columns: ['name'], density: ['compact'] },
    template: `
      <button ff-button variant="secondary" ff-menu-trigger [menu]="view">View <svg lucideChevronDown></svg></button>
      <ng-template #view>
        <div ff-menu>
          <div ff-menu-group label="Columns" selectionMode="multiple" [(selected)]="columns">
            <button ff-menu-item value="name">Name</button>
            <button ff-menu-item value="state">State</button>
          </div>
          <div ff-menu-separator></div>
          <div ff-menu-group label="Density" selectionMode="single" [(selected)]="density">
            <button ff-menu-item value="compact">Compact</button>
            <button ff-menu-item value="comfortable">Comfortable</button>
          </div>
        </div>
      </ng-template>`,
  }),
};
