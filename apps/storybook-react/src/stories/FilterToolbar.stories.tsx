import type { Meta, StoryObj } from '@storybook/react-vite';
import { FilterToolbar, Search, Select } from '@frankframework/ui-react';
import { text } from '../../../storybook-shared/controls';
import { environments, ranges } from './data';

const meta = {
  title: 'React/Data display/Filter toolbar',
  component: FilterToolbar,
  argTypes: { label: text('The name of the toolbar for screen readers. Default: Filters.') },
  render: (args) => (
    <FilterToolbar {...args}>
      <Search placeholder="Search secrets…" aria-label="Search secrets" />
      <Select aria-label="Environment" options={environments} placeholder="All environments" />
      <Select aria-label="Time range" options={ranges} defaultValue="24h" />
    </FilterToolbar>
  ),
} satisfies Meta<typeof FilterToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
