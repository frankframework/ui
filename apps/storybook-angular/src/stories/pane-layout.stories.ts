import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucideActivity, LucideLayoutGrid, LucideSettings } from '@lucide/angular';
import {
  FfAppLayout,
  FfAppLogo,
  FfAppRail,
  FfPane,
  FfPaneHeader,
  FfPaneLayout,
  FfPaneMain,
  FfPaneToggle,
  FfRailItem,
} from '@frankframework/ui-angular';
import { paneDefaults } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

interface Args {
  label: string;
  collapsed: 'strip' | 'hidden';
  min: number;
  max: number;
  open: boolean;
}

const toolbar = 'flex items-center justify-between border-b border-default p-1';
const note = 'p-3 text-body text-secondary';

const meta: Meta<Args> = {
  title: 'Layout/Pane layout',
  component: FfPane,
  decorators: [
    moduleMetadata({
      imports: [
        FfPaneLayout,
        FfPane,
        FfPaneMain,
        FfPaneHeader,
        FfPaneToggle,
        FfAppLayout,
        FfAppRail,
        FfRailItem,
        FfAppLogo,
        LucideActivity,
        LucideLayoutGrid,
        LucideSettings,
      ],
    }),
  ],
  argTypes: {
    label: text('Name of the right pane: its landmark, separator and strip.'),
    collapsed: choose({ strip: true, hidden: true }, 'What the right pane leaves when closed.'),
    min: { control: 'number', description: 'Smallest width while open (px). Dragged below half, it closes.' },
    max: { control: 'number' },
    open: { control: 'boolean' },
  },
  args: { label: 'Properties', collapsed: 'strip', min: paneDefaults.min, max: paneDefaults.max, open: true },
  render: (args) => ({
    props: args,
    template: `<div class="h-96 w-4xl rounded-md border border-default">
      <ff-pane-layout class="h-full">
        <ff-pane side="start" label="Adapters" [size]="240">
          <ff-pane-header title="Adapters" />
          <p class="${note}">Archive documents</p>
        </ff-pane>
        <ff-pane-main>
          <p class="${note}">Canvas. Drag a separator, or narrow a pane past half its minimum to close it.</p>
        </ff-pane-main>
        <ff-pane side="end" [label]="label" [collapsed]="collapsed" [min]="min" [max]="max" [(open)]="open">
          <ff-pane-header [title]="label" />
          <p class="${note}">Name, timeout</p>
        </ff-pane>
      </ff-pane-layout>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

/** Panes that leave nothing when closed; the toggles in the main area's toolbar bring them back. */
export const Hidden: Story = {
  render: () => ({
    template: `<div class="h-96 w-4xl rounded-md border border-default">
      <ff-pane-layout class="h-full">
        <ff-pane side="start" label="Adapters" collapsed="hidden" [size]="240">
          <ff-pane-header title="Adapters" />
          <p class="${note}">Archive documents</p>
        </ff-pane>
        <ff-pane-main>
          <div class="${toolbar}">
            <ff-pane-toggle side="start" />
            <ff-pane-toggle side="end" />
          </div>
          <p class="${note}">Canvas</p>
        </ff-pane-main>
        <ff-pane side="end" label="Properties" collapsed="hidden">
          <ff-pane-header title="Properties" />
          <p class="${note}">Name, timeout</p>
        </ff-pane>
      </ff-pane-layout>
    </div>`,
  }),
};

/** As in Flow: the app rail without a navigation sidebar, and the page split into panes. */
export const InAppLayout: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `<div class="h-[600px]">
      <ff-app-layout>
        <ff-app-rail>
          <a rail-brand href="#" aria-label="Home"><ff-app-logo product="frank" /></a>
          <a ff-rail-item label="Studio" href="#" current><svg lucideLayoutGrid></svg></a>
          <a ff-rail-item label="Monitoring" href="#"><svg lucideActivity></svg></a>
          <a ff-rail-item label="Settings" href="#"><svg lucideSettings></svg></a>
        </ff-app-rail>
        <ff-pane-layout class="h-full">
          <ff-pane side="start" label="Adapters">
            <ff-pane-header title="Adapters" />
            <p class="${note}">Archive documents</p>
          </ff-pane>
          <ff-pane-main><p class="${note}">Canvas</p></ff-pane-main>
          <ff-pane side="end" label="Properties" [open]="false">
            <ff-pane-header title="Properties" />
            <p class="${note}">Name, timeout</p>
          </ff-pane>
        </ff-pane-layout>
      </ff-app-layout>
    </div>`,
  }),
};
