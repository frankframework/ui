import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Feed } from '@frankframework/ui-react';
import { activity } from '../../../storybook-shared/data';

function ActivityFeed() {
  const [items, setItems] = useState(activity.slice(0, 5));
  return (
    <Feed
      aria-label="Activity"
      className="max-w-md"
      items={items}
      total={activity.length}
      itemLabel={(event) => event.title}
      renderItem={(event) => (
        <>
          <p className="text-body-strong">{event.title}</p>
          <p className="text-body-small text-secondary">{event.when}</p>
        </>
      )}
      onLoadMore={() => setItems(activity.slice(0, items.length + 3))}
    />
  );
}

const meta = {
  title: 'React/Data display/Feed',
  component: Feed,
  args: { 'aria-label': 'Activity', items: activity, itemLabel: (event) => event.title, renderItem: () => null },
  render: () => <ActivityFeed />,
} satisfies Meta<typeof Feed<(typeof activity)[number]>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
