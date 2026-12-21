import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TagGroup } from '@frankframework/ui-react';
import { labels, statusFilters } from '../../../storybook-shared/data';

const meta = {
  title: 'React/Form controls/Tag group',
  component: TagGroup,
  args: { label: 'Status', items: statusFilters, selectionMode: 'multiple', defaultSelected: ['healthy'] },
} satisfies Meta<typeof TagGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Removable: Story = {
  args: { label: 'Labels', items: labels, selectionMode: 'none', defaultSelected: undefined, emptyText: 'No labels' },
  render: function Render(args) {
    const [items, setItems] = useState(labels);
    return (
      <TagGroup {...args} items={items} onRemove={(ids) => setItems(items.filter((item) => !ids.includes(item.id)))} />
    );
  },
};
