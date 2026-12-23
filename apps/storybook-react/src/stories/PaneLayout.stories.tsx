import type { Meta, StoryObj } from '@storybook/react-vite';
import { Activity, LayoutGrid, Settings } from 'lucide-react';
import {
  AppLayout,
  AppLogo,
  AppRail,
  Pane,
  PaneHeader,
  PaneLayout,
  PaneMain,
  PaneToggle,
  RailItem,
  type PaneProps,
} from '@frankframework/ui-react';
import { paneDefaults } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const toolbar = 'flex items-center justify-between border-b border-default p-1';
const note = 'p-3 text-body text-secondary';

const meta = {
  title: 'React/Layout/Pane layout',
  component: Pane,
  argTypes: {
    label: text('Name of the right pane: its landmark, separator and strip.'),
    collapsed: choose({ strip: true, hidden: true }, 'What the right pane leaves when closed.'),
    min: { control: 'number', description: 'Smallest width while open (px). Dragged below half, it closes.' },
    max: { control: 'number' },
    defaultOpen: { control: 'boolean' },
  },
  args: {
    side: 'end',
    label: 'Properties',
    collapsed: 'strip',
    min: paneDefaults.min,
    max: paneDefaults.max,
    defaultOpen: true,
  },
  decorators: [inBox('h-96 w-4xl rounded-md border border-default')],
  render: (args: PaneProps) => (
    <PaneLayout className="h-full">
      <Pane side="start" label="Adapters" defaultSize={240}>
        <PaneHeader title="Adapters" />
        <p className={note}>Archive documents</p>
      </Pane>
      <PaneMain>
        <p className={note}>Canvas. Drag a separator, or narrow a pane past half its minimum to close it.</p>
      </PaneMain>
      <Pane {...args} key={`${args.collapsed}-${args.defaultOpen}`}>
        <PaneHeader title={args.label} />
        <p className={note}>Name, timeout</p>
      </Pane>
    </PaneLayout>
  ),
} satisfies Meta<typeof Pane>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Panes that leave nothing when closed; the toggles in the main area's toolbar bring them back. */
export const Hidden: Story = {
  render: () => (
    <PaneLayout className="h-full">
      <Pane side="start" label="Adapters" collapsed="hidden" defaultSize={240}>
        <PaneHeader title="Adapters" />
        <p className={note}>Archive documents</p>
      </Pane>
      <PaneMain>
        <div className={toolbar}>
          <PaneToggle side="start" />
          <PaneToggle side="end" />
        </div>
        <p className={note}>Canvas</p>
      </PaneMain>
      <Pane side="end" label="Properties" collapsed="hidden">
        <PaneHeader title="Properties" />
        <p className={note}>Name, timeout</p>
      </Pane>
    </PaneLayout>
  ),
};

/** As in Flow: the app rail without a navigation sidebar, and the page split into panes. */
export const InAppLayout: Story = {
  decorators: [inBox('h-[600px]')],
  parameters: { layout: 'fullscreen' },
  render: () => (
    <AppLayout
      rail={
        <AppRail
          brand={
            <a href="#" aria-label="Home">
              <AppLogo product="frank" />
            </a>
          }
        >
          <RailItem label="Studio" href="#" current>
            <LayoutGrid />
          </RailItem>
          <RailItem label="Monitoring" href="#">
            <Activity />
          </RailItem>
          <RailItem label="Settings" href="#">
            <Settings />
          </RailItem>
        </AppRail>
      }
    >
      <PaneLayout className="h-full">
        <Pane side="start" label="Adapters">
          <PaneHeader title="Adapters" />
          <p className={note}>Archive documents</p>
        </Pane>
        <PaneMain>
          <p className={note}>Canvas</p>
        </PaneMain>
        <Pane side="end" label="Properties" defaultOpen={false}>
          <PaneHeader title="Properties" />
          <p className={note}>Name, timeout</p>
        </Pane>
      </PaneLayout>
    </AppLayout>
  ),
};
