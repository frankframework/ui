import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfTab, FfTabList, FfTabPanel, FfTabs } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Data display/Tabs',
  component: FfTabs,
  decorators: [moduleMetadata({ imports: [FfTab, FfTabList, FfTabPanel] })],
  render: () => ({
    props: { tab: 'overview' },
    template: `
      <div ff-tabs [(selected)]="tab">
        <div ff-tab-list aria-label="Application">
          <button ff-tab value="overview">Overview</button>
          <button ff-tab value="secrets">Secrets</button>
          <button ff-tab value="certificates">Certificates</button>
          <button ff-tab value="logs" disabled>Logs</button>
        </div>
        <div ff-tab-panel value="overview"><p class="text-body">Health and versions of the application.</p></div>
        <div ff-tab-panel value="secrets"><p class="text-body">Secrets and their values per environment.</p></div>
        <div ff-tab-panel value="certificates"><p class="text-body">Certificates and when they expire.</p></div>
        <div ff-tab-panel value="logs"><p class="text-body">Logs of the last seven days.</p></div>
      </div>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
