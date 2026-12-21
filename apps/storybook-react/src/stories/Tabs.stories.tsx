import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tab, TabList, TabPanel, Tabs } from '@frankframework/ui-react';

const meta = {
  title: 'React/Data display/Tabs',
  component: Tabs,
  args: { defaultSelected: 'overview' },
  render: (args) => (
    <Tabs {...args}>
      <TabList aria-label="Application">
        <Tab value="overview">Overview</Tab>
        <Tab value="secrets">Secrets</Tab>
        <Tab value="certificates">Certificates</Tab>
        <Tab value="logs" disabled>
          Logs
        </Tab>
      </TabList>
      <TabPanel value="overview">
        <p className="text-body">Health and versions of the application.</p>
      </TabPanel>
      <TabPanel value="secrets">
        <p className="text-body">Secrets and their values per environment.</p>
      </TabPanel>
      <TabPanel value="certificates">
        <p className="text-body">Certificates and when they expire.</p>
      </TabPanel>
      <TabPanel value="logs">
        <p className="text-body">Logs of the last seven days.</p>
      </TabPanel>
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
